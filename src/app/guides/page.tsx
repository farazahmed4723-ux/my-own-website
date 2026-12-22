import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PUBLISHED_GUIDES, UPCOMING_GUIDE_TOPICS } from "@/data/guides";
import LeadMagnetBox from "@/components/LeadMagnetBox";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Owner Guides — Websites & AI Front Desk",
  description:
    "Plain-English guides for GTA business owners on Toronto website costs, AI receptionists vs answering services, missed-call text-back, and Google reviews.",
  path: "/guides",
});

export default function GuidesHubPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
  ]);

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Header */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-teal">Home</Link>
            <span>/</span>
            <span className="text-navy">Guides</span>
          </nav>

          <p className="eyebrow mb-3">Plain-English owner guides</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight max-w-[24ch] mb-4">
            Practical guides for GTA trades and small business owners
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch]">
            Straight answers on website budgets, missed-call text-back, AI receptionists, and real Google reviews — written by Faraz Ahmed in Toronto.
          </p>
        </div>
      </section>

      {/* Published Guides */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow mb-2">Published guides</p>
          <h2 className="font-heading text-2xl font-bold text-navy mb-6">
            Start here
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PUBLISHED_GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}`}
                className="editorial-card p-6 flex flex-col justify-between gap-4 group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span className="font-semibold uppercase tracking-[0.12em] text-teal">
                      {guide.category}
                    </span>
                    <span>{guide.readTime}</span>
                  </div>
                  <h3 className="font-heading text-xl font-bold text-navy group-hover:text-teal transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed line-clamp-3">
                    {guide.answerFirst}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal">
                  <span>Read guide</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Lead Magnet */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <LeadMagnetBox sourcePage="/guides" />
        </div>
      </section>

      {/* Weekly Publishing Queue (Guides 3-10) */}
      <section className="py-16 px-4 sm:px-6 bg-band">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow mb-2">Weekly publishing queue</p>
          <h2 className="font-heading text-2xl font-bold text-navy mb-2">
            Upcoming owner guides
          </h2>
          <p className="text-sm sm:text-base text-muted max-w-[62ch] mb-6">
            One new practical guide is scheduled each week. No filler articles — each guide is published only once written properly.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {UPCOMING_GUIDE_TOPICS.map((topic, idx) => (
              <div key={idx} className="bg-white border border-line rounded-card p-4 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-navy">{topic}</span>
                <span className="text-xs font-medium text-muted shrink-0">Week {idx + 3}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
