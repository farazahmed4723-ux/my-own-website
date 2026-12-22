import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSupabaseAdmin, checkRateLimit, getTrustedClientIp } from "@/lib/supabase";
import { BUSINESS, IS_PREVIEW_ENV, buildWhatsAppMessage } from "@/lib/site-config";

export const ALLOWED_SERVICES = [
  "AI Agents",
  "Video Editing",
  "AI Chatbots",
  "Website Development",
  "AI Front Desk",
  "AI Automation",
  "Not sure yet",
] as const;

export const ALLOWED_TRADES = [
  "Creator / personal brand",
  "Plumbing",
  "HVAC",
  "Roofing",
  "Electrical",
  "Limo & Chauffeur",
  "Dental & Clinics",
  "Landscaping",
  "Restaurants",
  "Another trade",
  "Other",
] as const;

export const ALLOWED_PURPOSES = ["hire", "quote", "explore", "other"] as const;
export const ALLOWED_TIMEFRAMES = [
  "This month",
  "In 1–3 months",
  "Later or still deciding",
] as const;

export const CONSENT_VERSION = "2026-12-v1";
export const SERVER_MARKETING_CONSENT_WORDING =
  "Optional: send occasional practical guides and website tips. Unsubscribe anytime.";

export type LeadState =
  | "pending_verification"
  | "verified_pending_review"
  | "approved"
  | "rejected"
  | "cancelled"
  | "expired";

export interface SalesLeadProfile {
  businessName?: string;
  location?: string;
  projectRequirements?: string;
  budget?: string;
  intentTier?: "general_visitor" | "information_seeker" | "potential_buyer" | "high_intent_buyer";
  leadPriority?: "low" | "medium" | "high" | "urgent";
  conversationSummary?: string;
  recommendedNextAction?: string;
  sessionId?: string;
}

export interface OwnerNotificationLogEntry {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  leadPriority: string;
  channelsDispatched: string[];
  status: "sent" | "retry_queued" | "sandbox_only" | "deduplicated";
  subject: string;
  summaryText: string;
  createdAt: string;
}

export interface QualifiedLeadRecord {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  state: LeadState;
  mode:
    | "booking_request"
    | "whatsapp_request"
    | "calculator_copy"
    | "lead_magnet"
    | "ai_assistant_lead";
  services: string[];
  trade: string;
  purpose: string;
  timeframe: string;
  sampleRef: string;
  name: string;
  contactType: "email" | "phone";
  normalizedContact: string;
  contactHash: string;
  sourcePage: string;
  marketingConsent: boolean;
  consentVersion: string | null;
  consentWording: string | null;
  consentTimestamp: string | null;
  otpHash: string | null;
  otpExpiresAt: string | null;
  otpAttempts: number;
  otpUsedAt: string | null;
  approvalTokenHash: string | null;
  approvalTokenExpiresAt: string | null;
  approvalTokenUsedAt: string | null;
  notificationStatus: "pending" | "sent" | "retry_queued" | "sandbox_only";
  notificationSentAt?: string | null;
  notificationChannels?: string[];
  salesProfile?: SalesLeadProfile;
  storageMode: "supabase" | "sandbox";
  createdAt: string;
  updatedAt: string;
  auditLog: { at: string; event: string; actor: string; detail?: string }[];
}

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const OTP_MAX_ATTEMPTS = 5;
const APPROVAL_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const EPHEMERAL_PEPPER = crypto.randomBytes(24).toString("hex");

function getHashPepper(): string {
  return (process.env.LEAD_TOKEN_PEPPER || process.env.ADMIN_SESSION_SECRET || EPHEMERAL_PEPPER).trim();
}

export function hashSecretToken(raw: string): string {
  return crypto.createHmac("sha256", getHashPepper()).update(raw, "utf8").digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function normalizeContact(
  contactType: "email" | "phone",
  raw: string
): { ok: true; normalized: string } | { ok: false; error: string } {
  const clean = String(raw || "").trim();
  if (contactType === "email") {
    const lowered = clean.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lowered) || lowered.length > 160) {
      return { ok: false, error: "Enter a valid email address like name@example.com." };
    }
    return { ok: true, normalized: lowered };
  }
  const digits = clean.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return { ok: false, error: "Enter a valid phone number with area code." };
  }
  const normalized = digits.length === 10 ? `+1${digits}` : `+${digits}`;
  return { ok: true, normalized };
}

