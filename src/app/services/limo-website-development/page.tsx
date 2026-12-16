import fs from "fs";
import path from "path";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  ExternalLink,
  ImageIcon,
  MessageCircle,
} from "lucide-react";
import { buildBreadcrumbJsonLd, buildPageMetadata, SITE_URL } from "@/lib/seo";

const PAGE_PATH = "/services/limo-website-development";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

const ELITE_SCREENSHOT_PATH = "/images/elite-class-limo-website.webp";
const ROYAL_SCREENSHOT_PATH = "/images/royal-twelve-limo-website.webp";

export const metadata: Metadata = buildPageMetadata({
  title: "Website Developer for Limo Companies",
  description:
    "Limo websites for chauffeur companies in Canada and the US: online quote requests, fleet pages and mobile-first design, built by AI by Faraz.",
  path: PAGE_PATH,
  keywords: [
    "website developer for limo companies",
    "limo website design",
    "limo website development",
    "chauffeur website development",
    "limousine booking website",
  ],
});

const problems = [
  {
    title: "No online quote or booking request.",
    desc: "Customers who do not want to call simply leave.",
  },
  {
    title: "Fleet pages that say nothing.",
    desc: "A photo and a car name do not tell a customer how many passengers and bags fit.",
  },
  {
    title: "No service-area pages.",
    desc: "Google needs pages naming your airport, downtown core, or nearby cities before it shows you for those searches.",
  },
  {
    title: "Slow mobile design.",
    desc: "Most limo searches happen on a phone, often at an airport or hotel. A slow, hard-to-read site loses the tap.",
  },
  {
    title: "Contact details buried.",
    desc: "Phone and WhatsApp should be one tap away on every page.",
  },
];

const deliverables = [
  {
    title: "Online quote and booking request flow.",
    desc: "A short form for pickup, drop-off, date, time, passengers and vehicle, sent straight to you to confirm your way. No customer account, no complicated checkout.",
  },
  {
    title: "Fleet pages that sell the ride.",
    desc: "One section per vehicle with photos, passenger and luggage capacity, and best-fit trips: airport transfers, weddings, corporate travel.",
  },
  {
    title: "Service-area and trip pages.",
    desc: "Pages for the areas and trips you serve — airport pickups, weddings, corporate chauffeur service, city-to-city rides — written so Google can match you to those searches.",
  },
  {
    title: "Mobile-first design.",
    desc: "Fast loading, large tap targets, click-to-call and WhatsApp buttons that stay visible — mobile is where the bookings are.",
  },
  {
    title: "Trust basics, done honestly.",
    desc: "Real fleet photos, service areas, contact details on every page, and clear information about how booking works. No fake reviews, no invented claims.",
  },
  {
    title: "Room to grow.",
    desc: "The same site can later add an AI agent that answers common questions and takes booking details when you cannot pick up the phone. I build those too.",
  },
];

const steps = [
  {
    num: "1",
    title: "Call or message.",
    desc: "Tell me your fleet, service area, and how you take bookings today. WhatsApp is fine.",
  },
  {
    num: "2",
    title: "Plan.",
    desc: "I map your pages — home, fleet, services, areas, booking, contact — and confirm the structure first.",
  },
  {
    num: "3",
    title: "Build.",
    desc: "I design and build the site, load your real fleet photos and details, and set up the quote form so requests reach you directly.",
  },
  {
    num: "4",
    title: "Launch and check.",
    desc: "We review the site together on phone and desktop, fix anything you want changed, and publish it on your domain.",
  },
];

const faqs = [
  {
    question: "Do you only work with limo companies in Toronto?",
    answer:
      "No. I work remotely with limo companies across Canada and the United States; planning, design and launch are done online and by phone or WhatsApp.",
  },
  {
    question: "Can customers book and pay on the website?",
    answer:
      "The standard setup is an online quote request: the customer sends trip details, you confirm availability and price, and the booking is final once you reply. If you want a different flow, I will build around how you take bookings.",
  },
  {
    question: "What do you need from me to start?",
    answer:
      "Your fleet list with photos, the areas you serve, the trips you want more of, and your contact details. If photos are not ready, we start with the structure and add real fleet photos before launch.",
  },
  {
    question: "Will the website help me show up on Google?",
    answer:
      "The site is built so Google can understand it: clear titles, fleet and service-area pages around real searches, fast mobile loading. Ranking takes time and also depends on your Google profile and reviews — I will explain that honestly, not promise a position.",
  },
  {
    question: "Can you redo my existing limo website?",
    answer:
      "Yes. I can rebuild it on your same domain, keep what works, and fix the booking flow, fleet pages and mobile design. Your web address stays the same.",
  },
  {
    question: "What if I also want help answering customer messages?",
    answer:
      "An AI agent can answer common questions about your fleet and service area and collect booking details while you are driving or off duty. See my AI agent development page, or ask me on WhatsApp.",
    hasAgentLink: true,
  },
];

