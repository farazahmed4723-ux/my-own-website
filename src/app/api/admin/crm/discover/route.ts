import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/supabase";
import { discoverBusinesses } from "@/lib/crm/discovery";
import { loadFullCrmState } from "@/lib/crm/store";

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
  const limitPerWindow = Math.max(5, state.settings.dailyDiscoveryLimit || 20);
  const rate = checkRateLimit("crm-discover", limitPerWindow, 24 * 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Daily discovery usage limit (${limitPerWindow}) reached. Adjust in CRM Settings if needed.`,
      },
      { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      industry?: string;
      city?: string;
      websiteFilter?: "all" | "has_website" | "no_website";
      limit?: number;
    };

    const result = await discoverBusinesses({
      industry: String(body.industry || "HVAC companies"),
      city: String(body.city || "Toronto"),
      websiteFilter:
        body.websiteFilter === "has_website" || body.websiteFilter === "no_website"
          ? body.websiteFilter
          : "all",
      limit: Number(body.limit) || 10,
    });

    return NextResponse.json(
      {
        success: result.ok,
        providerUsed: result.providerUsed,
        googlePlacesConfigured: result.googlePlacesConfigured,
        candidates: result.candidates,
        notice: result.notice,
      },
      { status: result.ok ? 200 : 503, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid discovery request." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