const CHALLENGE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const CHALLENGE_MIN_DWELL_MS = 1200; // Basic bot-speed guard (1.2s)
const USED_CHALLENGE_NONCES = new Map<string, number>();

function getChallengeSigningSecret(): string {
  const base = (
    process.env.LEAD_TOKEN_PEPPER ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VERCEL_PROJECT_ID ||
    process.env.EMAIL_TO ||
    "afb-server-challenge-secret"
  ).trim();
  return crypto
    .createHash("sha256")
    .update(`aibyfaraz-human-challenge-v1:${base}`, "utf8")
    .digest("hex");
}

function pruneUsedChallengeNonces() {
  const now = Date.now();
  USED_CHALLENGE_NONCES.forEach((exp, nonce) => {
    if (exp <= now) USED_CHALLENGE_NONCES.delete(nonce);
  });
}

export function isTurnstileConfigured(): boolean {
  return Boolean(
    (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim() &&
      (process.env.TURNSTILE_SECRET_KEY || "").trim()
  );
}

export interface SignedHumanChallengeResponse {
  mode: "turnstile" | "signed_challenge";
  siteKey?: string;
  challengeToken?: string;
  prompt?: string;
  expiresAt?: string;
}

/**
 * Issues a server-side human verification configuration:
 * - Primary: Cloudflare Turnstile when both NEXT_PUBLIC_TURNSTILE_SITE_KEY & TURNSTILE_SECRET_KEY are set.
 * - Built-in spam protection: HMAC-SHA256 server-signed, time-bounded, single-use human challenge
 *   when Turnstile keys are not configured yet (works across iPhone Safari, Android, and desktop).
 */
export function createHumanVerificationChallenge(): SignedHumanChallengeResponse {
  if (isTurnstileConfigured()) {
    return {
      mode: "turnstile",
      siteKey: (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim(),
    };
  }

  const a = crypto.randomInt(2, 10);
  const b = crypto.randomInt(1, 9);
  const now = Date.now();
  const exp = now + CHALLENGE_TTL_MS;
  const nonce = crypto.randomBytes(10).toString("hex");
  const payloadObj = { nonce, a, b, iat: now, exp };
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getChallengeSigningSecret())
    .update(payloadB64, "utf8")
    .digest("base64url");

  return {
    mode: "signed_challenge",
    challengeToken: `${payloadB64}.${sig}`,
    prompt: `What is ${a} + ${b}?`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifySignedHumanChallenge(
  challengeToken: string,
  challengeAnswer: string
): { ok: boolean; status: number; error?: string } {
  const cleanTok = String(challengeToken || "").trim();
  const cleanAns = String(challengeAnswer || "").trim();

  if (!cleanTok || !cleanTok.includes(".")) {
    return {
      ok: false,
      status: 400,
      error: "Please complete the human verification check above before continuing.",
    };
  }
  if (!/^\d{1,3}$/.test(cleanAns)) {
    return {
      ok: false,
      status: 400,
      error: "Enter the number to complete the human verification check.",
    };
  }

  const [payloadB64, sig] = cleanTok.split(".");
  if (!payloadB64 || !sig) {
    return {
      ok: false,
      status: 400,
      error: "Human verification expired. Please refresh and try again.",
    };
  }

  const expectedSig = crypto
    .createHmac("sha256", getChallengeSigningSecret())
    .update(payloadB64, "utf8")
    .digest("base64url");

  if (!safeEqualHex(sig, expectedSig)) {
    return {
      ok: false,
      status: 400,
      error: "Human verification token was invalid. Please tap New question and try again.",
    };
  }

  let parsed: { nonce: string; a: number; b: number; iat: number; exp: number };
  try {
    parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Human verification token could not be read. Please refresh and try again.",
    };
  }

  const now = Date.now();
  if (!parsed || typeof parsed.exp !== "number" || now > parsed.exp) {
    return {
      ok: false,
      status: 400,
      error: "Human verification expired. Please solve the new question to continue.",
    };
  }

  if (typeof parsed.iat === "number" && now - parsed.iat < CHALLENGE_MIN_DWELL_MS) {
    return {
      ok: false,
      status: 400,
      error: "Please pause a moment and confirm the human verification check.",
    };
  }

  pruneUsedChallengeNonces();
  if (USED_CHALLENGE_NONCES.has(parsed.nonce)) {
    return {
      ok: false,
      status: 400,
      error: "That verification check was already used. Please solve the fresh question.",
    };
  }

  const expectedAnswer = parsed.a + parsed.b;
  if (Number(cleanAns) !== expectedAnswer) {
    return {
      ok: false,
      status: 400,
      error: "That answer did not match. Please try the human verification check again.",
    };
  }

  USED_CHALLENGE_NONCES.set(parsed.nonce, parsed.exp);
  return { ok: true, status: 200 };
}

/**
 * Strict server-side human verification (Cloudflare Turnstile when configured,
 * otherwise server-signed interactive human challenge — ZERO silent bypass).
 */
export async function verifyHumanVerificationStrict(params: {
  turnstileToken?: string;
  challengeToken?: string;
  challengeAnswer?: string;
  ip: string;
  expectedAction: string;
}): Promise<{ ok: boolean; status: number; error?: string; mode: "turnstile" | "signed_challenge" | "sandbox" }> {
  const cleanTurnstile = String(params.turnstileToken || "").trim();

  // Explicit preview sandbox test token (only in IS_PREVIEW_ENV when Turnstile is unconfigured)
  if (IS_PREVIEW_ENV && !isTurnstileConfigured() && cleanTurnstile === "sandbox-turnstile-pass") {
    return { ok: true, status: 200, mode: "sandbox" };
  }

  if (isTurnstileConfigured()) {
    const t = await verifyTurnstileStrict(cleanTurnstile, params.ip, params.expectedAction);
    return {
      ok: t.ok,
      status: t.status,
      error: t.error,
      mode: t.mode === "sandbox" ? "sandbox" : "turnstile",
    };
  }

  const c = verifySignedHumanChallenge(
    String(params.challengeToken || ""),
    String(params.challengeAnswer || "")
  );
  return {
    ok: c.ok,
    status: c.status,
    error: c.error,
    mode: "signed_challenge",
  };
}

/**
 * Strict server-side Turnstile verification.
 * - ZERO client turnstileFallback bypass.
 * - In production (!IS_PREVIEW_ENV): fails CLOSED if TURNSTILE_SECRET_KEY is missing or service fails.
 * - In preview/sandbox (IS_PREVIEW_ENV): accepts explicit sandbox test token and rejects empty/forged tokens.
 */
export async function verifyTurnstileStrict(
  token: string,
  ip: string,
  expectedAction: string
): Promise<{ ok: boolean; status: number; error?: string; mode: "live" | "sandbox" }> {
  const cleanToken = String(token || "").trim();
  if (!cleanToken || cleanToken.length > 2048) {
    return {
      ok: false,
      status: 400,
      error: "Please complete the human verification check before continuing.",
      mode: IS_PREVIEW_ENV ? "sandbox" : "live",
    };
  }

  const secret = (process.env.TURNSTILE_SECRET_KEY || "").trim();

  if (IS_PREVIEW_ENV && !secret) {
    if (cleanToken === "sandbox-turnstile-pass") {
      return { ok: true, status: 200, mode: "sandbox" };
    }
    return {
      ok: false,
      status: 400,
      error: "Verification check did not pass. Please retry.",
      mode: "sandbox",
    };
  }

  if (!secret) {
    // Production fail-closed: never silently create unverified leads when Turnstile is unconfigured
    return {
      ok: false,
      status: 503,
      error: `Verification service is currently unavailable. Please email ${BUSINESS.email} directly with your project details.`,
      mode: "live",
    };
  }

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret,
        response: cleanToken,
        remoteip: ip,
      }),
    });
    if (!res.ok) {
      return {
        ok: false,
        status: 503,
        error: `Verification service could not be reached. Please try again shortly or email ${BUSINESS.email}.`,
        mode: "live",
      };
    }
    const json = (await res.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    const allowedHosts = new Set(["www.aibyfaraz.com", "aibyfaraz.com", "localhost"]);
    const hostOk = !json.hostname || allowedHosts.has(json.hostname.toLowerCase());
    const actionOk = !json.action || json.action === expectedAction;

    if (!json.success || !hostOk || !actionOk) {
      return {
        ok: false,
        status: 400,
        error: "Verification check failed. Please refresh and try again.",
        mode: "live",
      };
    }
    return { ok: true, status: 200, mode: "live" };
  } catch {
    return {
      ok: false,
      status: 503,
      error: `Verification service is temporarily unavailable. Please retry or email ${BUSINESS.email}.`,
      mode: "live",
    };
  }
}

