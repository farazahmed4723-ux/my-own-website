import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/supabase";
import { analyzePublicBusinessWebsite } from "@/lib/crm/audit";
import {
  createOrUpdateCrmRecord,
  loadFullCrmState,
  saveAuditRecord,
} from "@/lib/crm/store";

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
  const limit = Math.max(5, state.settings.dailyAuditLimit || 20);
  const rate = checkRateLimit("crm-audit", limit, 24 * 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: `Daily website audit limit (${limit}) reached.` },
      { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      websiteUrl?: string;
      industry?: string;
      recordId?: string;
    };

    const result = await analyzePublicBusinessWebsite({
      websiteUrl: String(body.websiteUrl || ""),
      industry: String(body.industry || "Other"),
      recordId: body.recordId || null,
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    await saveAuditRecord(result.audit);

    // If linked to an existing CRM record, attach recommended service cleanly without fabricating intent
    if (body.recordId) {
      const target = state.records.find((r) => r.id === body.recordId);
      if (target) {
        const recService = result.audit.recommendations[0]?.service;
        await createOrUpdateCrmRecord({
          ...target,
          websiteUrl: result.audit.finalUrl || result.audit.websiteUrl,
          requestedServices:
            target.requestedServices.length > 0
              ? target.requestedServices
              : recService
              ? [recService]
              : [],
        });
      }
    }

    return NextResponse.json(
      { success: true, audit: result.audit },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid audit request." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
