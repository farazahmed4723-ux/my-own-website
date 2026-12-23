import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";
import {
  ALLOWED_SERVICES,
  ALLOWED_TIMEFRAMES,
  ALLOWED_TRADES,
  CONSENT_VERSION,
  SERVER_MARKETING_CONSENT_WORDING,
  QualifiedLeadRecord,
  createReferenceCode,
  findLeadByIdempotencyKey,
  getRateLimitContext,
  hashSecretToken,
  normalizeContact,
  notifyOwnerAfterPersistence,
  saveLeadRecord,
} from "@/lib/lead-gate";
import { analyzeSalesQualification } from "@/lib/ai/salesQualification";
import { ChatMessage } from "@/lib/ai/types";
import { IS_PREVIEW_ENV } from "@/lib/site-config";
import { buildWeb3FormsPayload, isWeb3FormsConfigured } from "@/lib/web3forms";

const MAX_BODY_BYTES = 16 * 1024;

/**
 * Storage-first AI Sales Assistant Lead Capture endpoint.
 * - Requires affirmative customer consent + valid normalized email or phone.
 * - Saves durably to Supabase (or isolated sandbox store in preview) BEFORE firing owner alerts.
 * - Deduplicates via deterministic idempotency key so duplicate submissions NEVER send duplicate alerts.
 * - Always enters owner review queue ("verified_pending_review") — NEVER commits to prices, contracts,
 *   or appointments without Faraz's explicit approval in /admin/chatbot.
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Request payload too large." },
        { status: 413, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    let body: {
      name?: string;
      businessName?: string;
      industry?: string;
      location?: string;
      services?: string[];
      projectRequirements?: string;
      budget?: string;
      timeline?: string;
      contactType?: "email" | "phone";
      contactValue?: string;
      consentGiven?: boolean;
      marketingConsent?: boolean;
      sessionId?: string;
      sourcePage?: string;
      websiteHoneypot?: string;
      messages?: ChatMessage[];
    };
    try {
      body = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // Silent honeypot trap for automated spam bots
    if (body.websiteHoneypot && String(body.websiteHoneypot).trim().length > 0) {
      return NextResponse.json(
        { success: false, error: "Submission rejected." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const name = String(body.name || "").trim().slice(0, 80);
    if (name.length < 2) {
      return NextResponse.json(
        { success: false, error: "Please share your name so Faraz knows who to address." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (body.consentGiven !== true) {
      return NextResponse.json(
        {
          success: false,
          error: "Please confirm permission for Faraz to review your brief and contact you.",
        },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const contactType: "email" | "phone" = body.contactType === "phone" ? "phone" : "email";
    const norm = normalizeContact(contactType, String(body.contactValue || ""));
    if (!norm.ok) {
      return NextResponse.json(
        { success: false, error: norm.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const contactHash = hashSecretToken(`${contactType}:${norm.normalized}`);
    const rate = getRateLimitContext(request, contactHash);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests. Please wait ${rate.retryAfterSec} seconds and try again.`,
        },
        { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const safeMessages: ChatMessage[] = Array.isArray(body.messages)
      ? body.messages
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim().length > 0
          )
          .slice(-16)
          .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 600) }))
      : [];

    const qual = analyzeSalesQualification(safeMessages);

    const rawServices = Array.isArray(body.services) && body.services.length > 0
      ? body.services
      : qual.requiredServices;
    const validServices = rawServices
      .map((s) => String(s || "").trim())
      .filter((s) => (ALLOWED_SERVICES as readonly string[]).includes(s));
    const finalServices = validServices.length > 0 ? Array.from(new Set(validServices)) : ["Not sure yet"];

    const rawTrade = String(body.industry || qual.industry || "Other").trim();
    const finalTrade = (ALLOWED_TRADES as readonly string[]).includes(rawTrade)
      ? rawTrade
      : "Other";

    const rawTimeline = String(body.timeline || qual.timeline || "In 1–3 months").trim();
    const finalTimeline = (ALLOWED_TIMEFRAMES as readonly string[]).includes(rawTimeline)
      ? rawTimeline
      : "In 1–3 months";

    const businessName = String(body.businessName || qual.businessName || "").trim().slice(0, 80) || undefined;
    const location = String(body.location || qual.location || "").trim().slice(0, 80) || undefined;
    const budget = String(body.budget || qual.budget || "").trim().slice(0, 60) || undefined;
    const projectRequirements = String(
      body.projectRequirements || qual.projectRequirements || "Qualified inquiry via AI by Faraz Assistant."
    )
      .trim()
      .slice(0, 500);
    const sessionId = String(body.sessionId || `chat-${Date.now()}`)
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 64);
    const sourcePage = String(body.sourcePage || "/").slice(0, 120);

    // Deterministic idempotency key (per session + contact + services) to prevent duplicate rows & alerts
    const idempotencyKey = crypto
      .createHash("sha256")
      .update(`${sessionId}|${contactHash}|${finalServices.sort().join(",")}`)
      .digest("hex")
      .slice(0, 32);

    const existing = await findLeadByIdempotencyKey(idempotencyKey);
    if (existing) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          referenceCode: existing.referenceCode,
          state: existing.state,
          leadPriority: existing.salesProfile?.leadPriority || "high",
          notificationStatus: existing.notificationStatus,
          notificationChannels: existing.notificationChannels || [],
          storageMode: existing.storageMode,
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    const leadPriority =
      finalTimeline === "This month" || Boolean(budget)
        ? "urgent"
        : qual.leadPriority === "low"
        ? "high"
        : qual.leadPriority;

    const conversationSummary = [
      `Customer: ${name}`,
      businessName ? `Business: ${businessName}` : null,
      `Industry: ${finalTrade}`,
      location ? `Location: ${location}` : null,
      `Services: ${finalServices.join(", ")}`,
      budget ? `Budget: ${budget}` : null,
      `Timeline: ${finalTimeline}`,
      `Requirements: ${projectRequirements}`,
    ]
      .filter(Boolean)
      .join(" · ");

    const recommendedNextAction = `Review ${leadPriority.toUpperCase()} AI Sales Assistant lead (${finalTrade} — ${finalServices.join(
      " + "
    )}) in /admin/chatbot, approve to issue one-time discovery call / WhatsApp draft link, and confirm scope in writing.`;

    const record: QualifiedLeadRecord = {
      id: crypto.randomUUID(),
      referenceCode: createReferenceCode(),
      idempotencyKey,
      state: "verified_pending_review",
      mode: "ai_assistant_lead",
      services: finalServices,
      trade: finalTrade,
      purpose: "hire",
      timeframe: finalTimeline,
      sampleRef: sessionId,
      name,
      contactType,
      normalizedContact: norm.normalized,
      contactHash,
      sourcePage,
      marketingConsent: body.marketingConsent === true,
      consentVersion: CONSENT_VERSION,
      consentWording:
        body.marketingConsent === true
          ? SERVER_MARKETING_CONSENT_WORDING
          : "Lead review & single-inquiry contact permission granted inside AI by Faraz Assistant.",
      consentTimestamp: nowIso,
      otpHash: null,
      otpExpiresAt: null,
      otpAttempts: 0,
      otpUsedAt: nowIso,
      approvalTokenHash: null,
      approvalTokenExpiresAt: null,
      approvalTokenUsedAt: null,
      notificationStatus: "pending",
      notificationSentAt: null,
      notificationChannels: [],
      salesProfile: {
        businessName,
        location,
        projectRequirements,
        budget,
        intentTier: "high_intent_buyer",
        leadPriority,
        conversationSummary,
        recommendedNextAction,
        sessionId,
      },
      storageMode: "sandbox",
      createdAt: nowIso,
      updatedAt: nowIso,
      auditLog: [
        {
          at: nowIso,
          event: "ai_assistant_brief_submitted",
          actor: "visitor",
          detail: `Priority=${leadPriority}; Services=${finalServices.join("+")}`,
        },
      ],
    };

    // 1. STORAGE-FIRST: Persist durably before sending any owner notification
    const persisted = await saveLeadRecord(record);
    if (!persisted.saved) {
      return NextResponse.json(
        {
          success: false,
          error:
            persisted.error ||
            "Could not save your project brief right now. Please try /contact or email aiguidebyfaraz@gmail.com.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    record.storageMode = persisted.storageMode;

    // 2. REAL-TIME OWNER NOTIFICATION (after durable save, deduplicated)
    const simulateEmailFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-email-fail") === "true";
    const notifStatus = await notifyOwnerAfterPersistence(record, {
      simulateEmailFailure: simulateEmailFail,
    });
    record.notificationStatus = notifStatus;
    record.updatedAt = new Date().toISOString();
    record.auditLog.push({
      at: record.updatedAt,
      event: `owner_notification_${notifStatus}`,
      actor: "system",
      detail: (record.notificationChannels || []).join(",") || "queued",
    });
    await saveLeadRecord(record);

    const deliveryConfirmed = IS_PREVIEW_ENV
      ? notifStatus === "sandbox_only"
      : notifStatus === "sent";

    if (!deliveryConfirmed) {
      const browserPayload = !IS_PREVIEW_ENV && isWeb3FormsConfigured()
        ? buildWeb3FormsPayload(record)
        : null;

      if (browserPayload) {
        return NextResponse.json(
          {
            success: true,
            emailConfirmed: false,
            requiresBrowserWeb3Forms: true,
            web3formsPayload: browserPayload,
            deduplicated: false,
            referenceCode: record.referenceCode,
            state: record.state,
            leadPriority,
            notificationStatus: "browser_dispatch_pending",
            storageMode: record.storageMode,
          },
          { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        {
          success: false,
          emailConfirmed: false,
          referenceCode: record.referenceCode,
          error:
            "Your brief could not be delivered to Faraz's inbox right now. Your entered details are still here — please retry in a moment or email aiguidebyfaraz@gmail.com directly.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        emailConfirmed: true,
        deduplicated: false,
        referenceCode: record.referenceCode,
        state: record.state,
        leadPriority,
        notificationStatus: record.notificationStatus,
        notificationChannels: record.notificationChannels || [],
        storageMode: record.storageMode,
      },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (err) {
    console.error("AI Assistant Qualify API Error:", err);
    return NextResponse.json(
      { success: false, error: "Could not submit your project brief. Please try again." },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
