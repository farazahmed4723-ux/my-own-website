import { BUSINESS } from "@/lib/site-config";
import type { QualifiedLeadRecord } from "@/lib/lead-gate";
import {
  classifyEnquiryPurpose,
  getSubjectPrefixForClassification,
  shortenTimeframeForSubject,
  shortenTradeForSubject,
  type QuotationDetails,
} from "@/lib/quotation";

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

export function collectReferenceLinks(qd?: QuotationDetails): string[] {
  if (!qd) return [];
  const links: string[] = [];
  if (qd.website?.existingWebsiteUrl) {
    links.push(`Existing website: ${qd.website.existingWebsiteUrl}`);
  }
  if (qd.website?.referenceWebsiteUrl) {
    links.push(`Reference website: ${qd.website.referenceWebsiteUrl}`);
  }
  if (qd.video?.referenceVideoUrl) {
    links.push(`Reference video: ${qd.video.referenceVideoUrl}`);
  }
  return links;
}

export function formatConditionalRequirements(qd?: QuotationDetails): string[] {
  if (!qd) return [];
  const sections: string[] = [];

  if (qd.website) {
    const w = qd.website;
    const wLines = [
      w.projectMode ? `  - Project type: ${w.projectMode}` : null,
      w.existingWebsiteUrl ? `  - Existing website URL: ${w.existingWebsiteUrl}` : null,
      w.pageCount ? `  - Approximate pages: ${w.pageCount}` : null,
      w.features && w.features.length > 0 ? `  - Required features: ${w.features.join(", ")}` : null,
      w.referenceWebsiteUrl ? `  - Reference website: ${w.referenceWebsiteUrl}` : null,
    ].filter((l): l is string => Boolean(l));

    if (wLines.length > 0) {
      sections.push(`Website Development Details:\n${wLines.join("\n")}`);
    }
  }

  if (qd.ai) {
    const a = qd.ai;
    const aLines = [
      a.existingSoftware ? `  - Existing business software: ${a.existingSoftware}` : null,
      a.capabilities && a.capabilities.length > 0
        ? `  - Requested AI capabilities: ${a.capabilities.join(", ")}`
        : null,
      a.monthlyEnquiries ? `  - Approximate monthly enquiries: ${a.monthlyEnquiries}` : null,
    ].filter((l): l is string => Boolean(l));

    if (aLines.length > 0) {
      sections.push(`AI Front Desk & AI Agents Details:\n${aLines.join("\n")}`);
    }
  }

  if (qd.video) {
    const v = qd.video;
    const vLines = [
      v.platforms && v.platforms.length > 0 ? `  - Platforms: ${v.platforms.join(", ")}` : null,
      v.videoCount ? `  - Number of videos: ${v.videoCount}` : null,
      v.duration ? `  - Video duration: ${v.duration}` : null,
      v.editingStyle ? `  - Editing style: ${v.editingStyle}` : null,
      v.elements && v.elements.length > 0
        ? `  - Editing elements: ${v.elements.join(", ")}`
        : null,
      v.referenceVideoUrl ? `  - Reference video: ${v.referenceVideoUrl}` : null,
      v.deadline ? `  - Delivery deadline: ${v.deadline}` : null,
    ].filter((l): l is string => Boolean(l));

    if (vLines.length > 0) {
      sections.push(`Video Editing Details:\n${vLines.join("\n")}`);
    }
  }

  return sections;
}

export function buildOwnerEmailSubject(record: QualifiedLeadRecord): string {
  const sp = record.salesProfile;
  const qd = sp?.quotationDetails;
  const classification =
    qd?.enquiryClassification || classifyEnquiryPurpose(record.purpose);
  const prefix = getSubjectPrefixForClassification(classification);

  if (record.mode === "ai_assistant_lead") {
    const primaryService = record.services[0] || "Website Development";
    return `New Qualified Lead | AI by Faraz | ${primaryService}`;
  }

  const servicesSummary =
    record.services.length <= 2
      ? record.services.join(" + ") || "Project Enquiry"
      : `${record.services[0]} + ${record.services.length - 1} more`;
  const tradeShort = shortenTradeForSubject(record.trade);
  const timelineShort = shortenTimeframeForSubject(record.timeframe);
  const cityShort = (qd?.city || sp?.location || "Toronto").trim();

  return `${prefix} ${servicesSummary} | ${tradeShort} | ${timelineShort} | ${cityShort}`;
}

