import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  ALLOWED_PURPOSES,
  ALLOWED_SERVICES,
  ALLOWED_TIMEFRAMES,
  ALLOWED_TRADES,
  CONSENT_VERSION,
  createReferenceCode,
  dispatchVerificationChallenge,
  findLeadByIdempotencyKey,
  generateOtpCode,
  getRateLimitContext,
  hashSecretToken,
  isOtpProviderConfigured,
  normalizeContact,
  notifyOwnerAfterPersistence,
  OTP_TTL_MS,
  QualifiedLeadRecord,
  saveLeadRecord,
  SERVER_MARKETING_CONSENT_WORDING,
  verifyHumanVerificationStrict,
} from "@/lib/lead-gate";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";
import { IS_PREVIEW_ENV } from "@/lib/site-config";
import { buildWeb3FormsPayload, isWeb3FormsConfigured } from "@/lib/web3forms";

const MAX_BODY_BYTES = 16 * 1024;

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

    // 1. Honeypot check
    if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
      return NextResponse.json(
        { success: false, error: "Submission rejected." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 2. Strict Turnstile check (NO client turnstileFallback bypass)
    const initialRate = getRateLimitContext(request);
    if (!initialRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests. Please wait ${initialRate.retryAfterSec} seconds before retrying.`,
        },
        {
          status: 429,
          headers: {
            ...PRIVATE_NO_STORE_HEADERS,
            "Retry-After": String(initialRate.retryAfterSec),
          },
        }
      );
    }

    const humanCheck = await verifyHumanVerificationStrict({
      turnstileToken: String(body.turnstileToken || ""),
      challengeToken: String(body.challengeToken || ""),
      challengeAnswer: String(body.challengeAnswer || ""),
      ip: initialRate.ip,
      expectedAction: "lead_request",
    });
    if (!humanCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          fieldId: "human-verification",
          error: humanCheck.error,
        },
        { status: humanCheck.status, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 3. Strict enum, type, and length validation
    const rawServices = Array.isArray(body.services) ? body.services : [];
    const services = rawServices
      .map((s) => String(s || "").trim())
      .filter((s): s is (typeof ALLOWED_SERVICES)[number] =>
        (ALLOWED_SERVICES as readonly string[]).includes(s)
      );
    if (services.length === 0 || services.length > 7) {
      return NextResponse.json(
        { success: false, error: "Select at least one valid service." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const trade = String(body.trade || "").trim();
    if (!(ALLOWED_TRADES as readonly string[]).includes(trade)) {
      return NextResponse.json(
        { success: false, error: "Select a valid business type." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const purpose = String(body.purpose || "").trim();
    if (!(ALLOWED_PURPOSES as readonly string[]).includes(purpose)) {
      return NextResponse.json(
        { success: false, error: "Select a valid enquiry purpose." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (purpose === "explore" || purpose === "other") {
      return NextResponse.json(
        {
          success: false,
          error: "Research and general info visitors do not need to submit contact details.",
        },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const timeframe = String(body.timeframe || "").trim();
    if (!(ALLOWED_TIMEFRAMES as readonly string[]).includes(timeframe)) {
      return NextResponse.json(
        { success: false, error: "Select a valid project timeframe." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const name = String(body.name || "").trim();
    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { success: false, fieldId: "callname", error: "Enter your name (2–100 characters)." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const contactType: "email" | "phone" = body.contactType === "phone" ? "phone" : "email";
    const contactCheck = normalizeContact(contactType, String(body.contactValue || ""));
    if (!contactCheck.ok) {
      return NextResponse.json(
        { success: false, fieldId: "callreply", error: contactCheck.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const contactHash = hashSecretToken(contactCheck.normalized);
    const contactRate = getRateLimitContext(request, contactHash);
    if (!contactRate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests for this contact. Please wait ${contactRate.retryAfterSec} seconds.`,
        },
        {
          status: 429,
          headers: {
            ...PRIVATE_NO_STORE_HEADERS,
            "Retry-After": String(contactRate.retryAfterSec),
          },
        }
      );
    }

    // 4. Idempotency check (only against durably persisted records)
    const rawIdemKey = String(body.idempotencyKey || "").trim().slice(0, 80);
    const idempotencyKey =
      rawIdemKey ||
      hashSecretToken(
        `${contactHash}:${trade}:${services.slice().sort().join(",")}:${timeframe}:${Math.floor(Date.now() / 60000)}`
      ).slice(0, 32);

    const existing = await findLeadByIdempotencyKey(idempotencyKey);
    if (existing) {
      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          referenceCode: existing.referenceCode,
          state: existing.state,
          storageMode: existing.storageMode,
          message:
            existing.state === "verified_pending_review"
              ? "We already have your verified request queued for review."
              : "A verification code was already sent for this request.",
        },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 5. Generate single-use hashed OTP (never logged raw)
    const rawOtp = generateOtpCode();
    const nowIso = new Date().toISOString();
    const simulateExpired =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-expired-otp") === "true";
    const otpExpiresAt = new Date(
      simulateExpired ? Date.now() - 1000 : Date.now() + OTP_TTL_MS
    ).toISOString();

    const mode = body.whatsappMode === true ? "whatsapp_request" : "booking_request";
    const sourcePage = String(body.sourcePage || "/").trim().slice(0, 140);
    const sampleRef = String(body.sampleRef || "").trim().slice(0, 100);
    const businessName = String(body.businessName || "").trim().slice(0, 100) || undefined;
    const projectRequirements =
      String(body.projectRequirements || "").trim().slice(0, 600) || undefined;
    const marketingConsent = body.marketingConsent === true;
    const referenceCode = createReferenceCode();

    const record: QualifiedLeadRecord = {
      id: crypto.randomUUID(),
      referenceCode,
      idempotencyKey,
      state: "pending_verification",
      mode,
      services,
      trade,
      purpose,
      timeframe,
      sampleRef,
      name,
      contactType,
      normalizedContact: contactCheck.normalized,
      contactHash,
      sourcePage,
      marketingConsent,
      consentVersion: marketingConsent ? CONSENT_VERSION : null,
      consentWording: marketingConsent ? SERVER_MARKETING_CONSENT_WORDING : null,
      consentTimestamp: marketingConsent ? nowIso : null,
      otpHash: hashSecretToken(rawOtp),
      otpExpiresAt,
      otpAttempts: 0,
      otpUsedAt: null,
      approvalTokenHash: null,
      approvalTokenExpiresAt: null,
      approvalTokenUsedAt: null,
      notificationStatus: "pending",
      salesProfile:
        businessName || projectRequirements
          ? {
              businessName,
              projectRequirements,
              leadPriority: timeframe === "This month" ? "high" : "medium",
            }
          : undefined,
      storageMode: IS_PREVIEW_ENV ? "sandbox" : "supabase",
      createdAt: nowIso,
      updatedAt: nowIso,
      auditLog: [
        {
          at: nowIso,
          event: "request_created",
          actor: "visitor",
          detail: `mode=${mode} contactType=${contactType}`,
        },
      ],
    };

    // 6. Durable storage FIRST before sending OTP
    const simulateStorageFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-storage-fail") === "true";
    const persisted = await saveLeadRecord(record, {
      simulateStorageFailure: simulateStorageFail,
    });
    if (!persisted.saved) {
      return NextResponse.json(
        {
          success: false,
          fieldId: "verifyRequestAction",
          error:
            persisted.error ||
            "We could not safely record your request right now. Please try again shortly.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // 7. Dispatch verification OTP when an Email/SMS OTP provider is configured;
    // otherwise queue the human-verified, durably saved lead directly for Owner Review (NO auto-booking).
    const simulateVendorFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-otp-provider-fail") === "true";

    if (!isOtpProviderConfigured(contactType) && !simulateVendorFail) {
      record.state = "verified_pending_review";
      record.otpHash = null;
      record.otpExpiresAt = null;
      record.otpUsedAt = nowIso;
      record.auditLog.push({
        at: nowIso,
        event: "queued_after_human_verification",
        actor: "system",
        detail: `OTP provider not configured for ${contactType}; dispatching owner inbox email`,
      });
      await saveLeadRecord(record);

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
        detail: (record.notificationChannels || []).join(",") || "none",
      });
      await saveLeadRecord(record);

      // STRICT HONESTY RULE: Never display a success message in production unless
      // an email provider (Web3Forms / Resend) genuinely confirms delivery!
      const deliveryConfirmed = IS_PREVIEW_ENV
        ? notifStatus === "sandbox_only"
        : notifStatus === "sent";

      if (!deliveryConfirmed) {
        // Web3Forms Free plan blocks datacenter IPs via Cloudflare; hand back the
        // server-validated payload so the visitor's real browser completes official
        // Web3Forms confirmation ONLY after Supabase storage & human verification succeeded.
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
              referenceCode,
              state: "verified_pending_review",
              contactType,
              storageMode: persisted.storageMode,
              notificationStatus: "browser_dispatch_pending",
              verificationMode: "owner_review_queue",
              message:
                "Your enquiry has been received and sent to Faraz for personal review. No call or WhatsApp access is unlocked automatically — Faraz will follow up directly.",
            },
            { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
          );
        }

        return NextResponse.json(
          {
            success: false,
            emailConfirmed: false,
            fieldId: "verifyRequestAction",
            referenceCode,
            error:
              "We could not confirm email delivery to Faraz's inbox right now. Your details are still filled in above — please try again shortly or email aiguidebyfaraz@gmail.com directly.",
          },
          { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        {
          success: true,
          emailConfirmed: true,
          referenceCode,
          state: "verified_pending_review",
          contactType,
          storageMode: persisted.storageMode,
          notificationStatus: notifStatus,
          notificationChannels: record.notificationChannels || [],
          verificationMode: "owner_review_queue",
          message:
            "Your enquiry has been received and sent to Faraz for personal review. No call or WhatsApp access is unlocked automatically — Faraz will follow up directly.",
        },
        { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const dispatch = await dispatchVerificationChallenge({
      contactType,
      normalizedContact: contactCheck.normalized,
      name,
      rawCode: rawOtp,
      referenceCode,
      simulateVendorFailure: simulateVendorFail,
    });

    if (!dispatch.delivered) {
      return NextResponse.json(
        {
          success: false,
          fieldId: "verifyRequestAction",
          error:
            dispatch.error ||
            "Could not send your verification code right now. Please try again or use email.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        referenceCode,
        state: "pending_verification",
        contactType,
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        storageMode: persisted.storageMode,
        verificationMode: dispatch.mode,
        // Returned ONLY in explicit isolated local sandbox preview so testers can verify E2E without live SMTP/SMS
        ...(IS_PREVIEW_ENV && dispatch.mode === "sandbox" ? { sandboxOtpPreview: rawOtp } : {}),
        message:
          contactType === "email"
            ? "Verification code sent to your email. Enter the 6-digit code to submit your request for Faraz's review."
            : "Verification code sent by SMS. Enter the 6-digit code to submit your request for Faraz's review.",
      },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
