import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { PUBLISHED_GUIDES } from "@/data/guides";
import LeadMagnetBox from "@/components/LeadMagnetBox";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Owner Guides — Websites & AI Front Desk",
  description:
    "Plain-English guides for GTA business owners on Toronto website costs, AI receptionists vs answering services, missed-call text-back, and Google reviews.",
  path: "/guides",
});

function formatGuideDate(iso: string): string {
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function GuidesHubPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
  ]);

  return (
    <div className="surface-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header */}
      <section
        data-surface="light"
        className="surface-band py-12 sm:py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-5xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt underline-offset-4 hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">Guides</span>
          </nav>

          <p className="afb-label mb-3">Plain-English owner guides</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-ink leading-tight max-w-[24ch] mb-4">
            Practical guides for GTA trades and small business owners
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] leading-relaxed">
            Straight answers on website budgets, missed-call text-back, AI receptionists, and real Google reviews — written by Faraz Ahmed in Toronto.
          </p>
        </div>
      </section>

      {/* Published Guides */}
      <section data-surface="light" className="py-14 sm:py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <p className="afb-label mb-2">Published guides</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-7">
            Start here
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PUBLISHED_GUIDES.map((guide) => (
              <article
                key={guide.slug}
                className="surface-card p-6 sm:p-7 flex flex-col justify-between gap-5 afb-lift"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-band text-cobalt font-bold uppercase tracking-[0.1em]">
                      {guide.category}
                    </span>
                    <div className="flex items-center gap-3 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
                        <time dateTime={guide.publishedDate}>
                          {formatGuideDate(guide.publishedDate)}
                        </time>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
                        <span>{guide.readTime}</span>
                      </span>
                    </div>
                  </div>

                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-ink leading-snug">
                    <Link
                      href={`/guides/${guide.slug}`}
                      className="hover:text-cobalt transition-colors"
                    >
                      {guide.title}
                    </Link>
                  </h3>

                  <p className="text-sm sm:text-[15px] text-muted leading-relaxed line-clamp-3">
                    {guide.seoDescription}
                  </p>
                </div>

                <div className="pt-2 border-t border-line flex items-center justify-between gap-3">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="btn-primary !min-h-[44px] !px-4 !text-sm"
                  >
                    <span>Read guide</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href={guide.relatedService.href}
                    className="text-xs sm:text-sm font-semibold text-cobalt hover:underline underline-offset-4"
                  >
                    Related service
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Missed-Call Leak Checklist */}
      <section data-surface="light" className="surface-band py-14 sm:py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <LeadMagnetBox sourcePage="/guides" />
        </div>
      </section>
    </div>
  );
}
