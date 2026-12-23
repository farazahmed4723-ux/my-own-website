import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import { generateProposalDraftContent } from "@/lib/crm/ai";
import { loadFullCrmState, saveProposalRecord } from "@/lib/crm/store";
import { ProposalRecord } from "@/lib/crm/types";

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

  try {
    const body = (await request.json()) as { recordId?: string };
    const state = await loadFullCrmState();
    const record = state.records.find((r) => r.id === body.recordId);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "Select a valid CRM record to generate a proposal." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const latestAudit =
      state.audits.find(
        (a) =>
          a.recordId === record.id ||
          (record.websiteUrl && a.websiteUrl === record.websiteUrl)
      ) || null;

    const draft = await generateProposalDraftContent({ record, audit: latestAudit });
    const nowIso = new Date().toISOString();
    const proposal: ProposalRecord = {
      ...draft,
      id: crypto.randomUUID(),
      proposalCode: `PROP-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      status: "draft",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveProposalRecord(proposal);
    return NextResponse.json(
      { success: true, proposal },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not create proposal draft." },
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
    const body = (await request.json()) as Partial<ProposalRecord> & { id?: string };
    const state = await loadFullCrmState();
    const existing = state.proposals.find((p) => p.id === body.id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Proposal not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const updated: ProposalRecord = {
      ...existing,
      title: body.title !== undefined ? String(body.title).slice(0, 180) : existing.title,
      projectOverview:
        body.projectOverview !== undefined
          ? String(body.projectOverview).slice(0, 2000)
          : existing.projectOverview,
      recommendedSolution:
        body.recommendedSolution !== undefined
          ? String(body.recommendedSolution).slice(0, 2000)
          : existing.recommendedSolution,
      estimatedTimeline:
        body.estimatedTimeline !== undefined
          ? String(body.estimatedTimeline).slice(0, 160)
          : existing.estimatedTimeline,
      ownerApprovedPricingCad:
        body.ownerApprovedPricingCad === null || body.ownerApprovedPricingCad === undefined
          ? existing.ownerApprovedPricingCad
          : Math.max(0, Number(body.ownerApprovedPricingCad) || 0),
      pricingNote:
        body.pricingNote !== undefined
          ? String(body.pricingNote).slice(0, 400)
          : existing.pricingNote,
      revisionTerms:
        body.revisionTerms !== undefined
          ? String(body.revisionTerms).slice(0, 400)
          : existing.revisionTerms,
      nextSteps:
        body.nextSteps !== undefined ? String(body.nextSteps).slice(0, 400) : existing.nextSteps,
      deliverables: Array.isArray(body.deliverables)
        ? body.deliverables.map((d) => String(d).slice(0, 240))
        : existing.deliverables,
      paymentMilestones: Array.isArray(body.paymentMilestones)
        ? body.paymentMilestones.map((m) => String(m).slice(0, 240))
        : existing.paymentMilestones,
      status:
        body.status && ["draft", "reviewed", "shared", "accepted", "declined"].includes(body.status)
          ? body.status
          : existing.status,
      updatedAt: new Date().toISOString(),
    };

    await saveProposalRecord(updated);
    return NextResponse.json(
      { success: true, proposal: updated },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid proposal update." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
