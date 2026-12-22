import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getProviderHealth, getMergedKnowledgeBase } from "@/lib/ai";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * Owner-only Chatbot Admin API.
 * - Requires verified HttpOnly owner session cookie (NO ?key= query string, NO localStorage secret, NO DB secret).
 * - Destructive DELETE requires CSRF validation, explicit confirm=true, and safe days threshold (7..3650).
 * - Always returns Cache-Control: private, no-store and X-Robots-Tag: noindex, nofollow.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  if (url.searchParams.has("key")) {
    return NextResponse.json(
      { success: false, error: "Credentials in URL query parameters are rejected." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const providerHealth = getProviderHealth();
    const mergedKb = await getMergedKnowledgeBase();

    let totalInteractions = 0;
    let totalHotLeads = 0;
    let recentLeads: Array<{
      id: string;
      created_at: string;
      session_id: string;
      user_message: string;
      bot_response: string;
      intent: string;
      captured_email: string | null;
      captured_phone: string | null;
      is_hot_lead: boolean;
    }> = [];

    const intentCounts: Record<string, number> = {
      general: 0,
      pricing: 0,
      services: 0,
      video_editing: 0,
      lead_captured: 0,
    };

    if (supabase) {
      const { count } = await supabase
        .from("chat_leads")
        .select("*", { count: "exact", head: true });
      totalInteractions = count || 0;

      const { count: hotCount } = await supabase
        .from("chat_leads")
        .select("*", { count: "exact", head: true })
        .eq("is_hot_lead", true);
      totalHotLeads = hotCount || 0;

      const { data: rows } = await supabase
        .from("chat_leads")
        .select(
          "id, created_at, session_id, user_message, bot_response, intent, captured_email, captured_phone, is_hot_lead"
        )
        .order("created_at", { ascending: false })
        .limit(50);

      recentLeads = (rows || []) as typeof recentLeads;
      recentLeads.forEach((row) => {
        const it = row.intent || "general";
        intentCounts[it] = (intentCounts[it] || 0) + 1;
      });
    }

    return NextResponse.json(
      {
        success: true,
        stats: {
          totalInteractions,
          totalHotLeads,
          intentBreakdown: intentCounts,
          knowledgeChunksCount: mergedKb.chunks.length,
          syncedKnowledgeCount: mergedKb.syncedCount,
          customKnowledgeCount: mergedKb.customCount,
        },
        providerHealth,
        recentLeads,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch (error) {
    console.error("Chatbot Admin API Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load admin stats." },
      { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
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
    const body = (await request.json()) as { days?: number; confirm?: boolean };
    if (body.confirm !== true) {
      return NextResponse.json(
        { success: false, error: "Explicit confirmation (confirm: true) is required." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const days = Number(body.days);
    if (!Number.isInteger(days) || days < 7 || days > 3650) {
      return NextResponse.json(
        { success: false, error: "Deletion threshold must be an integer between 7 and 3650 days." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Database not connected." },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase
      .from("chat_leads")
      .delete()
      .lt("created_at", cutoffDate);

    if (error) {
      return NextResponse.json(
        { success: false, error: "Database purge failed." },
        { status: 500, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Deleted chat records older than ${days} days.`,
        cutoffDate,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid deletion request." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
