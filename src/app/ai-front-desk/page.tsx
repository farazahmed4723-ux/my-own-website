import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import {
  HomeCallerDemo,
  HomeMissedCallCalculator,
} from "@/components/HomeSections";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Front Desk & Missed-Call Text-Back Toronto",
  description:
    "Missed-call SMS text-back, 24/7 AI website chat, and post-job Google review request workflows for GTA trades and limo companies (text and web chat, not live voice). Book a free call.",
  path: "/ai-front-desk",
});

const FRONT_DESK_FAQS = [
  {
    question: "How is an AI Front Desk different from a traditional answering service or live voice receptionist?",
    answer:
      "A traditional answering service puts a live call-centre operator on the phone to take a message. An AI Front Desk focuses on automated SMS missed-call text-back from your own number, 24/7 AI website chat grounded in your real policies, and post-job Google review requests — it is a text and chat system, not a live 24/7 voice call-answering agent.",
  },
  {
    question: "Will the AI receptionist pretend to be me or my staff?",
    answer:
      "No. It identifies itself clearly as an assistant, sticks to your approved services and service areas, and hands anything sensitive or unusual straight to you.",
  },
  {
    question: "Do I have to change my business phone number?",
    answer:
      "No. Missed-call text-back connects to your existing business phone line so texts go out cleanly from your own number.",
  },
  {
    question: "How much does the AI Front Desk cost?",
    answer:
      "Every setup is quoted in writing after a short discovery call — no public price list and no hidden fees. Price depends on your call flow, website chat needs, and integrations.",
  },
  {
    question: "How long does setup take?",
    answer:
      "Typical setup and testing take 1 to 2 weeks, including a staging check where you test real missed-call text-back and chat replies before go-live.",
  },
  {
    question: "How does the 60-day booking guarantee work?",
    answer:
      "Where included in an executed written proposal for an eligible AI Front Desk setup, if the system does not record at least 5 extra bookings within 60 days from go-live, the month 3 management fee is waived. Full eligibility and written terms are confirmed in your proposal and summarized on our Terms page.",
  },
];

