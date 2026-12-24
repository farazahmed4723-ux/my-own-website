/**
 * Central site configuration and verified business facts for AI by Faraz.
 * Separates canonical production origin from preview/deployment origins.
 * Strictly NO printed phone numbers, NO pre-approval wa.me links, and NO server secrets.
 */

const rawCanonical = (process.env.CANONICAL_SITE_URL || "https://www.aibyfaraz.com")
  .trim()
  .replace(/\/$/, "");

/**
 * Authoritative canonical production origin.
 * Never derived from arbitrary NEXT_PUBLIC_APP_URL or preview deployment hostnames.
 */
export const CANONICAL_ORIGIN =
  rawCanonical === "https://aibyfaraz.com"
    ? "https://www.aibyfaraz.com"
    : rawCanonical.startsWith("https://") && !rawCanonical.includes("localhost")
    ? rawCanonical
    : "https://www.aibyfaraz.com";

/**
 * Single authoritative preview-environment predicate used consistently across
 * metadata, robots.txt, sitemap.xml, next.config headers, analytics, and API routes.
 */
export const IS_PREVIEW_ENV =
  process.env.VERCEL_ENV === "preview" ||
  process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" ||
  process.env.NEXT_PUBLIC_IS_PREVIEW === "true";

const rawGoogleProfile = (process.env.NEXT_PUBLIC_GOOGLE_PROFILE_URL || "").trim();
const isVerifiedGoogleProfileUrl =
  rawGoogleProfile.startsWith("https://") &&
  !rawGoogleProfile.includes("/search?q=");

export const BUSINESS = {
  brand: "AI by Faraz",
  founder: "Faraz Ahmed",
  city: "Toronto",
  province: "Ontario",
  country: "Canada",
  areaServedShort: "Toronto, ON · Serving the GTA, Mississauga & worldwide",
  email: "aiguidebyfaraz@gmail.com",
  website: CANONICAL_ORIGIN,
  linkedin: "https://www.linkedin.com/in/faraz-ahmad-b11b36437/",
  instagram: "https://www.instagram.com/aibyfaraz",
  youtube: "https://www.youtube.com/@aibyfaraz",
  tiktok: "https://www.tiktok.com/@farazahmed8789",
  /**
   * Verified official Google Business Profile URL (null until owner provides official GBP share URL).
   * Used for JSON-LD sameAs — never populated with a search-query fallback.
   */
  verifiedGoogleProfileUrl: isVerifiedGoogleProfileUrl ? rawGoogleProfile : null,
  /**
   * UI link for Google reviews (falls back to brand search in UI only until NEXT_PUBLIC_GOOGLE_PROFILE_URL is set).
   */
  googleProfileUrl: isVerifiedGoogleProfileUrl
    ? rawGoogleProfile
    : "https://www.google.com/search?q=AI+by+Faraz+Toronto",
  bookingUrl: (process.env.NEXT_PUBLIC_BOOKING_URL || "").trim(),
  // Public GA4 Measurement ID preserved from original production site; disabled in preview and gated by consent.
  gaMeasurementId: (process.env.NEXT_PUBLIC_GA_ID || "G-VSTGF37NNN").trim(),
  clarityId: (process.env.NEXT_PUBLIC_CLARITY_ID || "").trim(),
  turnstileSiteKey: (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "").trim(),
  // Proposed retention period — pending owner & Canadian privacy review before production claim.
  proposedRetentionLabel: "as long as needed to handle your enquiry or as requested for deletion",
} as const;

export interface RealReviewExcerpt {
  reviewerName: string;
  rating: number;
  quote?: string;
  businessName?: string;
  dateLabel?: string;
  sourceUrl?: string;
}

/**
 * Verified Google Business Profile reviews.
 * Populate ONLY with exact verbatim reviews verified from the official
 * AI by Faraz Google Business Profile or owner-provided screenshots.
 * Never invent quotes, star counts, or review dates.
 */
export const REAL_REVIEW_EXCERPTS: RealReviewExcerpt[] = [];

export function buildWhatsAppMessage(tradeLabel?: string, needLabel?: string): string {
  const trade =
    tradeLabel && tradeLabel !== "Other" && tradeLabel !== "Another trade"
      ? tradeLabel
      : "";
  const need = needLabel || "a project";

  if (trade) {
    return `Hi Faraz, I run a ${trade} business and I am interested in ${need}.`;
  }
  return `Hi Faraz, I would like to discuss ${need} for my business.`;
}

/**
 * Qualified Contact Gate safeguard:
 * Routes visitors to the qualified contact gate instead of exposing a pre-approval wa.me link.
 */
export function openWhatsAppChat(_prefilledMessage?: string) {
  if (typeof window === "undefined") return;
  window.location.assign("/contact?channel=whatsapp");
}