// --- Durable Storage Adapter (Supabase in Production, Explicit Isolated Sandbox Store in Preview) ---

function getSandboxStorePath(): string {
  return (
    process.env.LEAD_SANDBOX_FILE ||
    path.join(os.tmpdir(), "aibyfaraz-prelaunch-sandbox-leads.json")
  );
}

function readSandboxStore(): QualifiedLeadRecord[] {
  const file = getSandboxStorePath();
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QualifiedLeadRecord[]) : [];
  } catch {
    return [];
  }
}

function writeSandboxStore(records: QualifiedLeadRecord[]) {
  const file = getSandboxStorePath();
  fs.writeFileSync(file, JSON.stringify(records, null, 2), "utf8");
}

export async function saveLeadRecord(
  record: QualifiedLeadRecord,
  options?: { simulateStorageFailure?: boolean }
): Promise<{ saved: boolean; storageMode: "supabase" | "sandbox"; error?: string }> {
  if (IS_PREVIEW_ENV && options?.simulateStorageFailure) {
    return { saved: false, storageMode: "sandbox", error: "Simulated durable storage failure." };
  }

  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { error } = await supabase.from("inquiries").upsert(
        [
          {
            id: record.id,
            reference_code: record.referenceCode,
            name: record.name,
            email: record.contactType === "email" ? record.normalizedContact : "phone-verified@lead.local",
            phone: record.contactType === "phone" ? record.normalizedContact : null,
            service: `${record.trade} — ${record.services.join(" + ")}`,
            description: `State: ${record.state} | Purpose: ${record.purpose} | Timeframe: ${record.timeframe}`,
            budget: record.salesProfile?.budget || "Quoted in writing",
            source: record.mode,
            status: "new",
            metadata: {
              referenceCode: record.referenceCode,
              idempotencyKey: record.idempotencyKey,
              leadGateRecord: record,
            },
          },
        ],
        { onConflict: "id" }
      );
      if (error) {
        console.error("[LeadGate Supabase Save Error]:", error.message);
        return { saved: false, storageMode: "supabase", error: "Durable storage unavailable." };
      }
      return { saved: true, storageMode: "supabase" };
    } catch {
      return { saved: false, storageMode: "supabase", error: "Durable storage unreachable." };
    }
  }

  if (IS_PREVIEW_ENV) {
    try {
      const all = readSandboxStore();
      const idx = all.findIndex((r) => r.id === record.id || r.referenceCode === record.referenceCode);
      if (idx >= 0) all[idx] = record;
      else all.unshift(record);
      writeSandboxStore(all.slice(0, 200));
      return { saved: true, storageMode: "sandbox" };
    } catch {
      return { saved: false, storageMode: "sandbox", error: "Sandbox store write error." };
    }
  }

  // Production fail-closed when Supabase service role is not configured
  return {
    saved: false,
    storageMode: "supabase",
    error: "Durable lead storage is not configured on this server.",
  };
}