export default function AiFrontDeskPage({
  searchParams,
}: {
  searchParams?: { trade?: string };
}) {
  const initialTrade = searchParams?.trade || "";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Front Desk", path: "/ai-front-desk" },
  ]);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/ai-front-desk#service`,
    name: "AI Front Desk — Missed-Call Text-Back, AI Receptionist Chat & Review Requests",
    serviceType: "AI Front Desk & Missed-Call Text-Back",
    description:
      "Managed missed-call text-back, 24/7 AI website chat, and automatic Google review requests for GTA home-service trades and limo companies.",
    url: `${SITE_URL}/ai-front-desk`,
    provider: { "@id": `${SITE_URL}/#business` },
    areaServed: [
      { "@type": "City", name: "Toronto" },
      { "@type": "City", name: "Mississauga" },
      { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
      { "@type": "Country", name: "Canada" },
    ],
  };

  const faqJsonLd = buildCustomFaqJsonLd(FRONT_DESK_FAQS);

  return (
    <div className="surface-paper">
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

      {/* Hero */}
      <section
        data-surface="light"
        className="surface-band py-12 sm:py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt hover:underline underline-offset-4">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">AI Front Desk</span>
          </nav>

          <p className="afb-label mb-3">
            Missed-call text-back · AI receptionist · Review automation
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-ink leading-[1.08] max-w-[24ch] mb-4">
            An AI front desk that replies when you cannot pick up
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] mb-7 leading-relaxed">
            Built for GTA home-service contractors, limo companies, and local clinics looking for an after-hours answering service or virtual receptionist without paying for a call centre. Missed calls get an instant text back from your own number, your website answers questions 24/7, and completed jobs trigger polite Google review requests.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={
                initialTrade
                  ? `/contact?trade=${encodeURIComponent(initialTrade)}&service=${encodeURIComponent("AI Front Desk")}`
                  : `/contact?service=${encodeURIComponent("AI Front Desk")}`
              }
              className="btn-primary"
            >
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="service"
              tradeOverride={initialTrade}
              needOverride="AI Front Desk"
              label="Chat on WhatsApp"
            />
          </div>
        </div>
      </section>

      {/* Required lead-in for the example section */}
      <section data-surface="light" className="surface-paper py-7 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto">
          <p className="text-base sm:text-lg font-semibold text-ink max-w-[64ch]">
            You’re on a job. A new customer calls. Here’s what they see when you can’t answer.
          </p>
        </div>
      </section>

      {/* Shared interactive example with Replay / Stop & human handover limits */}
      <HomeCallerDemo />

      {/* What's Included */}
      <section
        data-surface="light"
        className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">What’s included</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            Three tools working together around your existing phone and website
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="surface-card p-6 space-y-3">
              <h3 className="font-heading text-lg font-bold text-ink">
                1. Missed-call text-back
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Whenever a call goes unanswered — on a job, behind the wheel, or after hours — an automatic SMS replies from your own business number within seconds to capture what the caller needs.
              </p>
              <ul className="space-y-2 text-sm text-ink pt-2">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Works with your existing business number</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Captures service type, area, and timing</span>
                </li>
              </ul>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h3 className="font-heading text-lg font-bold text-ink">
                2. AI website receptionist
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                A calm website chat trained only on your real services, areas, and policies. It identifies itself as an assistant, qualifies the visitor, and sends details straight to you.
              </p>
              <ul className="space-y-2 text-sm text-ink pt-2">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Never quotes prices or invents promises</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Hands sensitive questions straight to you</span>
                </li>
              </ul>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h3 className="font-heading text-lg font-bold text-ink">
                3. Automatic Google review requests
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                After a finished job, a polite message goes to your customer with your direct Google Business Profile link — within Google policy, with no incentives or pressure.
              </p>
              <ul className="space-y-2 text-sm text-ink pt-2">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>One gentle reminder if they forget</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Builds steady, real reviews over time</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Service Guarantee Box (5–6 lines max, exact conditions) */}
      <section
        data-surface="light"
        className="surface-paper py-14 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[920px] mx-auto">
          <div className="rounded-[14px] border-2 border-cobalt surface-band p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-cobalt shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-2">
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink">
                  60-day service guarantee: 5 extra bookings, or month 3 is free
                </h2>
                <p className="text-sm sm:text-base text-ink leading-relaxed">
                  If your eligible AI Front Desk setup includes our written 60-day guarantee and does not record at least <strong>5 extra bookings within 60 days from go-live</strong>, the month 3 management fee is waived. A booking counts when a customer appointment or job request is recorded through the missed-call text-back or AI chat system. The 60-day clock starts on the day the system goes live on your number and site. “Month 3 free” covers the monthly management fee only — third-party carrier/SMS charges and separate website or custom builds are not included. One guarantee per business; exact eligibility and notice terms are confirmed in your signed written proposal and summarized on our{" "}
                  <Link href="/terms" className="text-cobalt font-semibold underline underline-offset-2">
                    Terms page
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table: Voicemail vs Answering Service vs AI Front Desk */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">Compare models</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-6">
            Voicemail vs answering service vs AI Front Desk
          </h2>

          <div className="overflow-x-auto surface-card">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="border-b border-line surface-band">
                  <th className="p-4 font-heading font-bold text-ink">Feature</th>
                  <th className="p-4 font-heading font-bold text-ink">Voicemail</th>
                  <th className="p-4 font-heading font-bold text-ink">Answering service</th>
                  <th className="p-4 font-heading font-bold text-cobalt">AI Front Desk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr>
                  <td className="p-4 font-semibold text-ink">Answer time</td>
                  <td className="p-4 text-muted">Whenever you check messages later</td>
                  <td className="p-4 text-muted">Live pickup or short hold queue</td>
                  <td className="p-4 text-ink font-medium">Instant text-back within seconds</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-ink">After-hours cover</td>
                  <td className="p-4 text-muted">Records message only</td>
                  <td className="p-4 text-muted">Usually extra after-hours rates</td>
                  <td className="p-4 text-ink font-medium">24/7 SMS and website chat included</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-ink">Lead capture</td>
                  <td className="p-4 text-muted">Requires phone tag next day</td>
                  <td className="p-4 text-muted">Takes name and number for callback</td>
                  <td className="p-4 text-ink font-medium">Collects trade details, area, and timing directly</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-ink">Google review requests</td>
                  <td className="p-4 text-muted">Not included</td>
                  <td className="p-4 text-muted">Not included</td>
                  <td className="p-4 text-ink font-medium">Automatic polite requests after jobs</td>
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-ink">Pricing model</td>
                  <td className="p-4 text-muted">Included in phone plan, high lost-job cost</td>
                  <td className="p-4 text-muted">Often per-minute or tiered call plans</td>
                  <td className="p-4 text-ink font-medium">Quoted clearly in writing after a discovery call</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Missed-Call Calculator */}
      <HomeMissedCallCalculator />

      {/* FAQ */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-y border-line"
      >
        <div className="max-w-[920px] mx-auto">
          <p className="afb-label mb-2">Questions &amp; answers</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            Frequently asked questions
          </h2>

          <div className="space-y-3">
            {FRONT_DESK_FAQS.map((faq, idx) => (
              <details key={idx} className="group surface-card p-5 sm:p-6">
                <summary className="font-heading text-base font-bold text-ink cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-cobalt font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">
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

      {/* Bottom CTA */}
      <section data-surface="dark" className="surface-dark py-16 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-[54ch]">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Want to see how this fits your phone line and website?
            </h2>
            <p className="text-sm sm:text-base text-supporting">
              Every setup is quoted individually in writing after a short call — clear scope, timeline, and no hidden fees.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm">
              <Link href="/services/ai-chatbots" className="text-white underline underline-offset-4 hover:text-accent-dark">
                AI chatbots
              </Link>
              <Link href="/services/ai-agents#email-replies" className="text-white underline underline-offset-4 hover:text-accent-dark">
                Email agents
              </Link>
              <Link href="/services/ai-automation" className="text-white underline underline-offset-4 hover:text-accent-dark">
                AI automation
              </Link>
              <Link href="/portfolio" className="text-white underline underline-offset-4 hover:text-accent-dark">
                See client work
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact?service=AI%20Front%20Desk" className="btn-primary-on-dark">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              tradeOverride={initialTrade}
              needOverride="AI Front Desk"
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
