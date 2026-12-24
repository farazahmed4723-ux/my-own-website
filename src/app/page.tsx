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
  HomeTrustBar,
  HomeCallerDemo,
  HomeProofBand,
  HomeEmailAgentSection,
  HomeMissedCallCalculator,
} from "@/components/HomeSections";
import HomeIndustrySelector from "@/components/HomeIndustrySelector";
import GoogleReviewsSection from "@/components/GoogleReviewsSection";
import HomeVideoSection from "@/components/HomeVideoSection";
import BookingForm from "@/components/BookingForm";
import WhatsAppButton from "@/components/WhatsAppButton";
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
    desc: "Fast, mobile-first sites built to turn visits into calls and clear quote requests.",
    href: "/services/website-development",
  },
  {
    title: "WordPress & WooCommerce",
    desc: "Easy-to-manage pages, service areas, and online stores built cleanly.",
    href: "/services/wordpress-development",
  },
  {
    title: "E-commerce stores",
    desc: "Sell products smoothly through Shopify or WooCommerce.",
    href: "/services/ecommerce-solutions",
  },
  {
    title: "Limo websites",
    desc: "B2B chauffeur sites with fleet pages and airport, wedding, or corporate quote flows.",
    href: "/services/limo-website-development",
  },
  {
    title: "SEO & Google Business Profile",
    desc: "Help nearby Toronto and GTA customers find your business clearly.",
    href: "/services/seo-performance",
  },
  {
    title: "Custom tools & integrations",
    desc: "Connect forms, calendars, CRMs, and custom web portals cleanly.",
    href: "/services/custom-software-development",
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

      {/* 02. HERO SECTION (AI FRONT DESK PRIMARY + UNTOUCHED PORTRAIT & PORTFOLIO SHOWCASE) */}
      <HomeHero />

      {/* 03. TRUST INDICATORS & VERIFIED GOOGLE REVIEWS LINK */}
      <HomeTrustBar />

      {/* 04. INDUSTRY SELECTOR (SINGLE #industries ID — NO DUPLICATE BOTTOM GRID) */}
      <HomeIndustrySelector />

      {/* 05. INTERACTIVE AI FRONT DESK DEMONSTRATION */}
      <HomeCallerDemo />

      {/* 06. HOW AI FRONT DESK WORKS */}
      <section
        id="features"
        data-surface="light"
        className="surface-paper py-14 sm:py-18 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">How AI Front Desk works</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-heading text-[30px] sm:text-[42px] font-bold text-ink leading-[1.08]">
              From the first missed call to the follow-up review
            </h2>
            <a
              href="#calculator"
              className="text-sm font-semibold text-cobalt underline underline-offset-4 hover:opacity-85 shrink-0"
            >
              Estimate missed-call impact below
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8 mt-8">
            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between text-cobalt font-bold text-lg mb-4">
                <PhoneMissed className="w-7 h-7" aria-hidden="true" />
                <span>01</span>
              </div>
              <h3 className="font-heading text-[21px] font-bold text-ink">
                You’re on a job
              </h3>
              <p className="text-sm text-muted mt-2">
                Phone in your pocket — the caller dials the next company.
              </p>
              <p className="text-base text-ink mt-2 leading-relaxed">
                A missed call triggers an instant text back from your own business number asking what the caller needs.
              </p>
            </div>

            <div className="border-t border-line pt-5">
              <div className="flex items-center justify-between text-cobalt font-bold text-lg mb-4">
                <MessageSquare className="w-7 h-7" aria-hidden="true" />
                <span>02</span>
              </div>
              <h3 className="font-heading text-[21px] font-bold text-ink">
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
              <h3 className="font-heading text-[21px] font-bold text-ink">
                The job is done
              </h3>
              <p className="text-sm text-muted mt-2">
                Clients mean to leave a review, then get busy and forget.
              </p>
              <p className="text-base text-ink mt-2 leading-relaxed">
                After each completed job, your customer gets a polite, optional message inviting honest feedback on Google.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

      {/* 07. REAL CUSTOMER REVIEWS SECTION */}
      <GoogleReviewsSection />

      {/* 08. SELECTED CLIENT PROJECTS AND PORTFOLIO (NAVY BAND) */}
      <HomeProofBand />

      {/* 09. MISSED-CALL CALCULATOR */}
      <HomeMissedCallCalculator />

      {/* 10. WEBSITE DEVELOPMENT & ADDITIONAL SERVICES */}
      <section
        id="services"
        data-surface="light"
        className="surface-band py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-y border-line scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">Website development &amp; additional services</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-heading text-[30px] sm:text-[42px] font-bold text-ink leading-[1.08]">
              Websites built to convert local visitors
            </h2>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
            >
              <span>View all services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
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
            Every project is quoted clearly in writing after a short discovery call — no public price list and no hidden fees.
          </p>
        </div>
      </section>

      {/* 11. AI AGENTS & AUTOMATION */}
      <HomeEmailAgentSection />

      {/* 12. VIDEO EDITING SHOWCASE (SECONDARY SERVICE BELOW AI & WEBSITES) */}
      <HomeVideoSection showServicePageLink />

      {/* 13. WORKING PROCESS */}
      <section
        id="process"
        data-surface="light"
        className="surface-paper py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-t border-line scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">Working process</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-heading text-[30px] sm:text-[42px] font-bold text-ink leading-[1.08]">
              What happens when we work together?
            </h2>
            <Link
              href="/process"
              className="inline-flex items-center gap-1.5 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
            >
              <span>Learn more about the process</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 sm:gap-8 mt-9">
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

          <p className="text-sm sm:text-[15px] text-muted mt-7">
            Most business sites and chatbots take 1–2 weeks. Larger builds typically take 2–4 weeks.
          </p>
        </div>
      </section>

      {/* 14. ABOUT FARAZ (ORIGINAL SEATED LAPTOP PORTRAIT) */}
      <section
        id="about"
        data-surface="light"
        className="surface-band py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-y border-line scroll-mt-24"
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
            <h2 className="font-heading text-[30px] sm:text-[40px] font-bold text-ink leading-[1.08]">
              Hi, I’m Faraz Ahmed.
            </h2>
            <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-4 max-w-[58ch]">
              I’m based in Toronto. For over two years, I’ve been building websites, AI front desks and automation systems for businesses across the GTA and beyond.
            </p>
            <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-3 max-w-[58ch]">
              When you book a call, you speak directly with me — the same person who scopes, builds and supports your project, with no account managers and no hand-offs.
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

      {/* 15. FREQUENTLY ASKED QUESTIONS */}
      <section
        id="faq"
        data-surface="light"
        className="surface-paper py-14 sm:py-18 px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="max-w-[1200px] mx-auto">
          <p className="afb-label mb-3">FAQ</p>
          <h2 className="font-heading text-[30px] sm:text-[42px] font-bold text-ink leading-[1.08]">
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

      {/* 16. BOOK A FREE CALL (TWO-STEP QUALIFIED BOOKING FORM) */}
      <section
        id="booking"
        data-surface="dark"
        className="surface-dark py-16 sm:py-20 px-4 sm:px-6 lg:px-8 scroll-mt-20"
      >
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-16 items-start">
          <div className="space-y-4">
            <p className="afb-label">Free discovery call</p>
            <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-white leading-[1.06]">
              Book a free discovery call
            </h2>
            <p className="text-supporting text-base sm:text-[18px] leading-relaxed max-w-[48ch]">
              Tell me about your business and choose the services you need — AI Front Desk, website development, AI agents, chatbots, automation or video editing.
            </p>
            <p className="text-supporting text-sm sm:text-base">
              Free discovery call. Clear written quote. No obligation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href="#callheading" className="btn-primary-on-dark">
                <span>Start your request</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </a>
              <WhatsAppButton
                location="cta"
                variant="on-dark"
                label="Request WhatsApp access"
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
            </div>
          </div>

          <BookingForm sourcePage="/" />
        </div>
      </section>
    </div>
  );
}