function ScreenshotSlot({
  filePath,
  alt,
  expectedLocation,
}: {
  filePath: string;
  alt: string;
  expectedLocation: string;
}) {
  const exists = fs.existsSync(path.join(process.cwd(), "public", filePath));

  if (exists) {
    return (
      <div className="relative rounded-2xl overflow-hidden aspect-[16/10] border border-slate-200 dark:border-white/10 bg-[#070A1A] mb-5 shadow-md">
        <Image
          src={filePath}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="relative rounded-2xl overflow-hidden aspect-[16/10] border border-dashed border-purple-400/60 dark:border-purple-400/40 bg-slate-100/80 dark:bg-white/[0.03] mb-5 flex flex-col items-center justify-center p-6 text-center"
    >
      <ImageIcon className="w-8 h-8 text-purple-600 dark:text-purple-400 mb-3" />
      <p className="text-xs font-semibold text-slate-800 dark:text-gray-200 mb-1">
        {alt}
      </p>
      <code className="text-[11px] text-purple-700 dark:text-purple-300 bg-purple-100/80 dark:bg-purple-900/30 px-2.5 py-1 rounded-md">
        {expectedLocation}
      </code>
    </div>
  );
}

export default function LimoWebsiteDevelopmentPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "Limo Website Development", path: PAGE_PATH },
  ]);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${PAGE_URL}#service`,
    name: "Website Development for Limo & Chauffeur Companies",
    serviceType: "Limo Website Development",
    description:
      "Limo websites for chauffeur companies in Canada and the US: online quote requests, fleet pages and mobile-first design, built by AI by Faraz.",
    url: PAGE_URL,
    provider: {
      "@id": `${SITE_URL}/#business`,
    },
    areaServed: [
      { "@type": "Country", name: "Canada" },
      { "@type": "Country", name: "United States" },
    ],
    termsOfService: `${SITE_URL}/terms`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "What I build for limo companies",
      itemListElement: deliverables.map((item, idx) => ({
        "@type": "Offer",
        position: idx + 1,
        itemOffered: {
          "@type": "Service",
          name: item.title.replace(/\.$/, ""),
          description: item.desc,
        },
      })),
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8 bg-transparent text-slate-900 dark:text-white relative overflow-hidden transition-colors duration-300">
      {/* Ambient Lighting Orbs */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-gradient-to-b from-purple-600/15 via-sky-500/10 to-transparent dark:from-purple-600/30 dark:via-sky-500/18 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 -left-32 w-[550px] h-[550px] bg-indigo-500/10 dark:bg-indigo-600/18 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 -right-32 w-[600px] h-[600px] bg-purple-500/10 dark:bg-purple-600/18 rounded-full blur-[140px] pointer-events-none" />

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

      <div className="max-w-5xl mx-auto">
        {/* Back Link & Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to All Services</span>
          </Link>

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            <Link href="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/services" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              Services
            </Link>
            <span>/</span>
            <span className="text-slate-600 dark:text-gray-300">Limo Website Development</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="rounded-3xl p-8 sm:p-12 glass-card border border-purple-200 dark:border-purple-500/30 mb-14 relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 dark:bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-600/30 border border-purple-200 dark:border-purple-500/40 flex items-center justify-center text-purple-600 dark:text-purple-300 shadow-md mb-6">
              <Car className="w-7 h-7" />
            </div>

            <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-6 leading-tight">
              Website Development for Limo &amp; Chauffeur Companies
            </h1>

            <p className="text-base text-slate-700 dark:text-gray-200 leading-relaxed max-w-3xl mb-4">
              If you run a limousine or chauffeur company in Canada or the United States, your website has one job: turn a visitor who needs a ride into a booking request. I build limo websites that do that — clear fleet pages, a simple online quote request flow, and contact options that work on a phone, where most customers will find you.
            </p>
            <p className="text-base text-slate-600 dark:text-gray-300 leading-relaxed max-w-3xl">
              I am Faraz, a Toronto-based website developer working remotely across Canada and the US. I have designed and built live limo company websites, including Elite Class Limo and Royal Twelve Limo.
            </p>
          </div>
        </div>

        {/* Section: The problem with most limo websites */}
        <section className="mb-16">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            The problem with most limo websites
          </h2>
          <p className="text-base text-slate-700 dark:text-gray-300 leading-relaxed mb-6 max-w-3xl">
            Many limo companies take every booking by phone — until a customer searches at 11 p.m. for an airport pickup and books with the company that let them request a quote online. Common problems:
          </p>

          <ul className="space-y-3">
            {problems.map((problem, idx) => (
              <li
                key={idx}
                className="p-5 rounded-xl bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/[0.08] text-sm text-slate-700 dark:text-gray-300 leading-relaxed shadow-sm"
              >
                <strong className="text-slate-900 dark:text-white">{problem.title}</strong>{" "}
                {problem.desc}
              </li>
            ))}
          </ul>
        </section>

        {/* Section: What I build for limo companies */}
        <section className="mb-16">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
            What I build for limo companies
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {deliverables.map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl glass-card border border-slate-200/90 dark:border-white/10 shadow-sm flex items-start gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-purple-600 dark:text-purple-400 mt-0.5 shrink-0" />
                <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
                  <strong className="text-slate-900 dark:text-white">{item.title}</strong>{" "}
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Recent limo website work */}
        <section className="mb-16">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
            Recent limo website work
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="p-6 rounded-2xl glass-card border border-slate-200/90 dark:border-white/10 shadow-sm flex flex-col justify-between">
              <div>
                <ScreenshotSlot
                  filePath={ELITE_SCREENSHOT_PATH}
                  alt="Elite Class Limo website designed and built by AI by Faraz"
                  expectedLocation="public/images/elite-class-limo-website.webp"
                />
                <p className="text-base text-slate-900 dark:text-white font-semibold mb-2">
                  <strong>Elite Class Limo</strong> —{" "}
                  <a
                    href="https://eliteclasslimo.ca"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>eliteclasslimo.ca</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </p>
                <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
                  A limo company website I designed and built, presenting the company&apos;s services and fleet with a clear path for customers to get in touch and book.
                </p>
              </div>
            </div>

            <div className="p-6 rounded-2xl glass-card border border-slate-200/90 dark:border-white/10 shadow-sm flex flex-col justify-between">
              <div>
                <ScreenshotSlot
                  filePath={ROYAL_SCREENSHOT_PATH}
                  alt="Royal Twelve Limo website with online booking request, built by AI by Faraz"
                  expectedLocation="public/images/royal-twelve-limo-website.webp"
                />
                <p className="text-base text-slate-900 dark:text-white font-semibold mb-2">
                  <strong>Royal Twelve Limo</strong> —{" "}
                  <a
                    href="https://royaltwelvelimo.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-600 dark:text-purple-400 hover:underline inline-flex items-center gap-1"
                  >
                    <span>royaltwelvelimo.com</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </p>
                <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
                  A limo company website I designed and built for a Greater Toronto Area operator, with service information and an online booking request flow so customers can send trip details without calling first.
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm font-medium text-slate-700 dark:text-gray-300">
            Both sites are live — open them and judge the work yourself.
          </p>
        </section>

        {/* Section: How it works */}
        <section className="mb-16">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
            How it works
          </h2>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((step) => (
              <li
                key={step.num}
                className="p-6 rounded-2xl glass-card border border-slate-200/90 dark:border-white/10 shadow-sm"
              >
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-500/30 text-xs font-bold text-purple-700 dark:text-purple-300 mb-3">
                  {step.num}
                </span>
                <p className="text-sm text-slate-700 dark:text-gray-300 leading-relaxed">
                  <strong className="text-slate-900 dark:text-white block mb-1">
                    {step.title}
                  </strong>
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Section: Frequently asked questions */}
        <section className="mb-16">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
            Frequently asked questions
          </h2>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl glass-card border border-slate-200/90 dark:border-white/10 shadow-sm"
              >
                <h3 className="font-heading text-base font-bold text-slate-900 dark:text-white mb-2">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-600 dark:text-gray-400 leading-relaxed">
                  {faq.hasAgentLink ? (
                    <>
                      An AI agent can answer common questions about your fleet and service area and collect booking details while you are driving or off duty. See my{" "}
                      <Link
                        href="/services/ai-agents"
                        className="font-semibold text-purple-600 dark:text-purple-400 underline underline-offset-4 hover:text-purple-800 dark:hover:text-purple-300 transition-colors"
                      >
                        AI agent development
                      </Link>{" "}
                      page, or ask me on WhatsApp.
                    </>
                  ) : (
                    faq.answer
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section: Get your limo website built */}
        <section className="rounded-3xl p-8 sm:p-12 glass-card border border-purple-200 dark:border-purple-500/40 relative overflow-hidden shadow-lg">
          <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mb-3">
            Get your limo website built
          </h2>
          <p className="text-sm sm:text-base text-slate-700 dark:text-gray-300 max-w-2xl mb-6 leading-relaxed">
            Need a website that takes quote requests while you are on the road? Message me your city, fleet, and how customers book today, and I will reply with next steps.
          </p>

          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-gray-300 mb-8">
            <li className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                <strong>WhatsApp:</strong>{" "}
                <a
                  href="https://wa.me/14374348789"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                >
                  +1 437 434 8789
                </a>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <span>
                <strong>Contact form:</strong>{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-purple-600 dark:text-purple-400 hover:underline"
                >
                  /contact
                </Link>
              </span>
            </li>
            <li className="text-slate-600 dark:text-gray-400">
              See more of my work:{" "}
              <Link
                href="/portfolio"
                className="font-semibold text-purple-600 dark:text-purple-400 hover:underline"
              >
                /portfolio
              </Link>{" "}
              · All services:{" "}
              <Link
                href="/services"
                className="font-semibold text-purple-600 dark:text-purple-400 hover:underline"
              >
                /services
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
