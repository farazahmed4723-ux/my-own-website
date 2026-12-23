import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { INDUSTRIES_DATA, getIndustryBySlug } from "@/data/industries";
import { getTradeById } from "@/data/trades";
import ExampleConversation from "@/components/ExampleConversation";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
  SITE_URL,
} from "@/lib/seo";

interface IndustryPageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return INDUSTRIES_DATA.map((ind) => ({ slug: ind.slug }));
}

export async function generateMetadata({
  params,
}: IndustryPageProps): Promise<Metadata> {
  const industry = getIndustryBySlug(params.slug);
  if (!industry) return { title: "Industry Not Found" };

  return buildPageMetadata({
    title: industry.seoTitle,
    description: industry.seoDescription,
    path: `/industries/${industry.slug}`,
  });
}

export default function IndustryDetailPage({ params }: IndustryPageProps) {
  const industry = getIndustryBySlug(params.slug);
  if (!industry) notFound();

  const tradeProfile = getTradeById(industry.tradeId);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Front Desk", path: "/ai-front-desk" },
    { name: industry.name, path: `/industries/${industry.slug}` },
  ]);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/industries/${industry.slug}#service`,
    name: industry.h1,
    serviceType: industry.h1,
    description: industry.seoDescription,
    url: `${SITE_URL}/industries/${industry.slug}`,
    provider: { "@id": `${SITE_URL}/#business` },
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
  };

  const faqJsonLd = buildCustomFaqJsonLd(industry.faqs);
  const bookHref = `/contact?trade=${encodeURIComponent(industry.tradeId)}&need=${encodeURIComponent(
    industry.slug === "restaurants" ? "Both" : "AI Front Desk"
  )}`;

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Hero (H1 + answer-first opening paragraph) */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex flex-wrap items-center gap-2"
          >
            <Link href="/" className="hover:text-teal">Home</Link>
            <span>/</span>
            <Link href="/ai-front-desk" className="hover:text-teal">AI Front Desk</Link>
            <span>/</span>
            <span className="text-navy">{industry.name}</span>
          </nav>

          <p className="eyebrow mb-3">{industry.eyebrow}</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight max-w-[24ch] mb-4">
            {industry.h1}
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[66ch] leading-relaxed mb-7">
            {industry.openingAnswer}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href={bookHref} className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="service"
              tradeOverride={industry.tradeId}
              needOverride={industry.slug === "restaurants" ? "a restaurant website" : "an AI Front Desk"}
              label="Chat on WhatsApp"
            />
          </div>
        </div>
      </section>

      {/* The Problem in the Owner's Words */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow mb-2">The day-to-day problem</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-8">
            {industry.problemHeading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {industry.problems.map((prob, idx) => (
              <div key={idx} className="editorial-card p-6 space-y-2">
                <h3 className="font-heading text-lg font-bold text-navy">
                  {prob.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{prob.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Labelled Example Conversation */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-4xl mx-auto">
          <p className="eyebrow mb-2">How it looks in practice</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            Missed call to booked request for {industry.name.toLowerCase()}
          </h2>
          <ExampleConversation trade={tradeProfile} />
        </div>
      </section>

      {/* What's Included */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <p className="eyebrow mb-2">What&apos;s included</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            {industry.includedHeading}
          </h2>
          <div className="space-y-3">
            {industry.included.map((item, idx) => (
              <div key={idx} className="editorial-card p-5 flex items-start gap-3">
                <Check className="w-5 h-5 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-sm sm:text-base text-navy leading-relaxed">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works + Honest Proof */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto space-y-10">
          <div>
            <p className="eyebrow mb-2">How it works</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
              Simple rollout without changing your phone number
            </h2>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {industry.steps.map((step, idx) => (
                <li key={idx} className="editorial-card p-6">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-btn bg-teal-soft text-teal font-heading font-bold text-sm mb-3">
                    {idx + 1}
                  </span>
                  <h3 className="font-heading text-base font-bold text-navy mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white border border-line rounded-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-navy max-w-[60ch]">
              {industry.proofNote}
            </p>
            {industry.proofLink && (
              <Link href={industry.proofLink.href} className="btn-secondary text-sm shrink-0">
                <span>{industry.proofLink.label}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Trade-Specific FAQ */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-4xl mx-auto">
          <p className="eyebrow mb-2">Common questions</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {industry.faqs.map((faq, idx) => (
              <details key={idx} className="group bg-white border border-line rounded-card p-5 sm:p-6">
                <summary className="font-heading text-base font-bold text-navy cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-teal font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">
                    +
                  </span>
                </summary>
                <p className="text-sm sm:text-base text-muted leading-relaxed mt-3 max-w-[64ch]">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA + Required Internal Links (/ai-front-desk + related service + guide) */}
      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-[54ch]">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Ready to stop missing calls for your {industry.name.toLowerCase()}?
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Free discovery call. Clear written quote and timeline. No obligation.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm">
              <Link href={`/ai-front-desk?trade=${encodeURIComponent(industry.tradeId)}`} className="text-white/85 underline underline-offset-4 hover:text-gold">
                AI Front Desk
              </Link>
              <Link href="/services/website-development" className="text-white/85 underline underline-offset-4 hover:text-gold">
                Website development
              </Link>
              <Link href="/services/ai-automation" className="text-white/85 underline underline-offset-4 hover:text-gold">
                AI automation
              </Link>
              {industry.proofLink && (
                <Link href={industry.proofLink.href} className="text-white/85 underline underline-offset-4 hover:text-gold">
                  {industry.proofLink.label}
                </Link>
              )}
              <Link href={industry.relatedGuide.href} className="text-white/85 underline underline-offset-4 hover:text-gold">
                Guide: {industry.relatedGuide.label}
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href={bookHref} className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              tradeOverride={industry.tradeId}
              needOverride={industry.slug === "restaurants" ? "a restaurant website" : "an AI Front Desk"}
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
