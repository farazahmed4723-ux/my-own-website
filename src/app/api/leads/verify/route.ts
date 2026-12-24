import { NextResponse } from "next/server";
import {
  findLeadByReference,
  getRateLimitContext,
  notifyOwnerAfterPersistence,
  saveLeadRecord,
  verifyOtpAgainstRecord,
} from "@/lib/lead-gate";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";
import { IS_PREVIEW_ENV } from "@/lib/site-config";
import { buildWeb3FormsPayload, isWeb3FormsConfigured } from "@/lib/web3forms";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    if (rawBody.length > 4096) {
      return NextResponse.json(
        { success: false, error: "Payload too large." },
        { status: 413, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const rate = getRateLimitContext(request);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: `Too many verification attempts. Wait ${rate.retryAfterSec}s.` },
        {
          status: 429,
          headers: { ...PRIVATE_NO_STORE_HEADERS, "Retry-After": String(rate.retryAfterSec) },
        }
      );
    }

    const body = JSON.parse(rawBody) as { referenceCode?: string; code?: string };
    const referenceCode = String(body.referenceCode || "").trim();
    const code = String(body.code || "").trim();

    if (!referenceCode || !code) {
      return NextResponse.json(
        { success: false, error: "Reference code and 6-digit verification code are required." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const record = await findLeadByReference(referenceCode);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Request reference not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    const check = verifyOtpAgainstRecord(record, code);

    if (!check.ok) {
      // Increment attempt counter / expire durably so brute-force or replay is blocked
      record.otpAttempts += 1;
      if (check.expired) record.state = "expired";
      record.updatedAt = nowIso;
      record.auditLog.push({
        at: nowIso,
        event: check.expired ? "otp_expired" : "otp_failed",
        actor: "visitor",
      });
      await saveLeadRecord(record);

      return NextResponse.json(
        {
          success: false,
          error: check.error,
          state: record.state,
        },
        { status: check.locked ? 429 : 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // Transition durably: pending_verification -> verified_pending_review & invalidate OTP (replay protection)
    record.state = "verified_pending_review";
    record.otpUsedAt = nowIso;
    record.otpHash = null;
    record.updatedAt = nowIso;
    record.auditLog.push({
      at: nowIso,
      event: "contact_verified",
      actor: "visitor",
    });

    const simulateStorageFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-storage-fail") === "true";
    const saved = await saveLeadRecord(record, {
      simulateStorageFailure: simulateStorageFail,
    });

    if (!saved.saved) {
      return NextResponse.json(
        {
          success: false,
          error: "Could not save your verified request right now. Please retry.",
        },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    // Notify owner ONLY AFTER durable persistence succeeded
    const simulateEmailFail =
      IS_PREVIEW_ENV && request.headers.get("x-sandbox-simulate-email-fail") === "true";
    const notifyStatus = await notifyOwnerAfterPersistence(record, {
      simulateEmailFailure: simulateEmailFail,
    });

    record.notificationStatus = notifyStatus;
    record.updatedAt = new Date().toISOString();
    record.auditLog.push({
      at: record.updatedAt,
      event: `owner_notification_${notifyStatus}`,
      actor: "system",
    });
    await saveLeadRecord(record);

    const browserPayload =
      !IS_PREVIEW_ENV && notifyStatus !== "sent" && isWeb3FormsConfigured()
        ? buildWeb3FormsPayload(record)
        : null;

    return NextResponse.json(
      {
        success: true,
        ...(browserPayload
          ? { requiresBrowserWeb3Forms: true, web3formsPayload: browserPayload }
          : {}),
        referenceCode: record.referenceCode,
        state: record.state,
        storageMode: saved.storageMode,
        notificationStatus: notifyStatus,
        message:
          "Your contact is verified and your request is now in Faraz's review queue. No call is scheduled yet — Faraz will follow up personally after reviewing your project.",
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid verification payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
