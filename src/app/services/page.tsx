import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { servicesData } from "@/data/services";
import WhatsAppButton from "@/components/WhatsAppButton";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Web, AI & Video Services Toronto",
  description:
    "Business websites, AI agents, AI chatbots, AI Front Desk, local SEO, Shopify, limo websites, and short-form video editing in Toronto. Quoted clearly in writing.",
  path: "/services",
});

export default function ServicesPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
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
        <div className="max-w-[1200px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt hover:underline underline-offset-4">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">Services</span>
          </nav>

          <p className="afb-label mb-3">Toronto &amp; GTA · Clients worldwide</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-ink leading-[1.08] max-w-[24ch] mb-4">
            Websites and AI systems for every kind of business
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch]">
            Start with the AI Front Desk for missed calls and 24/7 leads, or choose between website chatbots, email agents, AI automation, websites, and short-form video editing below. Every project is quoted in writing — no public price list and no hidden fees.
          </p>
        </div>
      </section>

      {/* Quick distinction between AI Chatbots, Email Agents, AI Automation & Video Editing */}
      <section
        data-surface="light"
        className="surface-paper py-12 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-2">Choose the right service</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-6">
            How website chatbots, email agents and automation differ
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="surface-card p-6 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-ink mb-2">
                  Website chatbots
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  I build website chatbots that answer customer questions using your own service details, collect enquiries and pass tricky questions to your team.
                </p>
              </div>
              <Link
                href="/services/ai-chatbots"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-cobalt hover:underline underline-offset-4"
              >
                <span>Explore website chatbots</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="surface-card p-6 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-ink mb-2">
                  Email agents
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  I build AI agents that read new enquiries, sort them by topic and draft replies in your business’s tone. You decide which routine answers go out automatically and which need approval.
                </p>
              </div>
              <Link
                href="/services/ai-agents#email-replies"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-cobalt hover:underline underline-offset-4"
              >
                <span>See email reply agents</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="surface-card p-6 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-heading text-lg font-bold text-ink mb-2">
                  AI automation
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  Keep lead routing, appointment reminders, follow-ups and CRM updates running reliably behind the scenes between your existing tools.
                </p>
              </div>
              <Link
                href="/services/ai-automation"
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-cobalt hover:underline underline-offset-4"
              >
                <span>Explore AI automation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Top Storey Highlight: AI Front Desk */}
      <section
        data-surface="light"
        className="surface-paper py-12 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1200px] mx-auto">
          <div
            data-surface="dark"
            className="surface-dark rounded-[16px] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          >
            <div className="space-y-3 max-w-[60ch]">
              <p className="afb-label">Main focus · GTA trades &amp; limo companies</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                AI Front Desk: missed-call text-back, AI chat &amp; Google reviews
              </h2>
              <p className="text-sm sm:text-base text-supporting leading-relaxed">
                Set up and managed for you on your existing phone line and website (SMS text-back and website chat, not live voice). Written proposal scope and optional 60-day guarantee terms are confirmed before work begins.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link href="/ai-front-desk" className="btn-primary-on-dark">
                <span>See AI Front Desk</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/contact?service=AI%20Front%20Desk" className="btn-secondary-on-dark">
                Book a free call
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Full Services Grid */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1200px] mx-auto">
          <div className="mb-10">
            <p className="afb-label mb-2">All services</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
              Built directly by Faraz Ahmed
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesData.map((service) => {
              const href =
                service.slug === "video-editing"
                  ? "/video-editing"
                  : `/services/${service.slug}`;

              return (
                <div
                  key={service.id}
                  className="surface-card p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <span className="inline-block text-xs font-bold uppercase tracking-[0.12em] text-cobalt mb-2">
                      {service.badge}
                    </span>
                    <h3 className="font-heading text-xl font-bold text-ink mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed mb-4">
                      {service.shortDescription}
                    </p>
                    <ul className="space-y-1.5 pt-3 border-t border-line">
                      {service.features.slice(0, 3).map((f, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-ink">
                          <Check className="w-3.5 h-3.5 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-line flex items-center justify-between gap-2 text-sm">
                    <Link
                      href={href}
                      className="inline-flex items-center gap-1.5 font-bold text-cobalt hover:underline underline-offset-4"
                    >
                      <span>View {service.badge}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href={`/contact?service=${encodeURIComponent(service.slug)}`}
                      className="text-xs font-semibold text-muted hover:text-ink underline underline-offset-2"
                    >
                      Book a call
                    </Link>
                  </div>
                </div>
              );
            })}

            {/* Dedicated Limo Website Development */}
            <div className="surface-card p-6 flex flex-col justify-between gap-5">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-[0.12em] text-cobalt mb-2">
                  Industry Specialty
                </span>
                <h3 className="font-heading text-xl font-bold text-ink mb-2">
                  Website Development for Limo &amp; Chauffeur Companies
                </h3>
                <p className="text-sm text-muted leading-relaxed mb-4">
                  Limo websites for chauffeur operators in Canada and the US: fleet pages, online quote request flows, mobile-first speed, and optional AI Front Desk coverage.
                </p>
                <ul className="space-y-1.5 pt-3 border-t border-line">
                  {[
                    "Online quote and booking request flow",
                    "Fleet pages with passenger and luggage details",
                    "Airport, wedding, and service-area pages",
                  ].map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-ink">
                      <Check className="w-3.5 h-3.5 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-line flex items-center justify-between gap-2 text-sm">
                <Link
                  href="/services/limo-website-development"
                  className="inline-flex items-center gap-1.5 font-bold text-cobalt hover:underline underline-offset-4"
                >
                  <span>Limo website development</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact?trade=limo&service=Website%20Development"
                  className="text-xs font-semibold text-muted hover:text-ink underline underline-offset-2"
                >
                  Book a call
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section data-surface="dark" className="surface-dark py-16 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              Not sure which setup fits your business?
            </h2>
            <p className="text-sm sm:text-base text-supporting max-w-[54ch]">
              Book a free discovery call. We will walk through your goals and send a clear written quote and timeline.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact" className="btn-primary-on-dark">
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
