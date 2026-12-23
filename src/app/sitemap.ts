import { MetadataRoute } from "next";
import { servicesData } from "@/data/services";
import { INDUSTRIES_DATA } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { PUBLISHED_GUIDES } from "@/data/guides";
import { SITE_URL } from "@/lib/seo";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

/**
 * Verified substantive content modification dates (YYYY-MM-DD, derived from real git
 * commit history and substantive content/structured-data updates — never auto-stamped
 * with deployment time). Update a route's date ONLY when its meaningful content,
 * internal links, or structured data actually change.
 */
const VERIFIED_STATIC_LASTMOD: Record<string, string> = {
  "/": "2026-12-23",
  "/ai-front-desk": "2026-12-23",
  "/services": "2026-12-22",
  "/services/limo-website-development": "2026-12-23",
  "/contact": "2026-12-23",
  "/portfolio": "2026-12-23",
  "/guides": "2026-12-23",
  "/missed-call-checklist": "2026-12-22",
  "/video-editing": "2026-12-23",
  "/about": "2026-12-22",
  "/process": "2026-12-22",
  "/privacy": "2026-12-22",
  "/terms": "2026-12-22",
};

const VERIFIED_SERVICE_LASTMOD: Record<string, string> = {
  "website-development": "2026-12-23",
  "wordpress-development": "2026-12-22",
  "ai-chatbots": "2026-12-23",
  "ai-agents": "2026-12-23",
  "ai-automation": "2026-12-22",
  "seo-performance": "2026-12-22",
  "ecommerce-solutions": "2026-12-22",
  "custom-software-development": "2026-12-22",
  "digital-solutions": "2026-12-22",
};

const VERIFIED_INDUSTRY_LASTMOD: Record<string, string> = {
  hvac: "2026-12-23",
  plumbing: "2026-12-23",
  roofing: "2026-12-23",
  electrical: "2026-12-23",
  "dental-clinics": "2026-12-23",
  landscaping: "2026-12-23",
  restaurants: "2026-12-23",
  trucking: "2026-12-23",
};

const VERIFIED_CASE_STUDY_LASTMOD: Record<string, string> = {
  "elite-class-limo": "2026-12-23",
  "royal-twelve-limo": "2026-12-23",
  "stn-trucking-ltd": "2026-12-23",
  "tabreed-riyadh": "2026-12-23",
};

function toUtcDate(isoDay: string): Date {
  return new Date(`${isoDay}T00:00:00Z`);
}

/**
 * Authoritative XML sitemap (canonical public URLs only).
 * - Returns empty in preview environments so preview URLs are never advertised.
 * - Excludes duplicate /services/video-editing alias (308 redirected to /video-editing),
 *   private/noindex routes (/admin/chatbot, /login, /thank-you), and /api/*.
 * - Uses verified substantive modification dates rather than deployment timestamps.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (IS_PREVIEW_ENV) {
    return [];
  }

  const staticPaths = Object.keys(VERIFIED_STATIC_LASTMOD);
  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: p === "/" ? SITE_URL : `${SITE_URL}${p}`,
    lastModified: toUtcDate(VERIFIED_STATIC_LASTMOD[p]),
  }));

  const serviceRoutes: MetadataRoute.Sitemap = servicesData
    .filter((service) => service.slug !== "video-editing")
    .map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: toUtcDate(VERIFIED_SERVICE_LASTMOD[service.slug] || "2026-12-22"),
    }));

  const industryRoutes: MetadataRoute.Sitemap = INDUSTRIES_DATA.map((ind) => ({
    url: `${SITE_URL}/industries/${ind.slug}`,
    lastModified: toUtcDate(VERIFIED_INDUSTRY_LASTMOD[ind.slug] || "2026-12-22"),
  }));

  const caseStudyRoutes: MetadataRoute.Sitemap = portfolioProjects
    .filter((p) => p.isRealClient)
    .map((proj) => ({
      url: `${SITE_URL}/portfolio/${proj.slug}`,
      lastModified: toUtcDate(VERIFIED_CASE_STUDY_LASTMOD[proj.slug] || "2026-12-22"),
    }));

  const guideRoutes: MetadataRoute.Sitemap = PUBLISHED_GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: toUtcDate(g.updatedDate),
  }));

  // Deduplicate defensively by URL
  const seen = new Set<string>();
  return [
    ...staticRoutes,
    ...serviceRoutes,
    ...industryRoutes,
    ...caseStudyRoutes,
    ...guideRoutes,
  ].filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
