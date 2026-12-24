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
import {
  AI_CAPABILITY_OPTIONS,
  AI_MONTHLY_ENQUIRIES_OPTIONS,
  BUDGET_CAD_OPTIONS,
  classifyEnquiryPurpose,
  GTA_CITY_OPTIONS,
  hasAiService,
  hasVideoService,
  hasWebsiteService,
  validateOptionalUrl,
  VIDEO_COUNT_OPTIONS,
  VIDEO_DURATION_OPTIONS,
  VIDEO_ELEMENT_OPTIONS,
  VIDEO_PLATFORM_OPTIONS,
  VIDEO_STYLE_OPTIONS,
  WEBSITE_FEATURE_OPTIONS,
  WEBSITE_MODE_OPTIONS,
  WEBSITE_PAGE_COUNT_OPTIONS,
  type AiQuotationDetails,
  type QuotationDetails,
  type VideoQuotationDetails,
  type WebsiteQuotationDetails,
} from "@/lib/quotation";

const MAX_BODY_BYTES = 24 * 1024;

function sanitizeEnumValue(raw: unknown, allowed: readonly string[]): string | undefined {
  const clean = String(raw || "").trim();
  return clean && allowed.includes(clean) ? clean : undefined;
}

function sanitizeEnumList(raw: unknown, allowed: readonly string[]): string[] {
  if (!Array.isArray(raw)) return [];
  const set = new Set<string>();
  for (const item of raw) {
    const clean = String(item || "").trim();
    if (clean && allowed.includes(clean)) {
      set.add(clean);
    }
  }
  return Array.from(set);
}