export async function findLeadByReference(referenceCode: string): Promise<QualifiedLeadRecord | null> {
  const cleanRef = String(referenceCode || "").trim();
  if (!/^AFB-[A-Z0-9-]{6,32}$/i.test(cleanRef)) return null;

  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data } = await supabase
        .from("inquiries")
        .select("metadata")
        .contains("metadata", { referenceCode: cleanRef })
        .limit(1)
        .maybeSingle();
      const rec = (data as { metadata?: { leadGateRecord?: QualifiedLeadRecord } } | null)?.metadata
        ?.leadGateRecord;
      return rec || null;
    } catch {
      return null;
    }
  }

  if (IS_PREVIEW_ENV) {
    const all = readSandboxStore();
    return all.find((r) => r.referenceCode === cleanRef) || null;
  }

  return null;
}

export async function findLeadByIdempotencyKey(
  idempotencyKey: string
): Promise<QualifiedLeadRecord | null> {
  const cleanKey = String(idempotencyKey || "").trim();
  if (!cleanKey) return null;

  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data } = await supabase
        .from("inquiries")
        .select("metadata")
        .contains("metadata", { idempotencyKey: cleanKey })
        .limit(1)
        .maybeSingle();
      const rec = (data as { metadata?: { leadGateRecord?: QualifiedLeadRecord } } | null)?.metadata
        ?.leadGateRecord;
      return rec || null;
    } catch {
      return null;
    }
  }

  if (IS_PREVIEW_ENV) {
    const all = readSandboxStore();
    return all.find((r) => r.idempotencyKey === cleanKey) || null;
  }

  return null;
}

