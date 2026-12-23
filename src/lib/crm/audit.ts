import crypto from "node:crypto";
import dns from "node:dns/promises";
import net from "node:net";
import { buildServiceRecommendations } from "./scoring";
import { AuditOpportunity, WebsiteAuditRecord } from "./types";

const MAX_REDIRECTS = 3;
const FETCH_TIMEOUT_MS = 9500;
const MAX_HTML_BYTES = 1_500_000;

/**
 * Strictly blocks private, loopback, link-local, multicast, and cloud metadata IPs
 * to prevent SSRF attacks when analyzing external public websites.
 */
export function isPrivateOrRestrictedIp(ip: string): boolean {
  const clean = ip.trim().toLowerCase();
  if (!clean) return true;

  // Handle IPv4-mapped IPv6 addresses (e.g. ::ffff:127.0.0.1)
  if (clean.startsWith("::ffff:")) {
    return isPrivateOrRestrictedIp(clean.slice(7));
  }

  if (net.isIPv4(clean)) {
    const parts = clean.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8 private
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & AWS/GCP/Azure metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
    if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
    if (a === 192 && b === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmark
    if (a >= 224) return true; // multicast & reserved
    return false;
  }

  if (net.isIPv6(clean)) {
    if (clean === "::1" || clean === "::") return true;
    if (clean.startsWith("fc") || clean.startsWith("fd")) return true; // unique local fc00::/7
    if (clean.startsWith("fe8") || clean.startsWith("fe9") || clean.startsWith("fea") || clean.startsWith("feb")) {
      return true; // link-local fe80::/10
    }
    if (clean.startsWith("ff")) return true; // multicast
    return false;
  }

  return true;
}

export async function validateSafePublicUrl(rawUrl: string): Promise<
  | { ok: true; url: URL }
  | { ok: false; error: string }
> {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed || trimmed.length > 500) {
    return { ok: false, error: "Enter a valid public website URL." };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return { ok: false, error: "Invalid URL format." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Only public http:// and https:// URLs are permitted." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "URLs containing credentials are not permitted." };
  }

  if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
    return { ok: false, error: "Only standard web ports (80/443) are permitted." };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".arpa") ||
    hostname === "metadata.google.internal"
  ) {
    return { ok: false, error: "Private or internal hostnames are blocked." };
  }

  if (net.isIP(hostname)) {
    if (isPrivateOrRestrictedIp(hostname)) {
      return { ok: false, error: "Private, loopback, or metadata IP addresses are blocked." };
    }
    return { ok: true, url: parsed };
  }

  try {
    const addresses = await dns.lookup(hostname, { all: true });
    if (!addresses || addresses.length === 0) {
      return { ok: false, error: "Could not resolve domain name." };
    }
    for (const entry of addresses) {
      if (isPrivateOrRestrictedIp(entry.address)) {
        return {
          ok: false,
          error: "Domain resolves to a private or restricted network address.",
        };
      }
    }
  } catch {
    return { ok: false, error: "Domain could not be resolved publicly." };
  }

  return { ok: true, url: parsed };
}

async function safePublicFetch(
  initialUrl: string,
  method: "GET" | "HEAD" = "GET"
): Promise<{
  ok: boolean;
  status: number | null;
  finalUrl: string;
  html: string;
  responseTimeMs: number;
  error?: string;
}> {
  let current = initialUrl;
  const started = Date.now();

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const check = await validateSafePublicUrl(current);
    if (!check.ok) {
      return {
        ok: false,
        status: null,
        finalUrl: current,
        html: "",
        responseTimeMs: Date.now() - started,
        error: check.error,
      };
    }

    try {
      const res = await fetch(check.url.toString(), {
        method,
        redirect: "manual",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        headers: {
          "User-Agent": "AIByFarazPublicAudit/1.0 (+https://www.aibyfaraz.com)",
          Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
        },
      });

      if ([301, 302, 303, 307, 308].includes(res.status)) {
        const loc = res.headers.get("location");
        if (!loc) break;
        current = new URL(loc, check.url).toString();
        continue;
      }

      if (method === "HEAD") {
        return {
          ok: res.ok,
          status: res.status,
          finalUrl: check.url.toString(),
          html: "",
          responseTimeMs: Date.now() - started,
        };
      }

      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
        return {
          ok: res.ok,
          status: res.status,
          finalUrl: check.url.toString(),
          html: "",
          responseTimeMs: Date.now() - started,
          error: `Non-HTML public response (${contentType || "unknown"})`,
        };
      }

      const reader = res.body?.getReader();
      let html = "";
      let total = 0;
      if (reader) {
        const decoder = new TextDecoder();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          total += value.byteLength;
          if (total > MAX_HTML_BYTES) {
            html += decoder.decode(value.slice(0, Math.max(0, MAX_HTML_BYTES - (total - value.byteLength))));
            try {
              await reader.cancel();
            } catch {}
            break;
          }
          html += decoder.decode(value, { stream: true });
        }
      }

      return {
        ok: res.ok,
        status: res.status,
        finalUrl: check.url.toString(),
        html,
        responseTimeMs: Date.now() - started,
      };
    } catch (err) {
      return {
        ok: false,
        status: null,
        finalUrl: current,
        html: "",
        responseTimeMs: Date.now() - started,
        error: err instanceof Error ? err.message : "Public website fetch failed.",
      };
    }
  }

  return {
    ok: false,
    status: null,
    finalUrl: current,
    html: "",
    responseTimeMs: Date.now() - started,
    error: "Too many redirects.",
  };
}

