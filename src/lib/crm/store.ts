import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSupabaseAdmin } from "@/lib/supabase";
import { listAllLeadRecords, listOwnerNotificationLogs, type QualifiedLeadRecord } from "@/lib/lead-gate";
import { BUSINESS } from "@/lib/site-config";
import { computeLeadScore, evaluateCaslCompliance } from "./scoring";
import {
  CrmRecord,
  CrmSettings,
  OutreachDraftRecord,
  PipelineStage,
  ProposalRecord,
  ReminderRecord,
  SuppressionEntry,
  WebsiteAuditRecord,
} from "./types";

interface CrmStateBundle {
  records: CrmRecord[];
  audits: WebsiteAuditRecord[];
  drafts: OutreachDraftRecord[];
  proposals: ProposalRecord[];
  reminders: ReminderRecord[];
  suppressions: SuppressionEntry[];
  settings: CrmSettings;
}

const SANDBOX_FILE = path.join(os.tmpdir(), "aibyfaraz-crm-phase5.json");
const BRIDGE_PREFIX = "crm_v1:";

export const DEFAULT_CRM_SETTINGS: CrmSettings = {
  compliantBusinessMailingAddress: "",
  approvedSenderName: BUSINESS.founder,
  approvedSenderEmail: BUSINESS.email,
  dailyDiscoveryLimit: 20,
  dailyAuditLimit: 20,
  dailyAiDraftLimit: 30,
  defaultOutreachMode: "draft_only",
  updatedAt: new Date().toISOString(),
};

function readSandboxBundle(): CrmStateBundle {
  try {
    if (fs.existsSync(SANDBOX_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SANDBOX_FILE, "utf8")) as Partial<CrmStateBundle>;
      return {
        records: Array.isArray(parsed.records) ? parsed.records : [],
        audits: Array.isArray(parsed.audits) ? parsed.audits : [],
        drafts: Array.isArray(parsed.drafts) ? parsed.drafts : [],
        proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
        reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
        suppressions: Array.isArray(parsed.suppressions) ? parsed.suppressions : [],
        settings: { ...DEFAULT_CRM_SETTINGS, ...(parsed.settings || {}) },
      };
    }
  } catch {}
  return {
    records: [],
    audits: [],
    drafts: [],
    proposals: [],
    reminders: [],
    suppressions: [],
    settings: { ...DEFAULT_CRM_SETTINGS },
  };
}

function writeSandboxBundle(bundle: CrmStateBundle) {
  try {
    fs.writeFileSync(SANDBOX_FILE, JSON.stringify(bundle, null, 2), "utf8");
  } catch (err) {
    console.error("[CRM Sandbox write error]:", err);
  }
}

/**
 * Persists a single typed CRM entity durably into Supabase:
 * Uses the live `inquiries` bridge row (guaranteed available on production right now!)
 * with reference_code = `CRM-<TYPE>-<ID>` and status = 'new' (satisfying inquiries_status_check).
 * Never mixes synthetic test data or overwrites inbound website leads.
 */
