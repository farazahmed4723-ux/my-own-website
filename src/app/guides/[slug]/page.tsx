import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, ExternalLink } from "lucide-react";
import { PUBLISHED_GUIDES, getGuideBySlug } from "@/data/guides";
import GuideScrollTracker from "@/components/GuideScrollTracker";
import LeadMagnetBox from "@/components/LeadMagnetBox";
import WhatsAppButton from "@/components/WhatsAppButton";
import { BUSINESS } from "@/lib/site-config";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
} from "@/lib/seo";

interface GuidePageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return PUBLISHED_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const guide = getGuideBySlug(params.slug);
  if (!guide) return { title: "Guide Not Found" };

  return buildPageMetadata({
    title: guide.seoTitle,
    description: guide.seoDescription,
    path: `/guides/${guide.slug}`,
    ogType: "article",
    publishedTime: guide.publishedDate,
    modifiedTime: guide.updatedDate,
  });
}

export default function GuideDetailPage({ params }: GuidePageProps) {
  const guide = getGuideBySlug(params.slug);
  if (!guide) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: guide.title, path: `/guides/${guide.slug}` },
  ]);

  const articleJsonLd = buildArticleJsonLd(guide);
  const faqJsonLd =
    guide.faqs && guide.faqs.length > 0 ? buildCustomFaqJsonLd(guide.faqs) : null;

  return (
    <div className="bg-white">
      <GuideScrollTracker slug={guide.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Article Header + Answer-First Opening + Author E-E-A-T Block */}
      <article>
        <header className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted mb-5">
              <Link href="/guides" className="inline-flex items-center gap-1.5 text-teal font-semibold hover:underline">
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>All guides</span>
              </Link>
              <span>{guide.category} · {guide.readTime}</span>
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy leading-tight mb-5">
              {guide.title}
            </h1>

            {/* Answer-first opening paragraph */}
            <p className="text-base sm:text-lg text-navy leading-relaxed bg-white border border-line rounded-card p-5 sm:p-6 mb-6">
              {guide.answerFirst}
            </p>

            {/* Author E-E-A-T Block */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="relative w-11 h-11 rounded-full overflow-hidden border border-line bg-white shrink-0">
                  <Image
                    src="/images/faraz-about-standing.webp"
                    alt="Faraz Ahmed, founder of AI by Faraz, Toronto"
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-navy leading-tight">
                    {guide.authorLabel || BUSINESS.founder}
                  </p>
                  <p className="text-xs text-muted">
                    {guide.authorLabel
                      ? `AI by Faraz, Toronto · Updated ${guide.updatedDate}`
                      : `Founder, AI by Faraz, Toronto · Updated ${guide.updatedDate}`}
                  </p>
                </div>
              </div>

              <a
                href={BUSINESS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </header>

        {/* Body Sections */}
        <div className="py-12 sm:py-16 px-4 sm:px-6 border-b border-line">
          <div className="max-w-3xl mx-auto space-y-12">
            {guide.sections.map((sec, idx) => (
              <section key={idx} className="space-y-4">
                <h2 className="font-heading text-2xl font-bold text-navy leading-snug">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-base text-navy/90 leading-relaxed max-w-[68ch]">
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="space-y-2 pt-1">
                    {sec.bullets.map((b, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5 text-base text-navy">
                        <Check className="w-4 h-4 text-teal shrink-0 mt-1" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="overflow-x-auto bg-white border border-line rounded-card mt-4">
                    <table className="w-full text-left border-collapse text-sm">
                      <caption className="sr-only">{sec.table.caption}</caption>
                      <thead>
                        <tr className="border-b border-line bg-band">
                          {sec.table.headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-3.5 font-heading font-bold text-navy">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`p-3.5 align-top ${
                                  cIdx === 0 ? "font-semibold text-navy" : "text-muted"
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* Actionable Checklist */}
            <section className="bg-band border border-line rounded-card p-6 sm:p-8 space-y-4">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
                {guide.checklistHeading}
              </h2>
              <ul className="space-y-2.5">
                {guide.checklistItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-navy">
                    <Check className="w-4 h-4 text-teal shrink-0 mt-1" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Guide FAQs (when present) */}
            {guide.faqs && guide.faqs.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-heading text-2xl font-bold text-navy">
                  Frequently asked questions
                </h2>
                <div className="space-y-3">
                  {guide.faqs.map((faq, idx) => (
                    <details
                      key={idx}
                      className="group bg-white border border-line rounded-card p-5"
                    >
                      <summary className="font-heading text-base font-bold text-navy cursor-pointer list-none flex items-center justify-between gap-4">
                        <span>{faq.question}</span>
                        <span className="text-teal font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">
                          +
                        </span>
                      </summary>
                      <p className="text-sm sm:text-base text-muted leading-relaxed mt-3">
                        {faq.answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* References (when present) */}
            {guide.references && guide.references.length > 0 && (
              <section className="border-t border-line pt-6 space-y-2">
                <h2 className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
                  Official references
                </h2>
                <ul className="space-y-1.5 text-sm">
                  {guide.references.map((ref, idx) => (
                    <li key={idx}>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-teal font-medium hover:underline"
                      >
                        <span>{ref.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Related Service, Industry & Case Study Links */}
            <section className="bg-navy text-white rounded-card p-6 sm:p-8 space-y-4">
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
                Want a clear written plan for your business?
              </h2>
              <p className="text-sm sm:text-base text-white/80 max-w-[56ch]">
                Book a free 15-minute discovery call directly with Faraz Ahmed in Toronto. No public price lists, no pressure, and no hidden fees.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/contact" className="btn-primary text-sm">
                  <span>Book a free call</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <WhatsAppButton location="cta" variant="on-dark" />
              </div>
              <div className="flex flex-wrap gap-4 pt-3 border-t border-white/15 text-sm">
                <Link href={guide.relatedService.href} className="text-white/85 underline underline-offset-4 hover:text-gold">
                  {guide.relatedService.label}
                </Link>
                <Link href={guide.relatedIndustry.href} className="text-white/85 underline underline-offset-4 hover:text-gold">
                  {guide.relatedIndustry.label}
                </Link>
                <Link href={guide.relatedCaseStudy.href} className="text-white/85 underline underline-offset-4 hover:text-gold">
                  {guide.relatedCaseStudy.label}
                </Link>
              </div>
            </section>

            {/* Lead Magnet Offer */}
            <LeadMagnetBox sourcePage={`/guides/${guide.slug}`} />
          </div>
        </div>
      </article>
    </div>
  );
}
