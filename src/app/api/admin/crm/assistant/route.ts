import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import { checkRateLimit } from "@/lib/supabase";
import { answerOwnerCrmQuestion } from "@/lib/crm/ai";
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

  const rate = checkRateLimit("crm-owner-assistant", 40, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: "Assistant rate limit reached. Try again shortly." },
      { status: 429, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as { question?: string };
    const question = String(body.question || "").trim();
    if (!question || question.length > 500) {
      return NextResponse.json(
        { success: false, error: "Enter a question (up to 500 characters)." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const state = await loadFullCrmState();
    const activeReminders = state.reminders.filter(
      (r) => r.status === "pending" || r.status === "snoozed"
    ).length;

    const result = await answerOwnerCrmQuestion({
      question,
      records: state.records,
      remindersCount: activeReminders,
      proposalsCount: state.proposals.length,
    });

    return NextResponse.json(
      {
        success: true,
        answer: result.answer,
        provider: result.provider,
        recordCountUsed: state.records.length,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Could not process assistant query." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
