import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

/**
 * Robots rules following Google Search Central block-indexing guidance:
 * - In preview: allow crawling so crawlers immediately read X-Robots-Tag and meta noindex
 *   (preview environments should additionally be protected behind deployment authentication).
 * - In production: do NOT block /login or /thank-you in robots.txt so crawlers can read
 *   their noindex directives; disallow only non-HTML /api/ and authenticated /admin/.
 */
export default function robots(): MetadataRoute.Robots {
  if (IS_PREVIEW_ENV) {
    return {
      rules: [
        {
          userAgent: "*",
          allow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "GPTBot",
          "ClaudeBot",
          "PerplexityBot",
        ],
        allow: "/",
        disallow: ["/api/", "/admin/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
