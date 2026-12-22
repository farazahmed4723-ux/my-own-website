import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import {
  APPROVAL_TTL_MS,
  findLeadByReference,
  generateApprovalToken,
  hashSecretToken,
  listAllLeadRecords,
  listOwnerNotificationLogs,
  saveLeadRecord,
} from "@/lib/lead-gate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  const [all, notifications] = await Promise.all([
    listAllLeadRecords(),
    listOwnerNotificationLogs(),
  ]);
  // Never leak secret hashes in API response
  const safeList = all.map((r) => ({
    referenceCode: r.referenceCode,
    state: r.state,
    mode: r.mode,
    services: r.services,
    trade: r.trade,
    purpose: r.purpose,
    timeframe: r.timeframe,
    name: r.name,
    contactType: r.contactType,
    normalizedContact: r.normalizedContact,
    sourcePage: r.sourcePage,
    marketingConsent: r.marketingConsent,
    notificationStatus: r.notificationStatus,
    notificationSentAt: r.notificationSentAt || null,
    notificationChannels: r.notificationChannels || [],
    salesProfile: r.salesProfile || null,
    storageMode: r.storageMode,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  }));

  return NextResponse.json(
    { success: true, leads: safeList, notifications },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      referenceCode?: string;
      action?: "approve" | "reject" | "cancel";
      note?: string;
    };
    const referenceCode = String(body.referenceCode || "").trim();
    const action = body.action;
    if (!referenceCode || !action || !["approve", "reject", "cancel"].includes(action)) {
      return NextResponse.json(
        { success: false, error: "Valid referenceCode and action (approve|reject|cancel) required." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const record = await findLeadByReference(referenceCode);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Lead request not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const nowIso = new Date().toISOString();
    let approvalPath: string | null = null;
    let approvalToken: string | null = null;

    if (action === "approve") {
      if (record.state !== "verified_pending_review") {
        return NextResponse.json(
          {
            success: false,
            error: `Only verified_pending_review requests can be approved (current state: ${record.state}).`,
          },
          { status: 409, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      approvalToken = generateApprovalToken();
      record.state = "approved";
      record.approvalTokenHash = hashSecretToken(approvalToken);
      record.approvalTokenExpiresAt = new Date(Date.now() + APPROVAL_TTL_MS).toISOString();
      record.approvalTokenUsedAt = null;
      approvalPath = `/thank-you?ref=${encodeURIComponent(record.referenceCode)}&token=${encodeURIComponent(approvalToken)}`;
    } else if (action === "reject") {
      record.state = "rejected";
      record.approvalTokenHash = null;
      record.approvalTokenExpiresAt = null;
    } else {
      record.state = "cancelled";
      record.approvalTokenHash = null;
      record.approvalTokenExpiresAt = null;
    }

    record.updatedAt = nowIso;
    record.auditLog.push({
      at: nowIso,
      event: `owner_${action}`,
      actor: "owner",
      detail: body.note ? String(body.note).slice(0, 200) : undefined,
    });

    const saved = await saveLeadRecord(record);
    if (!saved.saved) {
      return NextResponse.json(
        { success: false, error: "Failed to persist owner decision." },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        referenceCode: record.referenceCode,
        state: record.state,
        ...(approvalPath ? { approvalPath, approvalToken } : {}),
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
