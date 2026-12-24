export type EnquiryClassification =
  | "Ready to hire"
  | "Quote requested"
  | "Exploring services"
  | "General enquiry";

export interface WebsiteQuotationDetails {
  projectMode?: string; // "New website" | "Redesign existing website"
  existingWebsiteUrl?: string;
  pageCount?: string;
  features?: string[];
  referenceWebsiteUrl?: string;
}

export interface AiQuotationDetails {
  existingSoftware?: string;
  capabilities?: string[];
  monthlyEnquiries?: string;
}

export interface VideoQuotationDetails {
  platforms?: string[];
  videoCount?: string;
  duration?: string;
  editingStyle?: string;
  elements?: string[];
  referenceVideoUrl?: string;
  deadline?: string;
}

export interface QuotationDetails {
  enquiryClassification: EnquiryClassification;
  city?: string;
  budgetCad?: string;
  website?: WebsiteQuotationDetails;
  ai?: AiQuotationDetails;
  video?: VideoQuotationDetails;
}

export const AI_SERVICE_VALUES = [
  "AI Front Desk",
  "AI Agents",
  "AI Chatbots",
  "AI Automation",
] as const;

export const GTA_CITY_OPTIONS = [
  "Toronto",
  "Mississauga",
  "Brampton",
  "Vaughan",
  "Markham",
  "Etobicoke",
  "Scarborough",
  "North York",
  "Oakville",
  "Richmond Hill",
  "Other GTA / Ontario",
  "Elsewhere in Canada / International",
] as const;

export const BUDGET_CAD_OPTIONS = [
  "Prefer to discuss on call",
  "Under $1,500 CAD",
  "$1,500 – $3,000 CAD",
  "$3,000 – $6,000 CAD",
  "$6,000+ CAD",
] as const;

export const WEBSITE_MODE_OPTIONS = [
  "New website",
  "Redesign existing website",
] as const;

export const WEBSITE_PAGE_COUNT_OPTIONS = [
  "1–3 pages",
  "4–7 pages",
  "8–15 pages",
  "15+ pages / Not sure",
] as const;

export const WEBSITE_FEATURE_OPTIONS = [
  "Booking system",
  "Online payments",
  "E-commerce",
  "Quote & enquiry forms",
  "Local SEO setup",
  "Custom features",
] as const;

export const AI_CAPABILITY_OPTIONS = [
  "Missed-call handling",
  "Website chatbot",
  "Email automation",
  "Appointment scheduling",
] as const;

export const AI_MONTHLY_ENQUIRIES_OPTIONS = [
  "Under 50 / month",
  "50–150 / month",
  "150–400 / month",
  "400+ / month",
  "Not sure yet",
] as const;

export const VIDEO_PLATFORM_OPTIONS = [
  "Instagram Reels",
  "TikTok",
  "YouTube Shorts",
  "YouTube / Landscape",
  "Paid Ads",
] as const;

export const VIDEO_COUNT_OPTIONS = [
  "1–3 videos",
  "4–8 videos / month",
  "10–20 videos / month",
  "Ongoing / Not sure",
] as const;

export const VIDEO_DURATION_OPTIONS = [
  "Under 30 seconds",
  "30–60 seconds",
  "1–3 minutes",
  "3+ minutes",
] as const;

export const VIDEO_STYLE_OPTIONS = [
  "Clean talking-head & cuts",
  "High-retention Reels / viral pacing",
  "Cinematic / brand showcase",
  "Raw-to-edited transformation",
] as const;

export const VIDEO_ELEMENT_OPTIONS = [
  "Captions",
  "B-roll",
  "Motion graphics",
  "Sound effects",
] as const;

export function hasWebsiteService(services: readonly string[]): boolean {
  return services.includes("Website Development");
}

export function hasAiService(services: readonly string[]): boolean {
  return services.some((s) => (AI_SERVICE_VALUES as readonly string[]).includes(s));
}

export function hasVideoService(services: readonly string[]): boolean {
  return services.includes("Video Editing");
}

export function classifyEnquiryPurpose(purpose: string): EnquiryClassification {
  switch (purpose) {
    case "hire":
      return "Ready to hire";
    case "quote":
      return "Quote requested";
    case "explore":
      return "Exploring services";
    default:
      return "General enquiry";
  }
}

export function getSubjectPrefixForClassification(
  classification: EnquiryClassification
): string {
  switch (classification) {
    case "Ready to hire":
      return "[READY TO HIRE]";
    case "Quote requested":
      return "[QUOTE REQUEST]";
    case "Exploring services":
      return "[EXPLORING]";
    default:
      return "[GENERAL ENQUIRY]";
  }
}

export function shortenTradeForSubject(trade: string): string {
  const clean = trade.trim();
  if (!clean) return "Business";
  if (clean === "Limo & Chauffeur") return "Limo";
  if (clean === "Trucking & Logistics") return "Trucking";
  if (clean === "Dental & Clinics") return "Dental";
  if (clean === "Creator / personal brand") return "Creator";
  if (clean === "Another trade") return "Local Trade";
  return clean;
}

export function shortenTimeframeForSubject(timeframe: string): string {
  const clean = timeframe.trim();
  if (clean === "This month") return "This Month";
  if (clean === "In 1–3 months") return "1–3 Months";
  if (clean === "Later or still deciding") return "Flexible";
  return clean || "Flexible";
}

/**
 * Safely normalizes an optional user-supplied URL.
 * Returns { ok: true, url: "" } if blank, { ok: true, url: "https://..." } if valid,
 * or { ok: false, error } if the user typed an invalid or unsafe protocol/URL.
 */
export function validateOptionalUrl(
  raw: string | undefined | null,
  fieldLabel = "URL"
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return { ok: true, url: "" };
  if (trimmed.length > 240) {
    return { ok: false, error: `${fieldLabel} is too long (maximum 240 characters).` };
  }

  // Block dangerous schemes explicitly
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return { ok: false, error: `Enter a valid http(s) ${fieldLabel}.` };
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { ok: false, error: `Enter a valid http(s) ${fieldLabel}.` };
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return {
        ok: false,
        error: `Enter a valid ${fieldLabel} like https://example.com.`,
      };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return {
      ok: false,
      error: `Enter a valid ${fieldLabel} like https://example.com.`,
    };
  }
}

export function createEmptyQuotationDetails(): QuotationDetails {
  return {
    enquiryClassification: "Quote requested",
    city: "",
    budgetCad: "",
    website: {
      projectMode: "",
      existingWebsiteUrl: "",
      pageCount: "",
      features: [],
      referenceWebsiteUrl: "",
    },
    ai: {
      existingSoftware: "",
      capabilities: [],
      monthlyEnquiries: "",
    },
    video: {
      platforms: [],
      videoCount: "",
      duration: "",
      editingStyle: "",
      elements: [],
      referenceVideoUrl: "",
      deadline: "",
    },
  };
}
