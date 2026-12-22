import { MetadataRoute } from "next";
import { servicesData } from "@/data/services";
import { INDUSTRIES_DATA } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { PUBLISHED_GUIDES } from "@/data/guides";
import { SITE_URL } from "@/lib/seo";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

/**
 * Authoritative XML sitemap (35 canonical public URLs in production).
 * - Returns empty in preview environments so preview URLs are never advertised.
 * - Excludes duplicate /services/video-editing alias (redirected to /video-editing),
 *   private routes (/admin/chatbot, /login, /thank-you), and /api/*.
 * - Omits fabricated blanket lastModified timestamps; emits lastModified only where
 *   a genuine verified publication/update date exists (published guides).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (IS_PREVIEW_ENV) {
    return [];
  }

  const staticPaths = [
    "/",
    "/ai-front-desk",
    "/services",
    "/services/limo-website-development",
    "/contact",
    "/portfolio",
    "/guides",
    "/missed-call-checklist",
    "/video-editing",
    "/about",
    "/process",
    "/privacy",
    "/terms",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: p === "/" ? SITE_URL : `${SITE_URL}${p}`,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = servicesData
    .filter((service) => service.slug !== "video-editing")
    .map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
    }));

  const industryRoutes: MetadataRoute.Sitemap = INDUSTRIES_DATA.map((ind) => ({
    url: `${SITE_URL}/industries/${ind.slug}`,
  }));

  const caseStudyRoutes: MetadataRoute.Sitemap = portfolioProjects
    .filter((p) => p.isRealClient)
    .map((proj) => ({
      url: `${SITE_URL}/portfolio/${proj.slug}`,
    }));

  const guideRoutes: MetadataRoute.Sitemap = PUBLISHED_GUIDES.map((g) => ({
    url: `${SITE_URL}/guides/${g.slug}`,
    lastModified: new Date(`${g.updatedDate}T00:00:00Z`),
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