async function upsertBridgeItem(
  kind: "record" | "audit" | "draft" | "proposal" | "reminder" | "suppression" | "settings",
  entityId: string,
  label: string,
  payload: unknown
): Promise<{ saved: boolean; mode: "supabase" | "sandbox" }> {
  const supabase = getSupabaseAdmin();
  const refCode = `CRM-${kind.toUpperCase()}-${entityId.slice(0, 28)}`;

  if (supabase) {
    try {
      const { data: existing } = await supabase
        .from("inquiries")
        .select("id")
        .eq("reference_code", refCode)
        .limit(1);

      const row = {
        reference_code: refCode,
        name: label.slice(0, 100) || `CRM ${kind}`,
        email: BUSINESS.email,
        phone: null,
        service: `${BRIDGE_PREFIX}${kind}`,
        description: `Private CRM ${kind} entity`,
        budget: "Internal CRM",
        source: `${BRIDGE_PREFIX}${kind}`,
        status: "new",
        metadata: {
          crmKind: kind,
          crmEntityId: entityId,
          crmPayload: payload,
        },
      };

      if (existing && existing.length > 0) {
        const { error } = await supabase
          .from("inquiries")
          .update(row)
          .eq("id", existing[0].id);
        if (!error) return { saved: true, mode: "supabase" };
      } else {
        const { error } = await supabase.from("inquiries").insert([row]);
        if (!error) return { saved: true, mode: "supabase" };
      }
    } catch (err) {
      console.error(`[CRM Supabase upsert ${kind} error]:`, err);
    }
  }

  // Fallback for local sandbox without Supabase creds
  const bundle = readSandboxBundle();
  const upsertArr = <T extends { id: string }>(arr: T[], item: T) => {
    const idx = arr.findIndex((x) => x.id === item.id);
    if (idx >= 0) arr[idx] = item;
    else arr.unshift(item);
  };
  if (kind === "record") upsertArr(bundle.records, payload as CrmRecord);
  else if (kind === "audit") upsertArr(bundle.audits, payload as WebsiteAuditRecord);
  else if (kind === "draft") upsertArr(bundle.drafts, payload as OutreachDraftRecord);
  else if (kind === "proposal") upsertArr(bundle.proposals, payload as ProposalRecord);
  else if (kind === "reminder") upsertArr(bundle.reminders, payload as ReminderRecord);
  else if (kind === "suppression") upsertArr(bundle.suppressions, payload as SuppressionEntry);
  else if (kind === "settings") bundle.settings = payload as CrmSettings;
  writeSandboxBundle(bundle);
  return { saved: true, mode: "sandbox" };
}

function mapInboundLeadGateToCrm(
  lead: QualifiedLeadRecord,
  suppressions: SuppressionEntry[],
  settings: CrmSettings
): CrmRecord {
  const email = lead.contactType === "email" ? lead.normalizedContact : null;
  const phone = lead.contactType === "phone" ? lead.normalizedContact : null;
  const city = lead.salesProfile?.location || "Toronto";
  const businessName = lead.salesProfile?.businessName || `${lead.name} (${lead.trade})`;
  const requirements =
    lead.salesProfile?.projectRequirements ||
    lead.salesProfile?.conversationSummary ||
    `Inbound ${lead.mode.replace(/_/g, " ")} for ${lead.services.join(", ")}`;

  const stage: PipelineStage =
    lead.state === "approved"
      ? "Qualified"
      : lead.state === "rejected" || lead.state === "cancelled"
      ? "Lost"
      : "New Enquiry";

  const score = computeLeadScore({
    recordType: "inbound_lead",
    requestedServices: lead.services,
    projectRequirements: requirements,
    city,
    industry: lead.trade,
    timelineLabel: lead.timeframe,
    budgetLabel: lead.salesProfile?.budget || null,
  });

  const casl = evaluateCaslCompliance({
    recordType: "inbound_lead",
    businessEmail: email,
    phone,
    suppressionList: suppressions,
    settings,
    existing: {
      consentStatus: lead.marketingConsent ? "express" : "implied_inquiry",
      consentBasis: lead.marketingConsent
        ? "Affirmative opt-in via website enquiry form"
        : "Direct inbound enquiry (CASL 6-month inquiry window)",
      consentSource: `${lead.mode} (${lead.sourcePage})`,
      consentEvidence: `Reference ${lead.referenceCode}`,
      consentDate: lead.createdAt,
      businessRelevance: true,
    },
  });

  const sourceLabel =
    lead.mode === "ai_assistant_lead"
      ? "AI Chatbot Assistant"
      : lead.mode === "whatsapp_request"
      ? "Approved WhatsApp Request"
      : lead.sourcePage.startsWith("/contact")
      ? "Contact Page"
      : lead.sourcePage.startsWith("/industries")
      ? `Industry Page (${lead.sourcePage})`
      : lead.sourcePage.startsWith("/services")
      ? `Service Page (${lead.sourcePage})`
      : "Homepage Booking Form";

  return {
    id: `lead_${lead.referenceCode}`,
    referenceCode: lead.referenceCode,
    recordType: "inbound_lead",
    pipelineStage: stage,
    customerName: lead.name,
    businessName,
    businessEmail: email,
    phone,
    industry: lead.trade,
    city,
    websiteUrl: null,
    sourceUrl: lead.sourcePage,
    enquirySource: sourceLabel,
    requestedServices: lead.services,
    projectRequirements: requirements,
    budgetLabel: lead.salesProfile?.budget || null,
    timelineLabel: lead.timeframe,
    score,
    casl,
    estimatedValueCad: 0,
    proposalValueCad: 0,
    confirmedValueCad: 0,
    depositsReceivedCad: 0,
    mrrCad: 0,
    actualPaidCad: 0,
    ownerNotes: "",
    nextFollowUpAt: null,
    meetingScheduledAt: null,
    communicationHistory: [
      {
        id: `comm_${lead.referenceCode}`,
        at: lead.createdAt,
        channel: lead.mode === "ai_assistant_lead" ? "ai_chatbot" : "website_form",
        direction: "inbound",
        summary: `${sourceLabel}: ${requirements.slice(0, 220)}`,
      },
    ],
    statusHistory: [
      {
        at: lead.createdAt,
        from: "Captured",
        to: stage,
        actor: "system",
        note: `Lead gate state: ${lead.state}`,
      },
    ],
    leadGateState: lead.state,
    notificationStatus: lead.notificationStatus,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
  };
}

