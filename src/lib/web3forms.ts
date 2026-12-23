import { BUSINESS } from "@/lib/site-config";
import type { QualifiedLeadRecord } from "@/lib/lead-gate";

export interface Web3FormsDeliveryResult {
  delivered: boolean;
  configured: boolean;
  statusCode?: number;
  error?: string;
}

export function isWeb3FormsConfigured(): boolean {
  return Boolean((process.env.WEB3FORMS_ACCESS_KEY || "").trim());
}

export function formatTorontoTimestamp(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Toronto",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZoneName: "short",
    }).format(d);
    return `${formatted} (${d.toISOString()})`;
  } catch {
    return isoDate;
  }
}

export function buildOwnerEmailSubject(record: QualifiedLeadRecord): string {
  const primaryService = record.services[0] || "Website Development";
  if (record.mode === "ai_assistant_lead") {
    return `New Qualified Lead | AI by Faraz | ${primaryService}`;
  }
  const allServices = record.services.join(" + ") || primaryService;
  return `New Enquiry | AI by Faraz | ${allServices} (${record.referenceCode})`;
}

export function buildOwnerEmailText(record: QualifiedLeadRecord): string {
  const sp = record.salesProfile;
  const torontoTime = formatTorontoTimestamp(record.createdAt);
  const emailVal =
    record.contactType === "email"
      ? record.normalizedContact
      : "Not provided (phone preferred)";
  const phoneVal =
    record.contactType === "phone"
      ? record.normalizedContact
      : "Not provided (email preferred)";
  const servicesLabel = record.services.join(", ") || "Not specified";

  const lines = [
    `Unique Enquiry ID: ${record.referenceCode}`,
    `Submission Date & Time: ${torontoTime}`,
    `Source Page: ${record.sourcePage || "/"}`,
    `Submission Channel: ${record.mode}`,
    `Review Status: ${record.state} (Awaiting Faraz's approval — no calendar/WhatsApp unlocked yet)`,
    ``,
    `--- CUSTOMER DETAILS ---`,
    `Full Name: ${record.name}`,
    `Email Address: ${emailVal}`,
    `Phone Number: ${phoneVal}`,
    `Business Name: ${sp?.businessName || "Not provided"}`,
    `Business Industry: ${record.trade || "Not specified"}`,
    sp?.location ? `Location: ${sp.location}` : null,
    ``,
    `--- PROJECT DETAILS ---`,
    `Selected Services: ${servicesLabel}`,
    `Enquiry Purpose: ${record.purpose || "Not specified"}`,
    `Expected Timeline: ${record.timeframe || "Not specified"}`,
    sp?.budget ? `Approximate Budget: ${sp.budget}` : null,
    `Project Requirements: ${sp?.projectRequirements || record.sampleRef || "Not provided"}`,
    `Marketing Opt-In: ${record.marketingConsent ? "Yes" : "No"}`,
    ``,
    sp?.conversationSummary ? `--- CONVERSATION SUMMARY ---\n${sp.conversationSummary}\n` : null,
    `--- RECOMMENDED FOLLOW-UP ---`,
    sp?.recommendedNextAction ||
      `Review enquiry ${record.referenceCode} in ${BUSINESS.website}/admin/dashboard and approve or reply directly.`,
  ].filter((line): line is string => line !== null);

  return lines.join("\n");
}

export function buildWeb3FormsPayload(
  record: QualifiedLeadRecord
): Record<string, string | boolean> | null {
  const accessKey = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();
  if (!accessKey) return null;

  const sp = record.salesProfile;
  const subject = buildOwnerEmailSubject(record);
  const messageText = buildOwnerEmailText(record);
  const torontoTime = formatTorontoTimestamp(record.createdAt);

  const payload: Record<string, string | boolean> = {
    access_key: accessKey,
    subject,
    from_name: `${BUSINESS.brand} Website`,
    botcheck: false,
    "Unique Enquiry ID": record.referenceCode,
    "Full Name": record.name,
    "Email Address":
      record.contactType === "email"
        ? record.normalizedContact
        : "Not provided (phone preferred)",
    "Phone Number":
      record.contactType === "phone"
        ? record.normalizedContact
        : "Not provided (email preferred)",
    "Business Name": sp?.businessName || "Not provided",
    "Business Industry": record.trade || "Not specified",
    "Selected Services": record.services.join(", ") || "Not specified",
    "Project Requirements":
      sp?.projectRequirements || record.sampleRef || "Not provided",
    "Enquiry Purpose": record.purpose || "Not specified",
    "Expected Timeline": record.timeframe || "Not specified",
    "Submission Date & Time": torontoTime,
    "Source Page": record.sourcePage || "/",
    message: messageText,
  };

  if (record.contactType === "email" && record.normalizedContact) {
    payload.replyto = record.normalizedContact;
  }
  if (sp?.conversationSummary) {
    payload["Conversation Summary"] = sp.conversationSummary;
  }
  if (sp?.recommendedNextAction) {
    payload["Recommended Follow-up"] = sp.recommendedNextAction;
  }
  return payload;
}

/**
 * Shared server-side Web3Forms submission handler.
 * - Uses process.env.WEB3FORMS_ACCESS_KEY strictly server-side.
 * - Confirms both HTTP 200 and JSON { success: true } from Web3Forms before returning delivered=true.
 * - Note: Web3Forms Free plan applies Cloudflare Bot Fight Mode to datacenter IPs (HTTP 403);
 *   when blocked server-side, callers fall back to official browser-side Web3Forms confirmation
 *   using buildWeb3FormsPayload() AFTER server-side validation and Supabase persistence succeed.
 */
export async function sendLeadViaWeb3Forms(
  record: QualifiedLeadRecord
): Promise<Web3FormsDeliveryResult> {
  const payload = buildWeb3FormsPayload(record);
  if (!payload) {
    return {
      delivered: false,
      configured: false,
      error: "WEB3FORMS_ACCESS_KEY is not configured.",
    };
  }

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(12_000),
      body: JSON.stringify(payload),
    });

    const json = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
    };

    if (res.ok && json.success === true) {
      return { delivered: true, configured: true, statusCode: res.status };
    }

    return {
      delivered: false,
      configured: true,
      statusCode: res.status,
      error: json.message || `Web3Forms returned HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      delivered: false,
      configured: true,
      error: err instanceof Error ? err.message : "Web3Forms network error",
    };
  }
}
