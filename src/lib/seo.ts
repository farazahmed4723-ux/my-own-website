import type { Metadata } from "next";
import { servicesData, ServiceItem } from "@/data/services";
import { portfolioProjects, PortfolioProject } from "@/data/portfolio";
import { GuideArticle } from "@/data/guides";
import { BUSINESS, CANONICAL_ORIGIN, IS_PREVIEW_ENV } from "@/lib/site-config";

/**
 * Authoritative canonical production origin (separated from preview/app origins).
 */
export const SITE_URL = CANONICAL_ORIGIN;
export const SITE_NAME = BUSINESS.brand;
export const FOUNDER_NAME = BUSINESS.founder;

export const DEFAULT_OG_IMAGE = {
  url: `${SITE_URL}/images/og-aibyfaraz-1200x630.png`,
  width: 1200,
  height: 630,
  alt: "AI by Faraz — AI Front Desk, Websites, AI Agents & Video Editing in Toronto",
};

interface OgImageOption {
  url: string;
  width: number;
  height: number;
  alt: string;
}

interface PageSeoOptions {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
  ogType?: "website" | "article";
  ogImage?: OgImageOption;
  publishedTime?: string;
  modifiedTime?: string;
}

export function normalizeCanonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  const clean = path.split("?")[0].split("#")[0].replace(/\/+$/, "");
  return clean.startsWith("/") ? clean : `/${clean}`;
}

