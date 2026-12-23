import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import {
  createOrUpdateCrmRecord,
  loadFullCrmState,
  saveReminderRecord,
} from "@/lib/crm/store";
import { ReminderRecord } from "@/lib/crm/types";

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
    const body = (await request.json()) as {
      recordId?: string;
      presetDays?: number;
      customDueAt?: string;
      note?: string;
    };

    const state = await loadFullCrmState();
    const record = state.records.find((r) => r.id === body.recordId);
    if (!record) {
      return NextResponse.json(
        { success: false, error: "CRM record not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    if (
      record.casl.doNotContact ||
      record.casl.optOut ||
      ["Won", "Lost", "Do Not Contact"].includes(record.pipelineStage)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Follow-up reminders are stopped for records in stage "${record.pipelineStage}" or marked Do Not Contact.`,
        },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    let dueDate: Date;
    let presetLabel = "custom";
    if (body.customDueAt) {
      dueDate = new Date(body.customDueAt);
      if (Number.isNaN(dueDate.getTime())) {
        return NextResponse.json(
          { success: false, error: "Invalid custom follow-up date." },
          { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
        );
      }
    } else {
      const days = Math.max(1, Math.min(90, Number(body.presetDays) || 3));
      dueDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
      presetLabel = `${days}d`;
    }

    const nowIso = new Date().toISOString();
    const reminder: ReminderRecord = {
      id: crypto.randomUUID(),
      recordId: record.id,
      businessName: record.businessName || record.customerName,
      dueAt: dueDate.toISOString(),
      presetLabel,
      note: String(body.note || "Internal follow-up review (never auto-sent).").slice(0, 300),
      status: "pending",
      stopReason: null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    await saveReminderRecord(reminder);
    await createOrUpdateCrmRecord({
      ...record,
      nextFollowUpAt: reminder.dueAt,
    });

    return NextResponse.json(
      { success: true, reminder },
      { status: 201, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid reminder payload." },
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
      status?: "pending" | "snoozed" | "completed" | "stopped";
      snoozeDays?: number;
      stopReason?: string;
    };

    const state = await loadFullCrmState();
    const existing = state.reminders.find((r) => r.id === body.id);
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Reminder not found." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    let dueAt = existing.dueAt;
    if (body.status === "snoozed") {
      const days = Math.max(1, Math.min(30, Number(body.snoozeDays) || 3));
      dueAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }

    const updated: ReminderRecord = {
      ...existing,
      dueAt,
      status:
        body.status && ["pending", "snoozed", "completed", "stopped"].includes(body.status)
          ? body.status
          : existing.status,
      stopReason:
        body.status === "stopped"
          ? String(body.stopReason || "Disabled by owner").slice(0, 160)
          : existing.stopReason,
      updatedAt: new Date().toISOString(),
    };

    await saveReminderRecord(updated);
    return NextResponse.json(
      { success: true, reminder: updated },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid reminder update." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