export async function listAllLeadRecords(): Promise<QualifiedLeadRecord[]> {
  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data } = await supabase
        .from("inquiries")
        .select("metadata")
        .order("created_at", { ascending: false })
        .limit(100);
      return (data || [])
        .map(
          (row) =>
            (row as { metadata?: { leadGateRecord?: QualifiedLeadRecord } }).metadata
              ?.leadGateRecord
        )
        .filter((r): r is QualifiedLeadRecord => Boolean(r));
    } catch {
      return [];
    }
  }

  if (IS_PREVIEW_ENV) {
    return readSandboxStore();
  }
  return [];
}

export function isOtpProviderConfigured(contactType: "email" | "phone"): boolean {
  if (IS_PREVIEW_ENV) return true;
  if (contactType === "email") {
    return Boolean(
      (process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY || "").trim() &&
        (process.env.EMAIL_FROM || "").trim()
    );
  }
  return Boolean(
    (process.env.TWILIO_ACCOUNT_SID || "").trim() &&
      (process.env.TWILIO_AUTH_TOKEN || "").trim() &&
      (process.env.TWILIO_FROM_NUMBER || "").trim()
  );
}

/**
 * Sends single-use verification OTP/code via approved provider (Resend for email, Twilio for SMS).
 * NEVER logs the raw OTP.
 * In IS_PREVIEW_ENV, returns explicit sandbox mode so local E2E testing works without external sends.
 */
