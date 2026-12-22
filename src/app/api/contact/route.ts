import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  CONSENT_VERSION,
  createReferenceCode,
  findLeadByIdempotencyKey,
  getRateLimitContext,
  hashSecretToken,
  normalizeContact,
  notifyOwnerAfterPersistence,
  QualifiedLeadRecord,
  saveLeadRecord,
  SERVER_MARKETING_CONSENT_WORDING,
  verifyTurnstileStrict,
} from "@/lib/lead-gate";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

const MAX_BODY_BYTES = 12 * 1024;

/**
 * Hardened server endpoint for calculator_copy and lead_magnet submissions.
 * - ZERO client turnstileFallback bypass.
 * - Fails CLOSED in production when Turnstile or durable storage is unavailable.
 * - Server-generated CASL consent wording and version (never trusts arbitrary client consent text).
 * - Storage-first: never fakes success on email-only delivery.
 * - Direct project/call booking requests must use /api/leads/request -> /api/leads/verify.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (rawBody.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Request payload exceeds size limit." },
        { status: 413, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const body = JSON.parse(rawBody) as Record<string, unknown>;

    // 1. Honeypot
    if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
      return NextResponse.json(
        { success: false, error: "Submission rejected." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 2. Rate limit by trusted IP
    const ipRate = getRateLimitContext(request);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests. Please wait ${ipRate.retryAfterSec} seconds.`,
        },
        {
          status: 429,
          headers: { ...PRIVATE_NO_STORE_HEADERS, "Retry-After": String(ipRate.retryAfterSec) },
        }
      );
    }

    // 3. Strict Turnstile check (NO turnstileFallback bypass!)
    const mode =
      body.mode === "calculator_copy"
        ? "calculator_copy"
        : body.mode === "lead_magnet"
        ? "lead_magnet"
        : null;

    if (!mode) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid submission mode. Use the qualified booking flow for project enquiries.",
        },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const turnstile = await verifyTurnstileStrict(
      String(body.turnstileToken || ""),
      ipRate.ip,
      mode
    );
    if (!turnstile.ok) {
      return NextResponse.json(
        { success: false, error: turnstile.error },
        { status: turnstile.status, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 4. Validate email contact
    const contactCheck = normalizeContact("email", String(body.contactValue || body.email || ""));
    if (!contactCheck.ok) {
      return NextResponse.json(
        { success: false, error: contactCheck.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const contactHash = hashSecretToken(contactCheck.normalized);
    const contactRate = getRateLimitContext(request, contactHash);
    if (!contactRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests for this email. Wait ${contactRate.retryAfterSec}s.`,
        },
        {
          status: 429,
          headers: { ...PRIVATE_NO_STORE_HEADERS, "Retry-After": String(contactRate.retryAfterSec) },
        }
      );
    }

    const trade = String(body.trade || "GTA Business").trim().slice(0, 60);
    const need =
      mode === "calculator_copy"
        ? "Missed-Call Calculator Estimate Copy"
        : "Missed-Call Leak Checklist";
    const sourcePage = String(body.sourcePage || "/guides").trim().slice(0, 140);
    const marketingConsent = body.marketingConsent === true;

    const idempotencyKey = hashSecretToken(
      `${mode}:${contactHash}:${trade}:${Math.floor(Date.now() / 60000)}`
    ).slice(0, 32);

    const existing = await findLeadByIdempotencyKey(idempotencyKey);
    if (existing) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          referenceCode: existing.referenceCode,
          storageMode: existing.storageMode,
          message: "Your request was already recorded.",
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    const referenceCode = createReferenceCode();

    const record: QualifiedLeadRecord = {
      id: crypto.randomUUID(),
      referenceCode,
      idempotencyKey,
      state: "verified_pending_review",
      mode,
      services: [need],
      trade,
      purpose: "explore",
      timeframe: "Later or still deciding",
      sampleRef: String(body.estimateSummary || "").trim().slice(0, 300),
      name: mode === "calculator_copy" ? "Calculator Visitor" : "Checklist Reader",
      contactType: "email",
      normalizedContact: contactCheck.normalized,
      contactHash,
      sourcePage,
      marketingConsent,
      consentVersion: marketingConsent ? CONSENT_VERSION : null,
      consentWording: marketingConsent ? SERVER_MARKETING_CONSENT_WORDING : null,
      consentTimestamp: marketingConsent ? nowIso : null,
      otpHash: null,
      otpExpiresAt: null,
      otpAttempts: 0,
      otpUsedAt: null,
      approvalTokenHash: null,
      approvalTokenExpiresAt: null,
      approvalTokenUsedAt: null,
      notificationStatus: "pending",
      storageMode: IS_PREVIEW_ENV ? "sandbox" : "supabase",
      createdAt: nowIso,
      updatedAt: nowIso,
      auditLog: [{ at: nowIso, event: `${mode}_recorded`, actor: "visitor" }],
    };

    // 5. Storage-first durable persistence
    const simulateStorageFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-storage-fail") === "true";
    const saved = await saveLeadRecord(record, {
      simulateStorageFailure: simulateStorageFail,
    });
    if (!saved.saved) {
      return NextResponse.json(
        {
          success: false,
          error:
            saved.error ||
            "We could not record your request right now. Please try again shortly.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 6. Notify AFTER durable storage
    const notifyStatus = await notifyOwnerAfterPersistence(record, {
      simulateEmailFailure:
        IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-email-fail") === "true",
    });
    record.notificationStatus = notifyStatus;
    await saveLeadRecord(record);

    return NextResponse.json(
      {
        success: true,
        referenceCode,
        storageMode: saved.storageMode,
        notificationStatus: notifyStatus,
        message:
          mode === "lead_magnet"
            ? "Your checklist is unlocked below."
            : "Your estimate summary has been recorded.",
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
