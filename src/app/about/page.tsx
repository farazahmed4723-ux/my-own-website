import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import ReviewExcerptsBlock from "@/components/ReviewExcerptsBlock";
import WhatsAppButton from "@/components/WhatsAppButton";
import { BUSINESS } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "About Faraz Ahmed — Toronto Web & AI Developer",
  description:
    "Meet Faraz Ahmed, founder of AI by Faraz in Toronto — 2+ years building business websites, AI agents, and short-form video edits directly for GTA and global clients.",
  path: "/about",
});

const TOOLS = [
  "Next.js",
  "React",
  "TypeScript",
  "WordPress",
  "WooCommerce",
  "Shopify",
  "n8n",
  "Make",
  "Zapier",
  "OpenAI",
  "Gemini",
  "Supabase / PostgreSQL",
];

export default function AboutPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  const profilePageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/about`,
    mainEntity: {
      "@id": `${SITE_URL}/#faraz`,
    },
  };

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd) }}
      />

      {/* Intro with existing About standing photo */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted flex items-center gap-2">
              <Link href="/" className="hover:text-teal">Home</Link>
              <span>/</span>
              <span className="text-navy">About</span>
            </nav>

            <p className="eyebrow">Founder · Toronto, Ontario</p>
            <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight max-w-[22ch]">
              Hi, I&apos;m Faraz Ahmed — I build it and you talk directly to me
            </h1>
            <p className="text-base sm:text-lg text-muted leading-relaxed max-w-[62ch]">
              I run AI by Faraz out of Toronto, serving Mississauga, the Greater Toronto Area, and clients worldwide. Over the past 2+ years, I have built websites and practical AI systems for real service businesses — including Elite Class Limo, Royal Twelve Limo, STN Trucking Ltd., and Tabreed.
            </p>
            <p className="text-base text-muted leading-relaxed max-w-[62ch]">
              When you hire an agency, you meet a salesperson and get handed off to someone else. With me, the person on your discovery call scopes your site, sets up your missed-call text-back and AI chat, tests everything on real phones, and supports you after launch.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link href="/contact" className="btn-primary">
                <span>Book a free call</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={BUSINESS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="max-w-md mx-auto lg:ml-auto rounded-card overflow-hidden p-4 flex items-center justify-center"
              style={{ backgroundColor: "var(--afb-panel)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/faraz-hero-portrait.webp?v=2"
                alt="Faraz Ahmed seated at his desk with laptop, founder of AI by Faraz in Toronto"
                width={500}
                height={393}
                className="w-full h-auto object-contain block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* How I work & Quiet Tools Row */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="editorial-card p-6 space-y-3">
              <h2 className="font-heading text-xl font-bold text-navy">
                What I focus on first
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                My main focus is helping GTA home-service contractors and limousine operators stop losing calls — combining missed-call text-back, honest 24/7 website chat, and automatic Google review requests in one managed{" "}
                <Link href="/ai-front-desk" className="text-teal font-semibold underline underline-offset-2">
                  AI Front Desk
                </Link>
                .
              </p>
            </div>

            <div className="editorial-card p-6 space-y-3">
              <h2 className="font-heading text-xl font-bold text-navy">
                Websites and AI for every trade
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Alongside the AI Front Desk, I build fast websites, WordPress and Shopify stores, custom quote tools, and workflow automations for businesses of every kind. Every project is quoted clearly in writing with no hidden fees.
              </p>
            </div>
          </div>

          {/* Quiet tools row */}
          <div className="pt-4 border-t border-line">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted mb-2">
              Tools I use behind the scenes
            </p>
            <p className="text-sm text-navy/85 leading-relaxed">
              {TOOLS.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <ReviewExcerptsBlock variant="on-light" heading="Reviews on Google" />
        </div>
      </section>

      {/* Care Plan, Referral & White-Label Partner Sections */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Care Plan */}
          <div className="editorial-card p-6 sm:p-8 space-y-3">
            <p className="eyebrow">Care plan</p>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
              Ongoing website updates, backups, and monthly lead reporting
            </h2>
            <p className="text-sm sm:text-base text-muted max-w-[64ch] leading-relaxed">
              Available on its own or bundled with the AI Front Desk: updates, backups, small page edits, a plain monthly report covering traffic and leads, and Google Business Profile post help. Quoted in writing, like everything else.
            </p>
            {/* [PLACEHOLDER: CARE PLAN SCOPE CONFIRMATION] Confirm exact monthly change allowance with Faraz */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-sm text-navy">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                <span>Updates, backups, and small text/photo changes</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                <span>Monthly traffic &amp; leads report + Google profile posts</span>
              </li>
            </ul>
          </div>

          {/* Referral Offer (Placeholder marked for confirmation — NEVER tied to reviews) */}
          <div className="editorial-card p-6 sm:p-8 space-y-3">
            <p className="eyebrow">Referrals</p>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
              Know a business owner losing calls?
            </h2>
            <p className="text-sm sm:text-base text-muted max-w-[64ch] leading-relaxed">
              Send them my way — if they become a client, you both get a benefit. Exact referral benefit and conditions are confirmed directly in writing (and are never tied to leaving a Google review).
            </p>
            {/* [PLACEHOLDER: REFERRAL REWARD & CONDITIONS] Faraz to confirm exact referral benefit before launch */}
            <div>
              <Link href="/contact" className="text-sm font-semibold text-teal hover:underline">
                Introduce a business owner →
              </Link>
            </div>
          </div>

          {/* Small White-Label Partner Section (About page only, does not dilute main offer) */}
          <div className="bg-band border border-line rounded-card p-6 space-y-2">
            <h2 className="font-heading text-lg font-bold text-navy">
              For agencies and freelancers
            </h2>
            <p className="text-sm text-muted max-w-[64ch] leading-relaxed">
              If you run a marketing agency or design studio and need reliable white-label help building AI chatbots, missed-call workflows, or automation for your clients, reach out to discuss scope. Terms are quoted in writing per engagement.
            </p>
            {/* [PLACEHOLDER: WHITE-LABEL PARTNER TERMS] Faraz to confirm standard agency partnership terms */}
            <Link href="/contact?trade=other" className="inline-block text-sm font-semibold text-teal hover:underline pt-1">
              Ask about white-label help →
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              Let&apos;s talk through your business
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Free discovery call. Clear written quote. No obligation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact" className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton location="cta" variant="on-dark" />
          </div>
        </div>
      </section>
    </div>
  );
}