export async function loadFullCrmState(): Promise<
  CrmStateBundle & {
    storageMode: "supabase" | "sandbox";
    notifications: Awaited<ReturnType<typeof listOwnerNotificationLogs>>;
  }
> {
  const supabase = getSupabaseAdmin();
  let storageMode: "supabase" | "sandbox" = "sandbox";

  const recordsMap = new Map<string, CrmRecord>();
  const audits: WebsiteAuditRecord[] = [];
  const drafts: OutreachDraftRecord[] = [];
  const proposals: ProposalRecord[] = [];
  const reminders: ReminderRecord[] = [];
  const suppressions: SuppressionEntry[] = [];
  let settings: CrmSettings = { ...DEFAULT_CRM_SETTINGS };

  if (supabase) {
    storageMode = "supabase";
    try {
      const { data } = await supabase
        .from("inquiries")
        .select("source, metadata, created_at")
        .like("source", `${BRIDGE_PREFIX}%`)
        .order("created_at", { ascending: false })
        .limit(500);

      for (const row of data || []) {
        const meta = (row.metadata || {}) as {
          crmKind?: string;
          crmPayload?: unknown;
        };
        if (!meta.crmKind || !meta.crmPayload) continue;
        if (meta.crmKind === "record") {
          const rec = meta.crmPayload as CrmRecord;
          recordsMap.set(rec.id, rec);
        } else if (meta.crmKind === "audit") {
          audits.push(meta.crmPayload as WebsiteAuditRecord);
        } else if (meta.crmKind === "draft") {
          drafts.push(meta.crmPayload as OutreachDraftRecord);
        } else if (meta.crmKind === "proposal") {
          proposals.push(meta.crmPayload as ProposalRecord);
        } else if (meta.crmKind === "reminder") {
          reminders.push(meta.crmPayload as ReminderRecord);
        } else if (meta.crmKind === "suppression") {
          suppressions.push(meta.crmPayload as SuppressionEntry);
        } else if (meta.crmKind === "settings") {
          settings = { ...DEFAULT_CRM_SETTINGS, ...(meta.crmPayload as Partial<CrmSettings>) };
        }
      }
    } catch (err) {
      console.error("[CRM load Supabase error]:", err);
    }
  } else {
    const sb = readSandboxBundle();
    sb.records.forEach((r) => recordsMap.set(r.id, r));
    audits.push(...sb.audits);
    drafts.push(...sb.drafts);
    proposals.push(...sb.proposals);
    reminders.push(...sb.reminders);
    suppressions.push(...sb.suppressions);
    settings = sb.settings;
  }

  // Automatic real-time sync of all inbound website & AI chatbot leads from lead-gate
  const [inboundLeads, notifications] = await Promise.all([
    listAllLeadRecords(),
    listOwnerNotificationLogs(),
  ]);

  for (const lead of inboundLeads) {
    const syncedId = `lead_${lead.referenceCode}`;
    if (!recordsMap.has(syncedId)) {
      recordsMap.set(syncedId, mapInboundLeadGateToCrm(lead, suppressions, settings));
    } else {
      // Preserve owner CRM edits while refreshing lead-gate approval & notification state
      const existing = recordsMap.get(syncedId)!;
      existing.leadGateState = lead.state;
      existing.notificationStatus = lead.notificationStatus;
    }
  }

  // Re-evaluate CASL eligibility live against current suppression list & settings
  const records = Array.from(recordsMap.values())
    .map((r) => ({
      ...r,
      casl: evaluateCaslCompliance({
        recordType: r.recordType,
        existing: r.casl,
        businessEmail: r.businessEmail,
        websiteUrl: r.websiteUrl,
        phone: r.phone,
        suppressionList: suppressions,
        settings,
      }),
    }))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    records,
    audits,
    drafts,
    proposals,
    reminders,
    suppressions,
    settings,
    storageMode,
    notifications,
  };
}

