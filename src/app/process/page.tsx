import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildProcessHowToJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "How Projects Work — Process & Timelines",
  description:
    "Four clear steps from free discovery call and written proposal to staging review and launch. Typical timelines: 1–2 weeks for sites and chatbots, 2–4 weeks for larger builds.",
  path: "/process",
});

const STEPS = [
  {
    step: "1",
    title: "Free discovery call",
    desc: "We spend 15 to 30 minutes talking through how calls and website leads come in today, which services bring your best work, and what you want fixed first.",
    items: [
      "Direct conversation with Faraz Ahmed in Toronto",
      "Honest recommendation on what you need — and what you can skip",
    ],
  },
  {
    step: "2",
    title: "Written proposal with scope and timeline",
    desc: "You receive a clear written proposal stating exact deliverables, realistic timeline, and price — no public guesswork and no hidden fees.",
    items: [
      "Landing or small business website: typically 1–2 weeks",
      "AI chatbot or AI Front Desk setup: typically 1–2 weeks",
      "Larger custom builds: typically 2–4 weeks",
    ],
  },
  {
    step: "3",
    title: "Build with a private preview link",
    desc: "I build your website or AI system and share a private staging link so you can test every page, form, and message flow on your phone before anything goes live.",
    items: [
      "Review real copy, fleet/service details, and form routing",
      "Adjust wording or layout before publishing",
    ],
  },
  {
    step: "4",
    title: "Launch, testing, and ongoing support",
    desc: "We publish cleanly on your domain, test live lead capture, notifications, and analytics together, and stay available for ongoing updates or a monthly Care Plan.",
    items: [
      "Live end-to-end testing on phone and desktop",
      "Full ownership of your domain, website, and lead records",
    ],
  },
];

export default function ProcessPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Process", path: "/process" },
  ]);
  const howToJsonLd = buildProcessHowToJsonLd(
    STEPS.map((s) => ({ step: s.step, title: s.title, desc: s.desc }))
  );

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />

      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-teal">Home</Link>
            <span>/</span>
            <span className="text-navy">Process</span>
          </nav>

          <p className="eyebrow mb-3">Simple, transparent delivery</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight max-w-[24ch] mb-4">
            Four clear steps from first call to live launch
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch]">
            No complicated onboarding and no agency hand-offs. You know what is being built, when you will see a preview link, and what it costs in writing before we begin.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto space-y-6">
          {STEPS.map((s) => (
            <div key={s.step} id={`step-${s.step}`} className="editorial-card p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-btn bg-teal-soft text-teal font-heading font-bold text-base shrink-0">
                  {s.step}
                </span>
                <div className="space-y-3">
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
                    {s.title}
                  </h2>
                  <p className="text-base text-muted max-w-[64ch] leading-relaxed">
                    {s.desc}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {s.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-navy">
                        <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              Ready for step 1?
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Book a free discovery call and receive a clear written proposal.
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
