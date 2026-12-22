import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  PhoneMissed,
  ShieldCheck,
  Star,
} from "lucide-react";
import {
  HomeHero,
  HomeCallerDemo,
  HomeProofBand,
  HomeEmailAgentSection,
  HomeMissedCallCalculator,
} from "@/components/HomeSections";
import HomeIndustrySelector from "@/components/HomeIndustrySelector";
import HomeVideoSection from "@/components/HomeVideoSection";
import BookingForm from "@/components/BookingForm";
import WhatsAppButton from "@/components/WhatsAppButton";
import { TRADES } from "@/data/trades";
import { BUSINESS } from "@/lib/site-config";
import { buildCustomFaqJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Websites, AI Agents & Video Editing Toronto",
  description:
    "Toronto-based Faraz builds business websites, AI agents and short-form videos for GTA businesses. See real client work and request a free discovery call.",
  path: "/",
});

const HOMEPAGE_SERVICES = [
  {
    title: "Business websites",
    desc: "Turn visits into calls and clear quote requests.",
    href: "/services/website-development",
  },
  {
    title: "WordPress & WooCommerce",
    desc: "Manage your pages and online orders cleanly.",
    href: "/services/wordpress-development",
  },
  {
    title: "AI chatbots",
    desc: "Answer website questions from your own details and pass tricky requests to your team.",
    href: "/services/ai-chatbots",
  },
  {
    title: "AI agents",
    desc: "Sort incoming emails and draft replies for your review or approved auto-reply.",
    href: "/services/ai-agents#email-replies",
  },
  {
    title: "AI automation",
    desc: "Connect lead routing, follow-ups, reminders and CRM updates.",
    href: "/services/ai-automation",
  },
  {
    title: "SEO & Google Profile",
    desc: "Help nearby GTA customers find your services.",
    href: "/services/seo-performance",
  },
  {
    title: "E-commerce stores",
    desc: "Sell products smoothly through Shopify or WooCommerce.",
    href: "/services/ecommerce-solutions",
  },
  {
    title: "Limo websites",
    desc: "Collect airport, wedding and corporate ride quote details.",
    href: "/services/limo-website-development",
  },
  {
    title: "Video editing",
    desc: "Compare raw phone footage with finished Reels, TikToks and Shorts.",
    href: "/video-editing",
  },
];

const HOMEPAGE_PROCESS = [
  {
    step: "01",
    title: "Free discovery call",
    desc: "Tell me what slows you down and how calls or website enquiries reach you today.",
  },
  {
    step: "02",
    title: "Written proposal",
    desc: "Review the exact scope, cost and realistic timeline in writing before deciding.",
  },
  {
    step: "03",
    title: "Private preview",
    desc: "Check your website or AI setup on a private staging link and request changes.",
  },
  {
    step: "04",
    title: "Launch and support",
    desc: "We test every form, text-back and handover live, then stay available after launch.",
  },
];

const HOMEPAGE_FAQS = [
  {
    question: "How much does it cost?",
    answer:
      "Every project is quoted individually in writing after a short free discovery call. There is no public price list and no hidden fees — your quote depends on the pages, features and integrations you need.",
  },
  {
    question: "How long does a project take?",
    answer:
      "Typical timelines are 1 to 2 weeks for a landing or business website, 1 to 2 weeks for a chatbot or AI Front Desk setup, and 2 to 4 weeks for larger builds.",
  },
  {
    question: "Will the AI pretend to be me or my staff?",
    answer:
      "No. It identifies itself as an AI assistant, answers only from your approved services and policies, and hands sensitive questions directly to you.",
  },
  {
    question: "What happens to my current phone number and website?",
    answer:
      "You keep both. I review your current phone provider and website with you before recommending any setup so missed-call text-back and chat connect cleanly.",
  },
  {
    question: "What if the AI gives a wrong answer?",
    answer:
      "The assistant is restricted to your approved business details and never guesses prices or commitments. Questions outside its approved information are handed over to you.",
  },
  {
    question: "Am I locked into a contract?",
    answer:
      "All agreement terms and cancellation notice details are confirmed clearly in writing in your proposal before any work begins.",
  },
  {
    question: "Are you an agency or one person?",
    answer:
      "One person. You speak directly with Faraz Ahmed in Toronto — the same person who scopes, builds and supports your project.",
  },
  {
    question: "Do you work outside the GTA?",
    answer:
      "Yes. I work with clients across Canada, the United States and worldwide, and GTA business owners can also meet locally when helpful.",
  },
];

