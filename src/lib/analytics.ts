/**
 * Privacy-safe GA4 event helpers.
 * STRICT RULE:
 * - Allowlist-only enumerated parameters (page, trade, service, section, location, slug, bands).
 * - NEVER send free text, names, email, phone, tokens, or raw query params to analytics.
 * - Strictly disabled in preview environments.
 */

import { IS_PREVIEW_ENV } from "@/lib/site-config";

export type GaEventName =
  | "generate_lead"
  | "booking_complete"
  | "booking_link_click"
  | "booking_form_start"
  | "whatsapp_click"
  | "whatsapp_access_request"
  | "book_call_click"
  | "trade_select"
  | "calculator_start"
  | "calculator_complete"
  | "calculator_interaction"
  | "chat_open"
  | "chat_qualified"
  | "qualified_chat_lead"
  | "chat_booking"
  | "lead_magnet_download"
  | "guide_read"
  | "guide_to_service_click"
  | "review_link_click"
  | "case_study_view"
  | "portfolio_view"
  | "service_enquiry";

const ALLOWED_PARAM_KEYS = new Set([
  "page",
  "trade",
  "service",
  "section",
  "location",
  "slug",
  "missed_range",
  "job_value_band",
  "share_range",
  "source",
  "asset",
  "channel",
]);

const PII_PATTERN = /(@|\+?\d[\d\s().-]{7,}\d|token=|ref=)/i;

export type SafeEventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function sanitizeAnalyticsParams(
  params: SafeEventParams,
  fallbackPath?: string
): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!ALLOWED_PARAM_KEYS.has(key)) continue;
    if (value === undefined || value === "") continue;
    if (typeof value === "string") {
      const trimmed = value.trim().slice(0, 64);
      if (!trimmed || PII_PATTERN.test(trimmed)) continue;
      clean[key] = trimmed;
    } else if (typeof value === "number" || typeof value === "boolean") {
      clean[key] = value;
    }
  }
  if (!clean.page && fallbackPath) {
    // Strip any query string or hash so tokens/PII never enter page param
    clean.page = fallbackPath.split("?")[0].split("#")[0].slice(0, 100);
  }
  return clean;
}

export function trackEvent(eventName: GaEventName, params: SafeEventParams = {}) {
  if (IS_PREVIEW_ENV) return;
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;

  const clean = sanitizeAnalyticsParams(params, window.location?.pathname);
  window.gtag("event", eventName, clean);
}