export async function dispatchVerificationChallenge(params: {
  contactType: "email" | "phone";
  normalizedContact: string;
  name: string;
  rawCode: string;
  referenceCode: string;
  simulateVendorFailure?: boolean;
}): Promise<{ delivered: boolean; mode: "live" | "sandbox"; error?: string }> {
  if (IS_PREVIEW_ENV && params.simulateVendorFailure) {
    return {
      delivered: false,
      mode: "sandbox",
      error: "Simulated verification vendor failure.",
    };
  }

  if (IS_PREVIEW_ENV) {
    return { delivered: true, mode: "sandbox" };
  }

  if (params.contactType === "email") {
    const emailApiKey = (process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY || "").trim();
    const emailFrom = (process.env.EMAIL_FROM || "").trim();
    if (!emailApiKey || !emailFrom) {
      return {
        delivered: false,
        mode: "live",
        error: "Email verification provider is not configured.",
      };
    }
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${emailApiKey}`,
        },
        body: JSON.stringify({
          from: emailFrom,
          to: params.normalizedContact,
          reply_to: BUSINESS.email,
          subject: `Confirm your enquiry (${params.referenceCode}) — ${BUSINESS.brand}`,
          text: [
            `Hi ${params.name},`,
            ``,
            `Enter this one-time verification code to submit your enquiry to ${BUSINESS.founder} (${BUSINESS.brand}):`,
            ``,
            `Verification code: ${params.rawCode}`,
            ``,
            `This code expires in 10 minutes and can only be used once. If you did not request this, you can safely ignore this message.`,
            ``,
            `— ${BUSINESS.founder} · ${BUSINESS.brand} · Toronto, Ontario`,
          ].join("\n"),
        }),
      });
      return res.ok
        ? { delivered: true, mode: "live" }
        : { delivered: false, mode: "live", error: "Could not send verification email." };
    } catch {
      return { delivered: false, mode: "live", error: "Verification email service unreachable." };
    }
  }

  // SMS OTP via Twilio when configured
  const twilioSid = (process.env.TWILIO_ACCOUNT_SID || "").trim();
  const twilioToken = (process.env.TWILIO_AUTH_TOKEN || "").trim();
  const twilioFrom = (process.env.TWILIO_FROM_NUMBER || "").trim();
  if (!twilioSid || !twilioToken || !twilioFrom) {
    return {
      delivered: false,
      mode: "live",
      error: "SMS verification provider is not configured. Please choose Email verification instead.",
    };
  }

  try {
    const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
    const res = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: params.normalizedContact,
          From: twilioFrom,
          Body: `AI by Faraz verification code: ${params.rawCode}. Expires in 10 minutes. Do not share.`,
        }),
      }
    );
    return res.ok
      ? { delivered: true, mode: "live" }
      : { delivered: false, mode: "live", error: "Could not send SMS verification code." };
  } catch {
    return { delivered: false, mode: "live", error: "SMS verification service unreachable." };
  }
}

/**
 * Sandbox & Supabase owner notification log helpers.
 */
function getSandboxNotificationLogPath(): string {
  return (
    process.env.NOTIFICATION_SANDBOX_FILE ||
    path.join(os.tmpdir(), "aibyfaraz-prelaunch-sandbox-notifications.json")
  );
}

function readSandboxNotifications(): OwnerNotificationLogEntry[] {
  const file = getSandboxNotificationLogPath();
  if (!fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(parsed) ? (parsed as OwnerNotificationLogEntry[]) : [];
  } catch {
    return [];
  }
}

function appendSandboxNotification(entry: OwnerNotificationLogEntry) {
  const all = readSandboxNotifications();
  if (all.some((e) => e.idempotencyKey === entry.idempotencyKey)) return;
  all.unshift(entry);
  fs.writeFileSync(getSandboxNotificationLogPath(), JSON.stringify(all.slice(0, 100), null, 2), "utf8");
}

export async function listOwnerNotificationLogs(): Promise<OwnerNotificationLogEntry[]> {
  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data, error } = await supabase
        .from("owner_notification_logs")
        .select("id, reference_code, idempotency_key, lead_priority, channels_dispatched, status, summary_payload, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (!error && Array.isArray(data)) {
        return data.map((row) => {
          const payload = (row.summary_payload || {}) as { subject?: string; summaryText?: string };
          return {
            id: String(row.id),
            referenceCode: String(row.reference_code),
            idempotencyKey: String(row.idempotency_key),
            leadPriority: String(row.lead_priority || "medium"),
            channelsDispatched: Array.isArray(row.channels_dispatched)
              ? row.channels_dispatched.map(String)
              : [],
            status: (row.status || "sent") as OwnerNotificationLogEntry["status"],
            subject: payload.subject || `[New Lead] ${row.reference_code}`,
            summaryText: payload.summaryText || "",
            createdAt: String(row.created_at),
          };
        });
      }
    } catch {
      // ignore if table not yet migrated
    }
  }
  if (IS_PREVIEW_ENV) {
    return readSandboxNotifications();
  }
  return [];
}

/**
 * Storage-first owner notification dispatcher with duplicate prevention.
 * Supports Email (Resend), Telegram Bot API, WhatsApp Business Cloud API, and optional Webhook.
 * Never fires external messages in preview/sandbox mode — records structured sandbox alerts instead.
 */
export async function notifyOwnerAfterPersistence(
  record: QualifiedLeadRecord,
  options?: { simulateEmailFailure?: boolean }
): Promise<"sent" | "retry_queued" | "sandbox_only"> {
  // Duplicate notification guard: never notify twice for the same lead record
  if (record.notificationSentAt) {
    return record.notificationStatus === "sandbox_only" ? "sandbox_only" : "sent";
  }

  const sp = record.salesProfile;
  const priority = (sp?.leadPriority || "medium").toUpperCase();
  const needLabel = record.services.join(" + ") || record.mode;
  const subject = `[New ${priority} Lead] ${record.trade} – ${needLabel} – ${record.name}`;
  const summaryLines = [
    `Reference: ${record.referenceCode}`,
    `Priority: ${priority}${sp?.intentTier ? ` (${sp.intentTier.replace(/_/g, " ")})` : ""}`,
    `State: ${record.state} (Awaiting owner approval)`,
    `Customer: ${record.name}`,
    sp?.businessName ? `Business: ${sp.businessName}` : null,
    `Industry/Trade: ${record.trade}`,
    sp?.location ? `Location: ${sp.location}` : null,
    `Requested Services: ${needLabel}`,
    sp?.projectRequirements ? `Requirements: ${sp.projectRequirements}` : null,
    `Budget: ${sp?.budget || "Not shared / quoted in writing"}`,
    `Timeline: ${record.timeframe}`,
    `Contact (${record.contactType}): ${record.normalizedContact}`,
    `Consent: Verified affirmative submission | Marketing opt-in: ${record.marketingConsent ? "Yes" : "No"}`,
    sp?.conversationSummary ? `Conversation Summary: ${sp.conversationSummary}` : null,
    `Recommended Next Action: ${
      sp?.recommendedNextAction ||
      `Review in /admin/chatbot and approve or reject reference ${record.referenceCode}.`
    }`,
    `Source page: ${record.sourcePage}`,
    `Created: ${record.createdAt}`,
  ].filter(Boolean);
  const summaryText = summaryLines.join("\n");
  const notifIdempotencyKey = `notify:${record.referenceCode}:${record.idempotencyKey}`;

  if (IS_PREVIEW_ENV && options?.simulateEmailFailure) {
    return "retry_queued";
  }

  if (IS_PREVIEW_ENV) {
    const existingLogs = readSandboxNotifications();
    if (!existingLogs.some((l) => l.idempotencyKey === notifIdempotencyKey)) {
      appendSandboxNotification({
        id: `notif_${crypto.randomBytes(5).toString("hex")}`,
        referenceCode: record.referenceCode,
        idempotencyKey: notifIdempotencyKey,
        leadPriority: sp?.leadPriority || "medium",
        channelsDispatched: ["sandbox_email", "sandbox_telegram", "sandbox_whatsapp_business"],
        status: "sandbox_only",
        subject,
        summaryText,
        createdAt: new Date().toISOString(),
      });
    }
    record.notificationSentAt = new Date().toISOString();
    record.notificationChannels = ["sandbox_email", "sandbox_telegram", "sandbox_whatsapp_business"];
    return "sandbox_only";
  }

  const ownerEmail = (
    process.env.LEAD_NOTIFICATION_EMAIL ||
    process.env.EMAIL_TO ||
    BUSINESS.email
  ).trim();
  const emailApiKey = (process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY || "").trim();
  const emailFrom = (process.env.EMAIL_FROM || "").trim();
  const telegramToken = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const telegramChatId = (process.env.TELEGRAM_OWNER_CHAT_ID || "").trim();
  const waToken = (process.env.WHATSAPP_BUSINESS_TOKEN || "").trim();
  const waPhoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID || "").trim();
  const waRecipient = (process.env.WHATSAPP_OWNER_RECIPIENT || "").replace(/\D/g, "");
  const webhookUrl = (process.env.LEAD_WEBHOOK_URL || "").trim();

  const dispatched: string[] = [];

  // 1. Email (Resend)
  if (emailApiKey && emailFrom) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${emailApiKey}`,
        },
        body: JSON.stringify({
          from: emailFrom,
          to: ownerEmail,
          ...(record.contactType === "email" ? { reply_to: record.normalizedContact } : {}),
          subject,
          text: summaryText,
        }),
      });
      if (res.ok) dispatched.push("email");
    } catch (err) {
      console.error("[Owner Notification Email Error]:", err);
    }
  }

  // 2. Telegram Bot API
  if (telegramToken && telegramChatId) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: `${subject}\n\n${summaryText}`.slice(0, 4000),
          disable_web_page_preview: true,
        }),
      });
      if (res.ok) dispatched.push("telegram");
    } catch (err) {
      console.error("[Owner Notification Telegram Error]:", err);
    }
  }

  // 3. WhatsApp Business Cloud API
  if (waToken && waPhoneId && waRecipient) {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${waPhoneId}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${waToken}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: waRecipient,
          type: "text",
          text: {
            preview_url: false,
            body: `${subject}\n\n${summaryText}`.slice(0, 3900),
          },
        }),
      });
      if (res.ok) dispatched.push("whatsapp_business");
    } catch (err) {
      console.error("[Owner Notification WhatsApp Business Error]:", err);
    }
  }

  // 4. Optional Webhook
  if (webhookUrl) {
    try {
      const res = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode: record.referenceCode,
          state: record.state,
          trade: record.trade,
          services: record.services,
          name: record.name,
          contactType: record.contactType,
          contact: record.normalizedContact,
          salesProfile: sp || null,
          sourcePage: record.sourcePage,
          marketingConsent: record.marketingConsent,
          consentVersion: record.consentVersion,
          consentTimestamp: record.consentTimestamp,
        }),
      });
      if (res.ok) dispatched.push("webhook");
    } catch (err) {
      console.error("[Owner Webhook Error]:", err);
    }
  }

  const finalStatus = dispatched.length > 0 ? "sent" : "retry_queued";
  if (dispatched.length > 0) {
    record.notificationSentAt = new Date().toISOString();
    record.notificationChannels = dispatched;
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      await supabase.from("owner_notification_logs").upsert(
        [
          {
            id: `notif_${crypto.randomBytes(5).toString("hex")}`,
            reference_code: record.referenceCode,
            idempotency_key: notifIdempotencyKey,
            lead_priority: sp?.leadPriority || "medium",
            channels_dispatched: dispatched,
            status: finalStatus,
            summary_payload: { subject, summaryText },
          },
        ],
        { onConflict: "idempotency_key" }
      );
    } catch {
      // Non-blocking audit log write if table not yet migrated
    }
  }

  return finalStatus;
}