export default function HomePage() {
  const faqJsonLd = buildCustomFaqJsonLd(HOMEPAGE_FAQS);

  return (
    <div className="surface-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* 1. HERO (WHITE + WARM IVORY PORTRAIT PANEL) */}
      <HomeHero />

      {/* 1.5 INDUSTRY SELECTOR (COMPACT 5x2 DESKTOP / 2-COL EXPANDABLE MOBILE) */}
      <HomeIndustrySelector />

      {/* 2. INTERACTIVE EXAMPLE (PALE BLUE) */}
      <HomeCallerDemo />

      {/* 3. PROOF BAND — REAL CLIENT WORK (NAVY) */}
      <HomeProofBand />

      {/* 4. COMBINED PROBLEM + 3 PRACTICAL STEPS */}
      <section
        id="features"
        data-surface="light"
        className="surface-paper py-16 sm:py-20 px-4 sm:px-6 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">How it works</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
              From the first call to the final review
            </h2>
            <a
              href="#calculator"
              className="text-sm font-semibold text-cobalt underline underline-offset-4 hover:opacity-85 shrink-0"
            >
              See the sourced missed-call range below
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-9">
            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between text-cobalt font-bold text-lg mb-4">
                <PhoneMissed className="w-7 h-7" aria-hidden="true" />
                <span>01</span>
              </div>
              <h3 className="font-heading text-[22px] font-bold text-ink">
                You’re on a job
              </h3>
              <p className="text-sm text-muted mt-2">
                Phone in your pocket — the caller dials the next company.
              </p>
              <p className="text-base text-ink mt-2 leading-relaxed">
                A missed call gets an instant text back from your own business number asking what the caller needs.
              </p>
            </div>

            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between text-cobalt font-bold text-lg mb-4">
                <MessageSquare className="w-7 h-7" aria-hidden="true" />
                <span>02</span>
              </div>
              <h3 className="font-heading text-[22px] font-bold text-ink">
                Someone visits after hours
              </h3>
              <p className="text-sm text-muted mt-2">
                Website visitors at 10 pm get no answer and leave.
              </p>
              <p className="text-base text-ink mt-2 leading-relaxed">
                AI website chat answers from your services, areas and policies, captures the enquiry and hands over to you when needed.
              </p>
            </div>

            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between text-cobalt font-bold text-lg mb-4">
                <Star className="w-7 h-7" aria-hidden="true" />
                <span>03</span>
              </div>
              <h3 className="font-heading text-[22px] font-bold text-ink">
                The job is done
              </h3>
              <p className="text-sm text-muted mt-2">
                Clients mean to leave a review, then get busy and forget.
              </p>
              <p className="text-base text-ink mt-2 leading-relaxed">
                After each completed job, your customer gets an automatic, neutral message inviting honest feedback on Google.
              </p>
            </div>
          </div>

          <div className="mt-9 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="flex items-start gap-2.5 text-[15px] font-medium text-ink max-w-[62ch]">
              <ShieldCheck className="w-5 h-5 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                The AI identifies itself as an assistant and hands over to you for anything sensitive. You stay in control.
              </span>
            </p>
            <Link
              href="/ai-front-desk"
              className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4 shrink-0"
            >
              <span>See AI Front Desk details</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. SERVICES OVERVIEW (PALE BLUE) */}
      <section
        id="services"
        data-surface="light"
        className="surface-band py-16 sm:py-20 px-4 sm:px-6 border-y border-line scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">More services</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
              Websites, AI and video editing
            </h2>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
            >
              <span>View all services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-9">
            {HOMEPAGE_SERVICES.map((svc) => (
              <Link
                key={svc.href}
                href={svc.href}
                className="surface-card p-5 flex items-center justify-between gap-4 hover:border-cobalt afb-lift group"
              >
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-bold text-ink group-hover:text-cobalt">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-muted mt-1 leading-snug">{svc.desc}</p>
                </div>
                <ArrowUpRight
                  className="w-5 h-5 text-cobalt shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>

          <p className="text-sm sm:text-[15px] text-muted mt-6">
            Every project is quoted in writing. No public price list, no hidden fees.
          </p>
        </div>
      </section>

      {/* 6. EMAIL AGENT EXAMPLE (NEW SERVICE UPDATE §A) */}
      <HomeEmailAgentSection />

      {/* 7. VIDEO PORTFOLIO (NEW SERVICE UPDATE §B) */}
      <HomeVideoSection showServicePageLink />

      {/* 8. INDUSTRIES GRID */}
      <section
        id="industries"
        data-surface="light"
        className="surface-paper py-16 sm:py-20 px-4 sm:px-6 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">Industries</p>
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
            What does your business need?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 mt-9">
            {TRADES.map((trade) => (
              <Link
                key={trade.id}
                href={trade.href}
                className="flex items-center justify-between gap-4 py-5 border-t border-line hover:text-cobalt group"
              >
                <div className="min-w-0">
                  <h3 className="font-heading text-lg font-bold text-ink group-hover:text-cobalt">
                    {trade.label}
                  </h3>
                  <p className="text-sm text-muted mt-1 leading-snug">
                    {trade.outcomeLine}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-5 h-5 text-cobalt shrink-0"
                  aria-hidden="true"
                />
              </Link>
            ))}

            <Link
              href="/contact?trade=other"
              className="flex items-center justify-between gap-4 py-5 border-t border-line hover:text-cobalt group"
            >
              <div className="min-w-0">
                <h3 className="font-heading text-lg font-bold text-ink group-hover:text-cobalt">
                  Your trade isn’t listed?
                </h3>
                <p className="text-sm text-muted mt-1 leading-snug">
                  I build websites and AI front desks for every kind of business.
                </p>
              </div>
              <ArrowUpRight
                className="w-5 h-5 text-cobalt shrink-0"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. MISSED-CALL CALCULATOR */}
      <HomeMissedCallCalculator />

      {/* 10. PROCESS */}
      <section
        id="process"
        data-surface="light"
        className="surface-paper py-16 sm:py-20 px-4 sm:px-6 border-t border-line scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">The process</p>
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
            What happens when we work together?
          </h2>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">
            {HOMEPAGE_PROCESS.map((item) => (
              <li key={item.step} className="relative">
                <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-base mb-4">
                  {item.step}
                </span>
                <h3 className="font-heading text-xl font-bold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-muted mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>

          <p className="text-sm sm:text-[15px] text-muted mt-8">
            Most business sites and chatbots take 1–2 weeks. Larger builds typically take 2–4 weeks.
          </p>
        </div>
      </section>

      {/* 11. ABOUT FARAZ (EXISTING SEATED LAPTOP PORTRAIT MOVED HERE) */}
      <section
        id="about"
        data-surface="light"
        className="surface-band py-14 sm:py-20 px-4 sm:px-6 border-y border-line scroll-mt-24"
      >
        <div className="max-w-[1080px] mx-auto flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-14">
          <div
            className="w-full md:w-[380px] shrink-0 rounded-[14px] overflow-hidden p-4 flex items-center justify-center"
            style={{ backgroundColor: "var(--afb-panel)" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/faraz-hero-portrait.webp?v=2"
              alt="Faraz Ahmed seated at his desk with laptop, founder of AI by Faraz in Toronto"
              width={500}
              height={393}
              loading="lazy"
              className="w-full h-auto object-contain block"
            />
          </div>
          <div>
            <p className="afb-label mb-3">About Faraz</p>
            <h2 className="font-heading text-[32px] sm:text-[42px] font-bold text-ink leading-[1.08]">
              Hi, I’m Faraz Ahmed.
            </h2>
            <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-4 max-w-[58ch]">
              I’m based in Toronto. For over two years, I’ve been building websites and AI systems for businesses in the GTA and abroad.
            </p>
            <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-3 max-w-[58ch]">
              When you book a call, you speak with me. I’m also the person who builds and looks after your project — no account managers and no hand-offs.
            </p>
            <div className="flex flex-wrap items-center gap-6 mt-5">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
              >
                <span>More about me</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={BUSINESS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] font-semibold text-ink underline underline-offset-4 hover:text-cobalt"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12. SINGLE CLEAN FAQ (NO DUPLICATION) */}
      <section
        id="faq"
        data-surface="light"
        className="surface-paper py-16 sm:py-20 px-4 sm:px-6 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">FAQ</p>
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
            Before you book
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 mt-8">
            {HOMEPAGE_FAQS.map((faq, idx) => (
              <details
                key={idx}
                className="group border-t border-line py-4"
              >
                <summary className="list-none flex items-center justify-between gap-4 min-h-[44px] font-semibold text-[16px] text-ink cursor-pointer">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-cobalt text-2xl leading-none font-normal shrink-0 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="text-muted text-[15px] sm:text-base leading-relaxed pt-2 pb-1 afb-swap">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FINAL CTA + TWO-STEP QUALIFIED BOOKING FORM (NAVY BAND) */}
      <section
        id="booking"
        data-surface="dark"
        className="surface-dark py-16 sm:py-20 px-4 sm:px-6 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-start">
          <div className="space-y-4">
            <p className="afb-label">Free discovery call</p>
            <h2 className="font-heading text-[34px] sm:text-[46px] font-bold text-white leading-[1.06]">
              What would you like help with?
            </h2>
            <p className="text-supporting text-base sm:text-[18px] leading-relaxed max-w-[48ch]">
              Request a free discovery call about AI Agents, Video Editing, chatbots, websites or your AI Front Desk. Choose as many services as you need.
            </p>
            <p className="text-supporting text-sm sm:text-base">
              Free discovery call. Clear written quote. No obligation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="#callheading" className="btn-primary-on-dark">
                <span>Book a free call</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </a>
              <WhatsAppButton
                location="cta"
                variant="on-dark"
                label="Chat on WhatsApp"
              />
            </div>

            <div className="pt-4">
              <a
                href={BUSINESS.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 min-h-[44px] text-sm font-bold text-white hover:underline underline-offset-4"
              >
                <Star
                  className="w-4 h-4 shrink-0"
                  style={{ color: "var(--afb-star-dark)", fill: "var(--afb-star-dark)" }}
                  aria-hidden="true"
                />
                <span>Before you book — read client reviews on Google</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              {/* [PLACEHOLDER: REAL GOOGLE REVIEW EXCERPT SLOT] Paste 1 real review excerpt here once supplied */}
            </div>
          </div>

          <BookingForm sourcePage="/" />
        </div>
      </section>
    </div>
  );
}