export function buildOwnerEmailText(record: QualifiedLeadRecord): string {
  const sp = record.salesProfile;
  const qd = sp?.quotationDetails;
  const torontoTime = formatTorontoTimestamp(record.createdAt);
  const classification =
    qd?.enquiryClassification || classifyEnquiryPurpose(record.purpose);
  const preferredMethod =
    record.mode === "whatsapp_request"
      ? `WhatsApp / ${record.contactType === "phone" ? "Phone" : "Email"}`
      : record.contactType === "phone"
      ? "Phone"
      : "Email";
  const emailVal =
    record.contactType === "email"
      ? record.normalizedContact
      : "Not provided (phone preferred)";
  const phoneVal =
    record.contactType === "phone"
      ? record.normalizedContact
      : "Not provided (email preferred)";
  const servicesLabel = record.services.join(", ") || "Not specified";
  const cityLabel = (qd?.city || sp?.location || "Toronto / GTA (not specified)").trim();
  const budgetLabel = (qd?.budgetCad || sp?.budget || "Prefer to discuss on call").trim();
  const conditionalBlocks = formatConditionalRequirements(qd);
  const refLinks = collectReferenceLinks(qd);

  const lines: (string | null)[] = [
    `=== ENQUIRY OVERVIEW ===`,
    `Unique Enquiry ID: ${record.referenceCode}`,
    `Enquiry Type / Qualification: ${classification}`,
    `Selected Services: ${servicesLabel}`,
    `Business Category: ${record.trade || "Not specified"}`,
    `City / Area: ${cityLabel}`,
    `Estimated Budget (CAD): ${budgetLabel}`,
    `Timeline: ${record.timeframe || "Not specified"}`,
    `Review Status: ${record.state} (Awaiting Faraz's approval — no meeting or WhatsApp unlocked automatically)`,
    ``,
    `=== PROJECT REQUIREMENTS ===`,
    ...(conditionalBlocks.length > 0 ? conditionalBlocks : []),
    sp?.projectRequirements
      ? `Additional Notes:\n  ${sp.projectRequirements}`
      : record.sampleRef
      ? `Sample Reference: ${record.sampleRef}`
      : conditionalBlocks.length === 0
      ? `No extra notes provided.`
      : null,
    ``,
    `=== REFERENCE LINKS ===`,
    refLinks.length > 0 ? refLinks.join("\n") : "None provided",
    ``,
    `=== CUSTOMER CONTACT DETAILS ===`,
    `Full Name: ${record.name}`,
    `Business Name: ${sp?.businessName || "Not provided"}`,
    `Email Address: ${emailVal}`,
    `Phone Number: ${phoneVal}`,
    `Preferred Contact Method: ${preferredMethod}`,
    `Marketing Opt-In: ${record.marketingConsent ? "Yes" : "No"}`,
    ``,
    sp?.conversationSummary ? `=== CONVERSATION SUMMARY ===\n${sp.conversationSummary}\n` : null,
    `=== SUBMISSION METADATA ===`,
    `Submission Date & Time: ${torontoTime}`,
    `Source Page: ${record.sourcePage || "/"}`,
    `Submission Channel: ${record.mode}`,
    ``,
    `=== RECOMMENDED NEXT ACTION ===`,
    sp?.recommendedNextAction ||
      `Review enquiry ${record.referenceCode} in ${BUSINESS.website}/admin/dashboard, then reply directly or send a private booking link.`,
  ];

  return lines.filter((line): line is string => line !== null).join("\n");
}

/**
 * Builds a Web3Forms FREE PLAN ONLY payload.
 * Uses only free-plan supported fields (access_key, subject, from_name, replyto, botcheck,
 * message, and structured custom fields). Zero Pro features, zero auto-responders, zero webhooks.
 */
export function buildWeb3FormsPayload(
  record: QualifiedLeadRecord
): Record<string, string | boolean> | null {
  const accessKey = (process.env.WEB3FORMS_ACCESS_KEY || "").trim();
  if (!accessKey) return null;

  const sp = record.salesProfile;
  const qd = sp?.quotationDetails;
  const classification =
    qd?.enquiryClassification || classifyEnquiryPurpose(record.purpose);
  const subject = buildOwnerEmailSubject(record);
  const messageText = buildOwnerEmailText(record);
  const torontoTime = formatTorontoTimestamp(record.createdAt);
  const refLinks = collectReferenceLinks(qd);
  const conditionalSummary = formatConditionalRequirements(qd).join(" | ");
  const preferredMethod =
    record.mode === "whatsapp_request"
      ? `WhatsApp (${record.contactType === "phone" ? "Phone" : "Email"})`
      : record.contactType === "phone"
      ? "Phone"
      : "Email";

  const payload: Record<string, string | boolean> = {
    access_key: accessKey,
    subject,
    from_name: `${BUSINESS.brand} Website`,
    botcheck: false,
    "Unique Enquiry ID": record.referenceCode,
    "Enquiry Type": classification,
    "Selected Services": record.services.join(", ") || "Not specified",
    "Business Category": record.trade || "Not specified",
    "City / Location": (qd?.city || sp?.location || "Toronto / GTA").trim(),
    "Budget (CAD)": (qd?.budgetCad || sp?.budget || "Prefer to discuss on call").trim(),
    Timeline: record.timeframe || "Not specified",
    "Full Name": record.name,
    "Business Name": sp?.businessName || "Not provided",
    "Email Address":
      record.contactType === "email"
        ? record.normalizedContact
        : "Not provided (phone preferred)",
    "Phone Number":
      record.contactType === "phone"
        ? record.normalizedContact
        : "Not provided (email preferred)",
    "Preferred Contact Method": preferredMethod,
    "Project Requirements":
      [conditionalSummary, sp?.projectRequirements, record.sampleRef ? `Sample: ${record.sampleRef}` : ""]
        .filter(Boolean)
        .join(" | ") || "Not provided",
    "Reference Links": refLinks.length > 0 ? refLinks.join(" | ") : "None provided",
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
 * Shared server-side Web3Forms submission handler (FREE PLAN ONLY).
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