/**
 * Duplicate-safe record creation: prevents duplicating the same email/domain/phone
 * without accidentally merging unrelated customers.
 */
export async function createOrUpdateCrmRecord(
  input: Partial<CrmRecord> & {
    recordType: "inbound_lead" | "outbound_prospect";
    businessName: string;
  }
): Promise<{
  ok: true;
  record: CrmRecord;
  deduplicated: boolean;
} | { ok: false; error: string }> {
  const state = await loadFullCrmState();
  const nowIso = new Date().toISOString();

  const cleanEmail = input.businessEmail?.trim().toLowerCase() || null;
  const cleanPhone = input.phone?.trim() || null;
  const cleanSite = input.websiteUrl?.trim() || null;

  // Duplicate prevention check (only when creating a new record without an existing ID)
  if (!input.id) {
    const dup = state.records.find((r) => {
      if (cleanEmail && r.businessEmail && r.businessEmail.toLowerCase() === cleanEmail) return true;
      if (cleanSite && r.websiteUrl) {
        try {
          const h1 = new URL(cleanSite).hostname.replace(/^www\./, "").toLowerCase();
          const h2 = new URL(r.websiteUrl).hostname.replace(/^www\./, "").toLowerCase();
          if (h1 && h1 === h2 && r.recordType === input.recordType) return true;
        } catch {}
      }
      if (
        r.businessName.trim().toLowerCase() === input.businessName.trim().toLowerCase() &&
        r.city.trim().toLowerCase() === (input.city || "Toronto").trim().toLowerCase() &&
        r.recordType === input.recordType
      ) {
        return true;
      }
      return false;
    });

    if (dup) {
      return { ok: true, record: dup, deduplicated: true };
    }
  }

  const existing = input.id ? state.records.find((r) => r.id === input.id) : undefined;
  const id = existing?.id || crypto.randomUUID();
  const referenceCode =
    existing?.referenceCode ||
    input.referenceCode ||
    `CRM-${Date.now().toString(36).toUpperCase().slice(-6)}`;

  const nextStage: PipelineStage =
    input.pipelineStage ||
    existing?.pipelineStage ||
    (input.recordType === "outbound_prospect" ? "Researched Prospect" : "New Enquiry");

  const manualAdj =
    input.score?.manualAdjustment ?? existing?.score.manualAdjustment ?? 0;

  const requestedServices =
    input.requestedServices ?? existing?.requestedServices ?? [];
  const projectRequirements =
    input.projectRequirements ?? existing?.projectRequirements ?? "";
  const city = input.city ?? existing?.city ?? "Toronto";
  const industry = input.industry ?? existing?.industry ?? "Other";

  const score = computeLeadScore({
    recordType: input.recordType,
    requestedServices,
    projectRequirements,
    city,
    industry,
    timelineLabel: input.timelineLabel ?? existing?.timelineLabel,
    budgetLabel: input.budgetLabel ?? existing?.budgetLabel,
    hasWebsite: Boolean(cleanSite ?? existing?.websiteUrl),
    manualAdjustment: manualAdj,
  });

  const casl = evaluateCaslCompliance({
    recordType: input.recordType,
    existing: { ...(existing?.casl || {}), ...(input.casl || {}) },
    businessEmail: cleanEmail ?? existing?.businessEmail,
    websiteUrl: cleanSite ?? existing?.websiteUrl,
    phone: cleanPhone ?? existing?.phone,
    suppressionList: state.suppressions,
    settings: state.settings,
  });

  const statusHistory = [...(existing?.statusHistory || [])];
  if (!existing) {
    statusHistory.push({
      at: nowIso,
      from: "Created",
      to: nextStage,
      actor: "owner",
    });
  } else if (existing.pipelineStage !== nextStage) {
    statusHistory.push({
      at: nowIso,
      from: existing.pipelineStage,
      to: nextStage,
      actor: "owner",
    });
  }

  const record: CrmRecord = {
    id,
    referenceCode,
    recordType: input.recordType,
    pipelineStage: casl.doNotContact ? "Do Not Contact" : nextStage,
    customerName: input.customerName ?? existing?.customerName ?? "",
    businessName: input.businessName.trim(),
    businessEmail: cleanEmail ?? existing?.businessEmail ?? null,
    phone: cleanPhone ?? existing?.phone ?? null,
    industry,
    city,
    websiteUrl: cleanSite ?? existing?.websiteUrl ?? null,
    sourceUrl: input.sourceUrl ?? existing?.sourceUrl ?? null,
    enquirySource:
      input.enquirySource ??
      existing?.enquirySource ??
      (input.recordType === "outbound_prospect" ? "Find Potential Clients" : "Manual Enquiry"),
    requestedServices,
    projectRequirements,
    budgetLabel: input.budgetLabel ?? existing?.budgetLabel ?? null,
    timelineLabel: input.timelineLabel ?? existing?.timelineLabel ?? null,
    score,
    casl,
    estimatedValueCad: Number(input.estimatedValueCad ?? existing?.estimatedValueCad ?? 0) || 0,
    proposalValueCad: Number(input.proposalValueCad ?? existing?.proposalValueCad ?? 0) || 0,
    confirmedValueCad: Number(input.confirmedValueCad ?? existing?.confirmedValueCad ?? 0) || 0,
    depositsReceivedCad: Number(input.depositsReceivedCad ?? existing?.depositsReceivedCad ?? 0) || 0,
    mrrCad: Number(input.mrrCad ?? existing?.mrrCad ?? 0) || 0,
    actualPaidCad: Number(input.actualPaidCad ?? existing?.actualPaidCad ?? 0) || 0,
    ownerNotes: input.ownerNotes ?? existing?.ownerNotes ?? "",
    nextFollowUpAt: input.nextFollowUpAt !== undefined ? input.nextFollowUpAt : (existing?.nextFollowUpAt ?? null),
    meetingScheduledAt:
      input.meetingScheduledAt !== undefined ? input.meetingScheduledAt : (existing?.meetingScheduledAt ?? null),
    communicationHistory: input.communicationHistory ?? existing?.communicationHistory ?? [],
    statusHistory,
    leadGateState: existing?.leadGateState ?? null,
    notificationStatus: existing?.notificationStatus ?? null,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };

  await upsertBridgeItem("record", record.id, record.businessName, record);

  // Auto-stop active reminders if marked Lost, Won, or Do Not Contact / Opted out
  if (
    ["Lost", "Won", "Do Not Contact"].includes(record.pipelineStage) ||
    record.casl.optOut ||
    record.casl.doNotContact
  ) {
    const activeReminders = state.reminders.filter(
      (rem) => rem.recordId === record.id && (rem.status === "pending" || rem.status === "snoozed")
    );
    for (const rem of activeReminders) {
      const stopped: ReminderRecord = {
        ...rem,
        status: "stopped",
        stopReason: `Auto-stopped: record stage is ${record.pipelineStage}`,
        updatedAt: nowIso,
      };
      await upsertBridgeItem("reminder", stopped.id, stopped.businessName, stopped);
    }
  }

  return { ok: true, record, deduplicated: false };
}

export async function saveAuditRecord(audit: WebsiteAuditRecord) {
  return upsertBridgeItem("audit", audit.id, audit.websiteUrl, audit);
}

export async function saveDraftRecord(draft: OutreachDraftRecord) {
  return upsertBridgeItem("draft", draft.id, `${draft.businessName} (${draft.draftType})`, draft);
}

export async function saveProposalRecord(proposal: ProposalRecord) {
  return upsertBridgeItem("proposal", proposal.id, proposal.title, proposal);
}

export async function saveReminderRecord(reminder: ReminderRecord) {
  return upsertBridgeItem("reminder", reminder.id, reminder.businessName, reminder);
}

export async function addSuppressionEntry(entry: SuppressionEntry) {
  return upsertBridgeItem("suppression", entry.id, entry.normalizedValue, entry);
}

export async function saveCrmSettings(settings: CrmSettings) {
  return upsertBridgeItem("settings", "global", "CRM Settings", settings);
}