function sanitizeText(raw: unknown, maxLen: number): string | undefined {
  const clean = String(raw || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLen);
  return clean || undefined;
}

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

    // 2. Rate limiting & strict human verification (NO client bypass)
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
    const services = Array.from(
      new Set(
        rawServices
          .map((s) => String(s || "").trim())
          .filter((s): s is (typeof ALLOWED_SERVICES)[number] =>
            (ALLOWED_SERVICES as readonly string[]).includes(s)
          )
      )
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

    const rawTimeframe = String(body.timeframe || "").trim();
    let timeframe: string;
    if ((ALLOWED_TIMEFRAMES as readonly string[]).includes(rawTimeframe)) {
      timeframe = rawTimeframe;
    } else if (purpose === "explore" || purpose === "other") {
      timeframe = "Later or still deciding";
    } else {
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

    // 3b. Validate & sanitize smart conditional quotation details (only active groups kept)
    const rawQd =
      body.quotationDetails && typeof body.quotationDetails === "object"
        ? (body.quotationDetails as Record<string, unknown>)
        : {};

    const enquiryClassification = classifyEnquiryPurpose(purpose);
    const city =
      sanitizeEnumValue(rawQd.city, GTA_CITY_OPTIONS) ||
      sanitizeText(rawQd.city, 60);
    const budgetCad = sanitizeEnumValue(rawQd.budgetCad, BUDGET_CAD_OPTIONS);

    let websiteDetails: WebsiteQuotationDetails | undefined;
    if (hasWebsiteService(services) && rawQd.website && typeof rawQd.website === "object") {
      const rw = rawQd.website as Record<string, unknown>;
      const existingUrlCheck = validateOptionalUrl(
        typeof rw.existingWebsiteUrl === "string" ? rw.existingWebsiteUrl : "",
        "existing website URL"
      );
      if (!existingUrlCheck.ok) {
        return NextResponse.json(
          { success: false, fieldId: "q-web-existing-url", error: existingUrlCheck.error },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      const refUrlCheck = validateOptionalUrl(
        typeof rw.referenceWebsiteUrl === "string" ? rw.referenceWebsiteUrl : "",
        "reference website URL"
      );
      if (!refUrlCheck.ok) {
        return NextResponse.json(
          { success: false, fieldId: "q-web-ref-url", error: refUrlCheck.error },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      const candidate: WebsiteQuotationDetails = {
        projectMode: sanitizeEnumValue(rw.projectMode, WEBSITE_MODE_OPTIONS),
        existingWebsiteUrl: existingUrlCheck.url || undefined,
        pageCount: sanitizeEnumValue(rw.pageCount, WEBSITE_PAGE_COUNT_OPTIONS),
        features: sanitizeEnumList(rw.features, WEBSITE_FEATURE_OPTIONS),
        referenceWebsiteUrl: refUrlCheck.url || undefined,
      };
      if (
        candidate.projectMode ||
        candidate.existingWebsiteUrl ||
        candidate.pageCount ||
        (candidate.features && candidate.features.length > 0) ||
        candidate.referenceWebsiteUrl
      ) {
        websiteDetails = candidate;
      }
    }

    let aiDetails: AiQuotationDetails | undefined;
    if (hasAiService(services) && rawQd.ai && typeof rawQd.ai === "object") {
      const ra = rawQd.ai as Record<string, unknown>;
      const candidate: AiQuotationDetails = {
        existingSoftware: sanitizeText(ra.existingSoftware, 160),
        capabilities: sanitizeEnumList(ra.capabilities, AI_CAPABILITY_OPTIONS),
        monthlyEnquiries: sanitizeEnumValue(ra.monthlyEnquiries, AI_MONTHLY_ENQUIRIES_OPTIONS),
      };
      if (
        candidate.existingSoftware ||
        (candidate.capabilities && candidate.capabilities.length > 0) ||
        candidate.monthlyEnquiries
      ) {
        aiDetails = candidate;
      }
    }

    let videoDetails: VideoQuotationDetails | undefined;
    if (hasVideoService(services) && rawQd.video && typeof rawQd.video === "object") {
      const rv = rawQd.video as Record<string, unknown>;
      const refVideoCheck = validateOptionalUrl(
        typeof rv.referenceVideoUrl === "string" ? rv.referenceVideoUrl : "",
        "reference video URL"
      );
      if (!refVideoCheck.ok) {
        return NextResponse.json(
          { success: false, fieldId: "q-vid-ref-url", error: refVideoCheck.error },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      const candidate: VideoQuotationDetails = {
        platforms: sanitizeEnumList(rv.platforms, VIDEO_PLATFORM_OPTIONS),
        videoCount: sanitizeEnumValue(rv.videoCount, VIDEO_COUNT_OPTIONS),
        duration: sanitizeEnumValue(rv.duration, VIDEO_DURATION_OPTIONS),
        editingStyle: sanitizeEnumValue(rv.editingStyle, VIDEO_STYLE_OPTIONS),
        elements: sanitizeEnumList(rv.elements, VIDEO_ELEMENT_OPTIONS),
        referenceVideoUrl: refVideoCheck.url || undefined,
        deadline: sanitizeText(rv.deadline, 100),
      };
      if (
        (candidate.platforms && candidate.platforms.length > 0) ||
        candidate.videoCount ||
        candidate.duration ||
        candidate.editingStyle ||
        (candidate.elements && candidate.elements.length > 0) ||
        candidate.referenceVideoUrl ||
        candidate.deadline
      ) {
        videoDetails = candidate;
      }
    }

    const quotationDetails: QuotationDetails = {
      enquiryClassification,
      city,
      budgetCad,
      ...(websiteDetails ? { website: websiteDetails } : {}),
      ...(aiDetails ? { ai: aiDetails } : {}),
      ...(videoDetails ? { video: videoDetails } : {}),
    };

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
      const needsBrowserRetry =
        !IS_PREVIEW_ENV &&
        existing.state === "verified_pending_review" &&
        existing.notificationStatus !== "sent" &&
        isWeb3FormsConfigured();
      const retryPayload = needsBrowserRetry ? buildWeb3FormsPayload(existing) : null;

      return NextResponse.json(
        {
          success: true,
          deduplicated: true,
          ...(retryPayload
            ? { requiresBrowserWeb3Forms: true, web3formsPayload: retryPayload }
            : {}),
          referenceCode: existing.referenceCode,
          state: existing.state,
          storageMode: existing.storageMode,
          enquiryClassification:
            existing.salesProfile?.enquiryClassification ||
            classifyEnquiryPurpose(existing.purpose),
          message: retryPayload
            ? "Your enquiry has been received and sent to Faraz for personal review. No call or WhatsApp access is unlocked automatically — Faraz will follow up directly."
            : existing.state === "verified_pending_review"
            ? "We already have your verified request queued for Faraz's personal review."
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
    const businessName = sanitizeText(body.businessName, 100);
    const projectRequirements = sanitizeText(body.projectRequirements, 800);
    const marketingConsent = body.marketingConsent === true;
    const referenceCode = createReferenceCode();

    const leadPriority =
      purpose === "hire" && timeframe === "This month"
        ? "urgent"
        : purpose === "hire" || timeframe === "This month"
        ? "high"
        : purpose === "quote"
        ? "medium"
        : "low";

    const intentTier =
      purpose === "hire"
        ? "high_intent_buyer"
        : purpose === "quote"
        ? "potential_buyer"
        : purpose === "explore"
        ? "information_seeker"
        : "general_visitor";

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
      salesProfile: {
        businessName,
        location: city,
        projectRequirements,
        budget: budgetCad,
        enquiryClassification,
        quotationDetails,
        intentTier,
        leadPriority,
      },
      storageMode: IS_PREVIEW_ENV ? "sandbox" : "supabase",
      createdAt: nowIso,
      updatedAt: nowIso,
      auditLog: [
        {
          at: nowIso,
          event: "request_created",
          actor: "visitor",
          detail: `mode=${mode} contactType=${contactType} classification=${enquiryClassification}`,
        },
      ],
    };

    // 6. Durable storage FIRST before sending OTP / email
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
    const simulateBrowserWeb3Forms =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-browser-web3forms") === "true";

    if ((!isOtpProviderConfigured(contactType) && !simulateVendorFail) || simulateBrowserWeb3Forms) {
      record.state = "verified_pending_review";
      record.otpHash = null;
      record.otpExpiresAt = null;
      record.otpUsedAt = nowIso;
      record.auditLog.push({
        at: nowIso,
        event: "queued_after_human_verification",
        actor: "system",
        detail: `Dispatching owner inbox email (${enquiryClassification})`,
      });
      await saveLeadRecord(record);

      const simulateEmailFail =
        IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-email-fail") === "true";
      const notifStatus = simulateBrowserWeb3Forms
        ? "retry_queued"
        : await notifyOwnerAfterPersistence(record, {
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
        const browserPayload =
          (!IS_PREVIEW_ENV || simulateBrowserWeb3Forms) && isWeb3FormsConfigured()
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
              enquiryClassification,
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
          enquiryClassification,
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
        enquiryClassification,
        state: "pending_verification",
        contactType,
        expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
        storageMode: persisted.storageMode,
        verificationMode: dispatch.mode,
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