export function generateOtpCode(): string {
  // Cryptographically random 6-digit numeric code
  const n = crypto.randomInt(100000, 1000000);
  return String(n);
}

export function generateApprovalToken(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export function createReferenceCode(): string {
  return `AFB-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function verifyOtpAgainstRecord(
  record: QualifiedLeadRecord,
  submittedCode: string
): { ok: boolean; error?: string; expired?: boolean; locked?: boolean } {
  if (record.state !== "pending_verification") {
    if (record.otpUsedAt) {
      return { ok: false, error: "This verification code has already been used." };
    }
    return { ok: false, error: "This request is no longer awaiting verification." };
  }

  if (record.otpAttempts >= OTP_MAX_ATTEMPTS) {
    return {
      ok: false,
      locked: true,
      error: "Too many incorrect attempts. Please start a fresh request.",
    };
  }

  if (!record.otpExpiresAt || Date.now() > new Date(record.otpExpiresAt).getTime()) {
    return {
      ok: false,
      expired: true,
      error: "This verification code has expired. Please request a new code.",
    };
  }

  const cleanCode = String(submittedCode || "").trim();
  if (!/^\d{6}$/.test(cleanCode) || !record.otpHash) {
    return { ok: false, error: "Enter the 6-digit verification code." };
  }

  const expected = record.otpHash;
  const candidate = hashSecretToken(cleanCode);
  if (!safeEqualHex(candidate, expected)) {
    return { ok: false, error: "Incorrect verification code. Please check and try again." };
  }

  return { ok: true };
}

/**
 * Server-only verification of an approved one-time expiring access token for /thank-you
 * and /api/leads/status. Never exposes owner WhatsApp number before owner approval.
 */
export async function verifyApprovedLeadAccess(
  referenceCode: string,
  approvalToken: string
): Promise<{
  approved: boolean;
  reason?: string;
  lead?: {
    referenceCode: string;
    trade: string;
    services: string[];
    bookingUrl: string | null;
    whatsappDraftUrl: string | null;
    whatsappDraftMessage: string;
  };
}> {
  const cleanRef = String(referenceCode || "").trim();
  const cleanTok = String(approvalToken || "").trim();
  if (!cleanRef || !cleanTok) {
    return { approved: false, reason: "Missing approval reference or token." };
  }

  const record = await findLeadByReference(cleanRef);
  if (!record) {
    return { approved: false, reason: "Request reference not found." };
  }

  if (record.state !== "approved") {
    return {
      approved: false,
      reason:
        record.state === "verified_pending_review"
          ? "Your request is verified and awaiting Faraz's review."
          : `This request is currently ${record.state.replace(/_/g, " ")}.`,
    };
  }

  if (
    !record.approvalTokenHash ||
    !record.approvalTokenExpiresAt ||
    Date.now() > new Date(record.approvalTokenExpiresAt).getTime()
  ) {
    return { approved: false, reason: "Approval link has expired." };
  }

  const candidateHash = hashSecretToken(cleanTok);
  if (!safeEqualHex(candidateHash, record.approvalTokenHash)) {
    return { approved: false, reason: "Invalid approval token." };
  }

  // Build WhatsApp destination strictly server-side ONLY after owner approval
  const serverWaNumber = (process.env.OWNER_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const draftMessage = buildWhatsAppMessage(record.trade, record.services.join(" + "));
  const whatsappDraftUrl = serverWaNumber
    ? `https://wa.me/${serverWaNumber}?text=${encodeURIComponent(draftMessage)}`
    : null;

  const bookingUrl = BUSINESS.bookingUrl || null;

  return {
    approved: true,
    lead: {
      referenceCode: record.referenceCode,
      trade: record.trade,
      services: record.services,
      bookingUrl,
      whatsappDraftUrl,
      whatsappDraftMessage: draftMessage,
    },
  };
}

export function getRateLimitContext(request: Request, contactHash?: string) {
  const ip = getTrustedClientIp(request);
  const ipRate = checkRateLimit(`lead-ip:${ip}`, 8, 10 * 60 * 1000);
  if (!ipRate.allowed) return { allowed: false, ip, retryAfterSec: ipRate.retryAfterSec };
  if (contactHash) {
    const contactRate = checkRateLimit(`lead-contact:${contactHash}`, 5, 10 * 60 * 1000);
    if (!contactRate.allowed) {
      return { allowed: false, ip, retryAfterSec: contactRate.retryAfterSec };
    }
  }
  return { allowed: true, ip, retryAfterSec: 0 };
}

export { OTP_TTL_MS, APPROVAL_TTL_MS };