function stripTags(raw: string): string {
  return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * Non-invasive public business website opportunity audit.
 * Strictly read-only public GET — never submits forms, never triggers chat widgets,
 * never probes security vulnerabilities, and never accesses private/internal networks.
 */
export async function analyzePublicBusinessWebsite(input: {
  websiteUrl: string;
  industry?: string;
  recordId?: string | null;
}): Promise<{ ok: true; audit: WebsiteAuditRecord } | { ok: false; error: string }> {
  const initialCheck = await validateSafePublicUrl(input.websiteUrl);
  if (!initialCheck.ok) {
    return { ok: false, error: initialCheck.error };
  }

  const fetched = await safePublicFetch(initialCheck.url.toString(), "GET");
  if (!fetched.html && !fetched.status) {
    return {
      ok: false,
      error: fetched.error || "Could not reach public website.",
    };
  }

  const html = fetched.html || "";
  const lower = html.toLowerCase();
  const finalUrl = fetched.finalUrl;
  const usesHttps = finalUrl.startsWith("https://");

  const hasViewportMeta = /<meta[^>]*name=["']viewport["'][^>]*>/i.test(html);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]).slice(0, 160) : "";
  const descMatch =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  const metaDescription = descMatch ? descMatch[1].trim().slice(0, 300) : "";
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? stripTags(h1Match[1]).slice(0, 140) : "";

  const anchorMatches = Array.from(
    html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)
  );
  const navHrefs: string[] = [];
  let hasContactLink = false;
  let hasQuoteOrBookingCue = false;

  const finalOrigin = new URL(finalUrl).origin;
  for (const m of anchorMatches) {
    const href = m[1].trim();
    const label = stripTags(m[2]).toLowerCase();
    const combined = `${href.toLowerCase()} ${label}`;
    if (/contact|reach-us|get-in-touch/.test(combined)) hasContactLink = true;
    if (/quote|estimate|book|schedule|appointment|reserve|request-a-call|free-call/.test(combined)) {
      hasQuoteOrBookingCue = true;
    }
    if (
      href.startsWith("/") &&
      !href.startsWith("//") &&
      !href.includes("#") &&
      navHrefs.length < 4
    ) {
      const full = `${finalOrigin}${href}`;
      if (!navHrefs.includes(full) && full !== finalUrl) {
        navHrefs.push(full);
      }
    }
  }

  if (/<form\b/i.test(html) && /quote|estimate|book|appointment|contact|message|email/i.test(lower)) {
    hasQuoteOrBookingCue = true;
  }

  const hasVisiblePhone = /tel:\+?\d|(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.test(html);
  const hasVisibleEmail = /mailto:[^\s"']+@[^\s"']+|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(html);
  const hasVisibleChatWidget =
    /intercom|drift|tidio|tawk\.to|livechat|zendesk|crisp\.chat|hubspot.*chat|leadconnector|chat-widget|ai assistant/i.test(
      lower
    );
  const hasReviewsMention = /google review|testimonials|what our clients|reviews/i.test(lower);
  const hasJsonLd = /<script[^>]*type=["']application\/ld\+json["']/i.test(html);

  const imgTags = Array.from(html.matchAll(/<img\b[^>]*>/gi)).map((m) => m[0]);
  const imagesMissingAlt = imgTags.filter((tag) => !/\balt=["'][^"']*["']/i.test(tag)).length;

  // Non-invasive check of up to 4 public same-origin navigation links
  const checkedNavLinks: { url: string; status: number | null }[] = [];
  const brokenPublicNavLinks: string[] = [];
  for (const linkUrl of navHrefs.slice(0, 4)) {
    const checkRes = await safePublicFetch(linkUrl, "HEAD");
    checkedNavLinks.push({ url: linkUrl, status: checkRes.status });
    if (checkRes.status && checkRes.status >= 400) {
      brokenPublicNavLinks.push(`${linkUrl} (HTTP ${checkRes.status})`);
    }
  }

  const observedFacts: WebsiteAuditRecord["observedFacts"] = {
    hasViewportMeta,
    title,
    titleLength: title.length,
    metaDescription,
    metaDescriptionLength: metaDescription.length,
    hasH1: Boolean(h1Text),
    h1Text,
    navLinkCount: anchorMatches.length,
    hasContactLink,
    hasQuoteOrBookingCue,
    hasVisiblePhone,
    hasVisibleEmail,
    hasVisibleChatWidget,
    hasReviewsMention,
    hasJsonLd,
    imagesTotal: imgTags.length,
    imagesMissingAlt,
    checkedNavLinks,
    brokenPublicNavLinks,
    usesHttps,
  };

  const whatTheyDoWell: string[] = [];
  if (usesHttps) whatTheyDoWell.push("Website serves over HTTPS cleanly.");
  if (hasViewportMeta) whatTheyDoWell.push("Includes a mobile viewport meta tag.");
  if (title && h1Text) whatTheyDoWell.push("Clear page title and main H1 heading detected on homepage.");
  if (hasQuoteOrBookingCue) whatTheyDoWell.push("Visible quote, booking, or contact form cue present.");
  if (hasReviewsMention) whatTheyDoWell.push("Customer reviews or testimonials are referenced publicly.");
  if (hasJsonLd) whatTheyDoWell.push("Structured JSON-LD markup detected on the homepage.");
  if (fetched.responseTimeMs < 1200) {
    whatTheyDoWell.push(`Initial HTML responded quickly (${fetched.responseTimeMs} ms).`);
  }

  const opportunities: AuditOpportunity[] = [];
  if (!usesHttps) {
    opportunities.push({
      title: "HTTPS not enforced on public homepage",
      observed: `Loaded over ${finalUrl}`,
      impact: "Modern mobile browsers display security warnings on non-HTTPS sites.",
      confidence: "high",
      evidenceUrl: finalUrl,
    });
  }
  if (!hasViewportMeta) {
    opportunities.push({
      title: "Mobile viewport tag missing",
      observed: "No <meta name=\"viewport\"> found in homepage HTML.",
      impact: "Pages can appear zoomed out or difficult to tap on smartphones.",
      confidence: "high",
      evidenceUrl: finalUrl,
    });
  }
  if (fetched.responseTimeMs >= 2000) {
    opportunities.push({
      title: "Slow initial HTML response",
      observed: `Public homepage took ${fetched.responseTimeMs} ms to respond.`,
      impact: "Slow mobile loads increase early drop-offs from local searchers.",
      confidence: "medium",
      evidenceUrl: finalUrl,
    });
  }
  if (!hasQuoteOrBookingCue) {
    opportunities.push({
      title: "Limited visible online quote or booking path",
      observed: "No clear quote, estimate, or online booking action detected on homepage HTML.",
      impact: "Visitors browsing after hours may prefer sending a short online enquiry rather than calling.",
      confidence: "medium",
      evidenceUrl: finalUrl,
    });
  }
  if (!hasVisibleChatWidget) {
    opportunities.push({
      title: "No visible website chat assistant detected",
      observed: "No standard public website chat widget script was observed on the homepage.",
      impact:
        "Observed absence only — does not prove the business lacks internal automation or answering staff.",
      confidence: "low",
      evidenceUrl: finalUrl,
    });
  }
  if (!metaDescription) {
    opportunities.push({
      title: "Homepage meta description missing",
      observed: "No <meta name=\"description\"> tag detected on homepage.",
      impact: "Search engines generate automatic snippets instead of an owner-controlled summary.",
      confidence: "high",
      evidenceUrl: finalUrl,
    });
  }
  if (brokenPublicNavLinks.length > 0) {
    opportunities.push({
      title: "Broken public navigation link detected",
      observed: brokenPublicNavLinks.join(", "),
      impact: "Broken links interrupt visitor navigation and waste crawl efficiency.",
      confidence: "high",
      evidenceUrl: finalUrl,
    });
  }
  if (imagesMissingAlt > 0) {
    opportunities.push({
      title: "Homepage images missing alt attributes",
      observed: `${imagesMissingAlt} of ${imgTags.length} <img> tags lacked an alt attribute.`,
      impact: "Descriptive alt text improves accessibility and local image context.",
      confidence: "high",
      evidenceUrl: finalUrl,
    });
  }

  const recommendations = buildServiceRecommendations({
    industry: input.industry || "Other",
    hasWebsite: true,
    audit: { observedFacts },
  });

  const audit: WebsiteAuditRecord = {
    id: crypto.randomUUID(),
    recordId: input.recordId || null,
    websiteUrl: initialCheck.url.toString(),
    finalUrl,
    httpStatus: fetched.status,
    responseTimeMs: fetched.responseTimeMs,
    observedFacts,
    whatTheyDoWell,
    opportunities,
    recommendations,
    confidenceLevel: html.length > 500 ? "high" : "low",
    caveat:
      "Non-invasive public HTML observation only. Client-rendered widgets or off-site booking tools may exist outside the initial homepage HTML, and absence of a visible tool never proves a business is losing customers or revenue.",
    createdAt: new Date().toISOString(),
  };

  return { ok: true, audit };
}