export function buildCanonicalUrl(path: string): string {
  const normalized = normalizeCanonicalPath(path);
  return normalized === "/" ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
  ogType = "website",
  ogImage,
  publishedTime,
  modifiedTime,
}: PageSeoOptions): Metadata {
  const canonicalUrl = buildCanonicalUrl(path);
  const cleanBaseTitle = title.replace(/\s*\|\s*AI by Faraz\s*$/i, "").trim();
  const fullTitle = `${cleanBaseTitle} | ${SITE_NAME}`;
  const shouldNoIndex = noIndex || IS_PREVIEW_ENV;
  const image = ogImage
    ? {
        ...ogImage,
        url: ogImage.url.startsWith("http")
          ? ogImage.url
          : `${SITE_URL}${ogImage.url.startsWith("/") ? "" : "/"}${ogImage.url}`,
      }
    : DEFAULT_OG_IMAGE;

  return {
    title: {
      absolute: fullTitle,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: shouldNoIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type: ogType,
      locale: "en_CA",
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      ...(ogType === "article" && publishedTime ? { publishedTime } : {}),
      ...(ogType === "article" && modifiedTime ? { modifiedTime } : {}),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

function getVerifiedSameAs(): string[] {
  const profiles: string[] = [
    BUSINESS.linkedin,
    BUSINESS.instagram,
    BUSINESS.youtube,
    BUSINESS.tiktok,
  ];
  if (BUSINESS.verifiedGoogleProfileUrl) {
    profiles.push(BUSINESS.verifiedGoogleProfileUrl);
  }
  return profiles;
}

/**
 * Global JSON-LD Knowledge Graph.
 * - Consistent @id references across Person, ProfessionalService, and WebSite.
 * - NO phone numbers or telephone contactPoint (honours private qualified contact gate).
 * - NO search-query URL in sameAs.
 * - NO invented office address, AggregateRating, Review, or pricing claims.
 */
export function buildGlobalGraphJsonLd() {
  const sameAs = getVerifiedSameAs();
  const catalogItems = [
    {
      name: "AI Front Desk",
      description:
        "Missed-call SMS text-back, 24/7 AI website chat, and post-job Google review request workflows for GTA businesses.",
      url: `${SITE_URL}/ai-front-desk`,
    },
    {
      name: "Limo Website Development",
      description:
        "Custom chauffeur and limousine booking-request websites with fleet pages and mobile-first quote flows.",
      url: `${SITE_URL}/services/limo-website-development`,
    },
    ...servicesData
      .filter((svc) => svc.slug !== "video-editing")
      .map((svc) => ({
        name: svc.title,
        description: svc.shortDescription,
        url: `${SITE_URL}/services/${svc.slug}`,
      })),
    {
      name: "Short-Form Video Editing",
      description:
        "Instagram Reels, TikTok, and YouTube Shorts video editing with timed English/Roman Urdu captions, motion graphics, and clean voice audio.",
      url: `${SITE_URL}/video-editing`,
    },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#faraz`,
        name: FOUNDER_NAME,
        jobTitle: "Founder, Web Developer, AI Systems Builder & Video Editor",
        homeLocation: {
          "@type": "City",
          name: "Toronto",
        },
        url: `${SITE_URL}/about`,
        image: `${SITE_URL}/images/faraz-navy-suit-hero.webp`,
        email: BUSINESS.email,
        sameAs,
        knowsAbout: [
          "Business Website Development",
          "AI Agents & Workflow Automation",
          "AI Chatbots & Website Assistants",
          "AI Front Desk & Missed-Call Text-Back",
          "Short-Form Video Editing",
          "Next.js & React",
          "WordPress & WooCommerce",
          "Shopify",
          "Local SEO",
        ],
        worksFor: {
          "@id": `${SITE_URL}/#business`,
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#business`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/images/icon-512.png`,
          width: 512,
          height: 512,
        },
        image: `${SITE_URL}/images/og-aibyfaraz-1200x630.png`,
        founder: {
          "@id": `${SITE_URL}/#faraz`,
        },
        description:
          "AI by Faraz builds AI front desks, business websites, AI agents, workflow automation and short-form video edits for Toronto, Greater Toronto Area and Canadian businesses.",
        email: BUSINESS.email,
        areaServed: [
          { "@type": "City", name: "Toronto" },
          { "@type": "City", name: "Etobicoke" },
          { "@type": "City", name: "Mississauga" },
          { "@type": "City", name: "Brampton" },
          { "@type": "City", name: "Vaughan" },
          { "@type": "City", name: "Markham" },
          { "@type": "City", name: "Richmond Hill" },
          { "@type": "City", name: "Oakville" },
          { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
          { "@type": "Country", name: "Canada" },
        ],
        sameAs,
        contactPoint: [
          {
            "@type": "ContactPoint",
            email: BUSINESS.email,
            url: `${SITE_URL}/contact`,
            contactType: "customer service",
            availableLanguage: ["English", "Urdu"],
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "AI Front Desk, Websites, AI Agents & Video Editing Services",
          itemListElement: catalogItems.map((item, idx) => ({
            "@type": "Offer",
            position: idx + 1,
            itemOffered: {
              "@type": "Service",
              name: item.name,
              description: item.description,
              url: item.url,
            },
          })),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "en-CA",
        description:
          "AI Front Desk, business websites, AI agents and short-form video editing built in Toronto by Faraz Ahmed.",
        publisher: {
          "@id": `${SITE_URL}/#business`,
        },
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildCustomFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildServiceDetailJsonLd(service: ServiceItem) {
  const canonicalUrl =
    service.slug === "video-editing"
      ? `${SITE_URL}/video-editing`
      : `${SITE_URL}/services/${service.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${canonicalUrl}#service`,
    name: service.title,
    serviceType: service.badge,
    description: service.fullDescription,
    url: canonicalUrl,
    provider: {
      "@id": `${SITE_URL}/#business`,
    },
    areaServed: [
      { "@type": "City", name: "Toronto" },
      { "@type": "City", name: "Mississauga" },
      { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
      { "@type": "Country", name: "Canada" },
      { "@type": "Place", name: "Worldwide" },
    ],
    termsOfService: `${SITE_URL}/terms`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${service.title} Deliverables`,
      itemListElement: service.features.map((feat, idx) => ({
        "@type": "Offer",
        position: idx + 1,
        itemOffered: {
          "@type": "Service",
          name: feat,
        },
      })),
    },
  };
}

export function buildPortfolioCollectionJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/portfolio#collection`,
    name: "Client Work — AI by Faraz",
    url: `${SITE_URL}/portfolio`,
    description:
      "Real client websites and AI systems built by Faraz Ahmed in Toronto.",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: portfolioProjects
        .filter((p) => p.isRealClient)
        .map((proj, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "CreativeWork",
            "@id": `${SITE_URL}/portfolio/${proj.slug}#work`,
            name: proj.title,
            description: proj.description,
            url: `${SITE_URL}/portfolio/${proj.slug}`,
            sameAs: proj.liveUrl || undefined,
            creator: {
              "@id": `${SITE_URL}/#faraz`,
            },
          },
        })),
    },
  };
}

export function buildCaseStudyJsonLd(project: PortfolioProject) {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${SITE_URL}/portfolio/${project.slug}#work`,
    name: `${project.title} — ${project.category}`,
    description: project.description,
    url: `${SITE_URL}/portfolio/${project.slug}`,
    image: project.image.startsWith("http")
      ? project.image
      : `${SITE_URL}${project.image}`,
    creator: {
      "@id": `${SITE_URL}/#faraz`,
    },
    publisher: {
      "@id": `${SITE_URL}/#business`,
    },
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
  };
}

export function buildArticleJsonLd(guide: GuideArticle) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/guides/${guide.slug}#article`,
    headline: guide.title,
    description: guide.seoDescription,
    url: `${SITE_URL}/guides/${guide.slug}`,
    image: DEFAULT_OG_IMAGE.url,
    datePublished: guide.publishedDate,
    dateModified: guide.updatedDate,
    inLanguage: "en-CA",
    author: guide.authorLabel
      ? { "@id": `${SITE_URL}/#business` }
      : { "@id": `${SITE_URL}/#faraz` },
    publisher: {
      "@id": `${SITE_URL}/#business`,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/guides/${guide.slug}`,
    },
  };
}

export function buildProcessHowToJsonLd(
  steps: { step: string; title: string; desc: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How AI by Faraz builds websites, AI agents and videos",
    description:
      "Four clear steps from free discovery call and written proposal to staging review and launch.",
    step: steps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.title,
      text: s.desc,
      url: `${SITE_URL}/process#step-${s.step}`,
    })),
  };
}
