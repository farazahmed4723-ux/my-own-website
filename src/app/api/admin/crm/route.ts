import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import {
  addSuppressionEntry,
  createOrUpdateCrmRecord,
  loadFullCrmState,
  saveCrmSettings,
} from "@/lib/crm/store";
import {
  CrmRecord,
  CrmSettings,
  PIPELINE_STAGES,
  PipelineStage,
} from "@/lib/crm/types";

export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json(
    { success: false, error: "Unauthorized." },
    { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
  );
}

export async function GET(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) return unauthorized();

  const state = await loadFullCrmState();
  return NextResponse.json(
    {
      success: true,
      ...state,
      googlePlacesConfigured: Boolean((process.env.GOOGLE_PLACES_API_KEY || "").trim()),
    },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) return unauthorized();
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const raw = await request.text();
    if (raw.length > 32 * 1024) {
      return NextResponse.json(
        { success: false, error: "Payload too large." },
        { status: 413, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }
    const body = JSON.parse(raw) as Partial<CrmRecord> & {
      recordType?: "inbound_lead" | "outbound_prospect";
      businessName?: string;
      addNote?: string;
    };

    const businessName = String(body.businessName || body.customerName || "").trim();
    if (!businessName) {
      return NextResponse.json(
        { success: false, error: "Business or customer name is required." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (
      body.pipelineStage &&
      !(PIPELINE_STAGES as readonly string[]).includes(body.pipelineStage)
    ) {
      return NextResponse.json(
        { success: false, error: "Invalid pipeline stage." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const recordType =
      body.recordType === "outbound_prospect" ? "outbound_prospect" : "inbound_lead";

    // Optional communication log entry when owner adds an internal note
    let commHistory = body.communicationHistory;
    if (body.addNote && body.addNote.trim()) {
      const state = await loadFullCrmState();
      const existing = body.id ? state.records.find((r) => r.id === body.id) : undefined;
      commHistory = [
        ...(existing?.communicationHistory || []),
        {
          id: crypto.randomUUID(),
          at: new Date().toISOString(),
          channel: "note" as const,
          direction: "internal" as const,
          summary: body.addNote.trim().slice(0, 500),
        },
      ];
    }

    const res = await createOrUpdateCrmRecord({
      ...body,
      recordType,
      businessName,
      pipelineStage: body.pipelineStage as PipelineStage | undefined,
      communicationHistory: commHistory,
    });

    if (!res.ok) {
      return NextResponse.json(
        { success: false, error: res.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, record: res.record, deduplicated: res.deduplicated },
      { status: res.deduplicated ? 200 : 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) return unauthorized();
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: "update_settings" | "add_suppression";
      settings?: Partial<CrmSettings>;
      identifierType?: "email" | "domain" | "phone";
      value?: string;
      reason?: string;
    };

    if (body.action === "add_suppression") {
      const value = String(body.value || "").trim().toLowerCase();
      if (!value || value.length < 3 || value.length > 160) {
        return NextResponse.json(
          { success: false, error: "Enter a valid email, domain, or phone to suppress." },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
      const entry = {
        id: crypto.randomUUID(),
        identifierType:
          body.identifierType === "domain" || body.identifierType === "phone"
            ? body.identifierType
            : ("email" as const),
        normalizedValue: value,
        reason: String(body.reason || "Owner marked Do Not Contact / Unsubscribed").slice(0, 160),
        recordedAt: new Date().toISOString(),
      };
      await addSuppressionEntry(entry);
      return NextResponse.json(
        { success: true, entry },
        { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (body.action === "update_settings" && body.settings) {
      const state = await loadFullCrmState();
      const updated: CrmSettings = {
        ...state.settings,
        compliantBusinessMailingAddress: String(
          body.settings.compliantBusinessMailingAddress ?? state.settings.compliantBusinessMailingAddress
        )
          .trim()
          .slice(0, 240),
        approvedSenderName: String(
          body.settings.approvedSenderName ?? state.settings.approvedSenderName
        )
          .trim()
          .slice(0, 80),
        approvedSenderEmail: String(
          body.settings.approvedSenderEmail ?? state.settings.approvedSenderEmail
        )
          .trim()
          .slice(0, 120),
        dailyDiscoveryLimit: Math.max(
          1,
          Math.min(50, Number(body.settings.dailyDiscoveryLimit ?? state.settings.dailyDiscoveryLimit) || 20)
        ),
        dailyAuditLimit: Math.max(
          1,
          Math.min(50, Number(body.settings.dailyAuditLimit ?? state.settings.dailyAuditLimit) || 20)
        ),
        dailyAiDraftLimit: Math.max(
          1,
          Math.min(100, Number(body.settings.dailyAiDraftLimit ?? state.settings.dailyAiDraftLimit) || 30)
        ),
        defaultOutreachMode: "draft_only",
        updatedAt: new Date().toISOString(),
      };
      await saveCrmSettings(updated);
      return NextResponse.json(
        { success: true, settings: updated },
        { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: false, error: "Unsupported action." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
