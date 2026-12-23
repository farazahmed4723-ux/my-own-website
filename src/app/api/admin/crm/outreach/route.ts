import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/supabase";
import { generatePersonalizedDraft } from "@/lib/crm/ai";
import { loadFullCrmState, saveDraftRecord } from "@/lib/crm/store";
import { DRAFT_TYPES, DraftType, OutreachDraftRecord } from "@/lib/crm/types";

export const dynamic = "force-dynamic";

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

  const state = await loadFullCrmState();
  const limit = Math.max(10, state.settings.dailyAiDraftLimit || 30);
  const rate = checkRateLimit("crm-ai-draft", limit, 24 * 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: `Daily AI draft limit (${limit}) reached.` },
      { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      recordId?: string;
      draftType?: DraftType;
    };

    const record = state.records.find((r) => r.id === body.recordId);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Select a valid CRM record first." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (record.casl.doNotContact || record.casl.optOut) {
      return NextResponse.json(
        {
          success: false,
          error: "Blocked: this business is marked Do Not Contact / Opted Out.",
        },
        { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const validType = DRAFT_TYPES.some((d) => d.id === body.draftType)
      ? (body.draftType as DraftType)
      : "personalized_email";

    const latestAudit =
      state.audits.find(
        (a) =>
          a.recordId === record.id ||
          (record.websiteUrl && a.websiteUrl === record.websiteUrl)
      ) || null;

    const generated = await generatePersonalizedDraft({
      record,
      draftType: validType,
      audit: latestAudit,
      mailingAddress: state.settings.compliantBusinessMailingAddress,
    });

    const nowIso = new Date().toISOString();
    const draft: OutreachDraftRecord = {
      id: crypto.randomUUID(),
      recordId: record.id,
      businessName: record.businessName || record.customerName,
      draftType: validType,
      subject: generated.subject,
      body: generated.body,
      status: "draft", // STRICTLY DRAFT-ONLY — NEVER auto-sent & never auto-marks lead as Contacted
      caslEligibleAtCreation: record.casl.outreachEligible,
      caslBlockReasons: record.casl.blockReasons,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveDraftRecord(draft);

    return NextResponse.json(
      { success: true, draft, provider: generated.provider },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not generate outreach draft." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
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
      id?: string;
      subject?: string;
      body?: string;
      status?: "draft" | "approved" | "archived";
    };
    const state = await loadFullCrmState();
    const existing = state.drafts.find((d) => d.id === body.id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Draft not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const updated: OutreachDraftRecord = {
      ...existing,
      subject: body.subject !== undefined ? String(body.subject).slice(0, 160) : existing.subject,
      body: body.body !== undefined ? String(body.body).slice(0, 4000) : existing.body,
      status:
        body.status === "approved" || body.status === "archived" || body.status === "draft"
          ? body.status
          : existing.status,
      updatedAt: new Date().toISOString(),
    };

    await saveDraftRecord(updated);
    return NextResponse.json(
      { success: true, draft: updated },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid draft update." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
