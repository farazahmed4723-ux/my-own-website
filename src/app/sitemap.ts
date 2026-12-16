import { MetadataRoute } from "next";
import { servicesData } from "@/data/services";
import { SITE_URL } from "@/lib/seo";

const DEC_16_2026_UPDATE = new Date("2026-12-16T00:00:00Z");
const DEC_2026_UPDATE = new Date("2026-12-06T00:00:00Z");
const NOV_2026_UPDATE = new Date("2026-11-28T00:00:00Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: DEC_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/services`,
      lastModified: DEC_16_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/services/limo-website-development`,
      lastModified: DEC_16_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: DEC_2026_UPDATE,
      changeFrequency: "monthly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/portfolio`,
      lastModified: DEC_16_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/video-editing`,
      lastModified: DEC_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: NOV_2026_UPDATE,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/process`,
      lastModified: NOV_2026_UPDATE,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: DEC_2026_UPDATE,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: DEC_2026_UPDATE,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  // /services/video-editing canonicalizes to /video-editing, so it is omitted here
  const serviceRoutes: MetadataRoute.Sitemap = servicesData
    .filter((service) => service.slug !== "video-editing")
    .map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified:
        service.slug === "website-development" ? DEC_16_2026_UPDATE : DEC_2026_UPDATE,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

  return [...staticRoutes, ...serviceRoutes];
}
