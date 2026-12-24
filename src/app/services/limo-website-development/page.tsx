import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import {
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
  SITE_URL,
} from "@/lib/seo";
import WhatsAppButton from "@/components/WhatsAppButton";

const PAGE_PATH = "/services/limo-website-development";
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

export const metadata: Metadata = buildPageMetadata({
  title: "Limo Website Development",
  description:
    "B2B chauffeur and limo booking website developer for limousine companies in Toronto, Canada and the US: online quote requests, fleet pages, and AI Front Desk support.",
  path: PAGE_PATH,
  ogImage: {
    url: "/images/royal-twelve-limo-website.webp",
    width: 1200,
    height: 675,
    alt: "Royal Twelve Limo — Chauffeur Website Built by AI by Faraz",
  },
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
    title: "Missed calls while behind the wheel.",
    desc: "Without after-hours quote capture or missed-call text-back, late-night airport inquiries call the next chauffeur.",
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
    desc: "Fast loading, large tap targets, and one-tap quote and WhatsApp buttons — mobile is where the bookings are.",
  },
  {
    title: "Trust basics, done honestly.",
    desc: "Real fleet photos, service areas, clear contact options on every page, and clear information about how booking works. No fake reviews, no invented claims.",
  },
  {
    title: "AI Front Desk ready.",
    desc: "Pair your site with missed-call text-back, 24/7 AI website chat that takes trip details while you are driving, and automatic Google review requests after completed rides.",
  },
];

const steps = [
  {
    num: "1",
    title: "Free discovery call",
    desc: "Tell me your fleet, service area, and how you take bookings today.",
  },
  {
    num: "2",
    title: "Plan & written quote",
    desc: "I map your pages — home, fleet, services, areas, booking, contact — and send a clear written proposal and timeline.",
  },
  {
    num: "3",
    title: "Build",
    desc: "I design and build the site, load your real fleet photos and details, and set up the quote form so requests reach you directly.",
  },
  {
    num: "4",
    title: "Launch and check",
    desc: "We review the site together on phone and desktop, fix anything you want changed, and publish it on your domain.",
  },
];

const faqs = [
  {
    question: "Do you only work with limo companies in Toronto?",
    answer:
      "No. I work remotely with limo and chauffeur companies across Canada and the United States; planning, design and launch are done online and on WhatsApp.",
  },
  {
    question: "Can customers book and pay on the website?",
    answer:
      "The standard setup is an online quote request: the customer sends trip details, you confirm availability and price, and the booking is final once you reply. If you want a different flow, I build around how you take bookings.",
  },
  {
    question: "How much does a limo website cost?",
    answer:
      "Every project is quoted individually in writing after a short discovery call — no public price list and no hidden fees. Price depends on page count, fleet size, quote forms, and whether you add an AI Front Desk.",
  },
  {
    question: "What do you need from me to start?",
    answer:
      "Your fleet list with photos, the areas you serve, the trips you want more of, and your booking preferences. If photos are not ready, we start with the structure and add real fleet photos before launch.",
  },
  {
    question: "Will the website help me show up on Google?",
    answer:
      "The site is built so Google can understand it: clear titles, fleet and service-area pages around real searches, and fast mobile loading. Ranking takes time and also depends on your Google Business Profile and real reviews — I explain that honestly and never promise a position.",
  },
  {
    question: "What if I also miss calls while driving?",
    answer:
      "You can pair your website with an AI Front Desk: missed calls get an instant text back from your own number, an AI website assistant collects trip details 24/7, and customers receive a neutral, optional invitation to share honest feedback on Google after completed rides.",
  },
];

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
      "Limo websites for chauffeur companies in Canada and the US: online quote requests, fleet pages, mobile-first design, and AI Front Desk integration.",
    url: PAGE_URL,
    provider: { "@id": `${SITE_URL}/#business` },
    areaServed: [
      { "@type": "Country", name: "Canada" },
      { "@type": "Country", name: "United States" },
    ],
    termsOfService: `${SITE_URL}/terms`,
  };

  const faqJsonLd = buildCustomFaqJsonLd(faqs);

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

      {/* Hero */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-teal">Home</Link>
            <span>/</span>
            <Link href="/services" className="hover:text-teal">Services</Link>
            <span>/</span>
            <span className="text-navy">Limo website development</span>
          </nav>

          <p className="eyebrow mb-3">Canada &amp; US chauffeur operators</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-navy leading-tight max-w-[24ch] mb-4">
            Website development for limo &amp; chauffeur companies
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] leading-relaxed mb-4">
            If you run a limousine or chauffeur company in Canada or the United States, your website has one job: turn a visitor who needs a ride into a booking request. I build limo websites with clear fleet pages, simple online quote flows, and optional{" "}
            <Link href="/ai-front-desk?trade=limo" className="text-teal font-semibold underline underline-offset-4">
              AI Front Desk
            </Link>{" "}
            missed-call text-back while you are behind the wheel.
          </p>
          <p className="text-base text-muted max-w-[64ch] mb-7">
            I am Faraz Ahmed, a Toronto-based web developer working across Canada and the US. My live client work includes Elite Class Limo and Royal Twelve Limo.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact?trade=limo&need=Both"
              className="btn-primary"
            >
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="service"
              tradeOverride="limo"
              needOverride="a limo website"
              label="Chat on WhatsApp"
            />
          </div>
        </div>
      </section>

      {/* The problem */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-4">
            The problem with most limo websites
          </h2>
          <p className="text-base text-muted max-w-[64ch] mb-6">
            Many limo companies take every booking by phone — until a customer searches at 11 p.m. for an airport pickup and books with the operator that lets them request a quote online.
          </p>
          <ul className="space-y-3">
            {problems.map((p, idx) => (
              <li key={idx} className="editorial-card p-5 text-sm sm:text-base text-navy leading-relaxed">
                <strong>{p.title}</strong> <span className="text-muted">{p.desc}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What I build */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            What I build for limo companies
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {deliverables.map((item, idx) => (
              <div key={idx} className="editorial-card p-6 flex items-start gap-3">
                <Check className="w-5 h-5 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  <strong className="text-navy">{item.title}</strong> {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent limo work */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            Recent limo website work
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
            <div className="editorial-card overflow-hidden">
              <div className="relative aspect-[16/10] border-b border-line bg-band">
                <Image
                  src="/images/elite-class-limo-website.webp"
                  alt="Elite Class Limo website designed and built by AI by Faraz"
                  fill
                  sizes="(max-width: 768px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <h3 className="font-heading text-lg font-bold text-navy">
                  Elite Class Limo
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  A limo company website presenting services and fleet with a clear path for customers to get in touch and book.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
                  <Link href="/portfolio/elite-class-limo" className="font-semibold text-teal hover:underline">
                    Read case study
                  </Link>
                  <a
                    href="https://eliteclasslimo.ca"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-navy hover:text-teal"
                  >
                    <span>eliteclasslimo.ca</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            <div className="editorial-card overflow-hidden">
              <div className="relative aspect-[16/10] border-b border-line bg-band">
                <Image
                  src="/images/royal-twelve-limo-website.webp"
                  alt="Royal Twelve Limo website with online booking request, built by AI by Faraz"
                  fill
                  sizes="(max-width: 768px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
              <div className="p-6 space-y-2">
                <h3 className="font-heading text-lg font-bold text-navy">
                  Royal Twelve Limo
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  A Greater Toronto Area limo website with service information, online booking request flow, and AI concierge chat so customers can send trip details without calling first.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
                  <Link href="/portfolio/royal-twelve-limo" className="font-semibold text-teal hover:underline">
                    Read case study
                  </Link>
                  <a
                    href="https://royaltwelvelimo.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-navy hover:text-teal"
                  >
                    <span>royaltwelvelimo.com</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
          <p className="text-sm font-medium text-muted">
            Both sites are live — open them and judge the work yourself.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            How it works
          </h2>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((s) => (
              <li key={s.num} className="editorial-card p-5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-btn bg-teal-soft text-teal font-heading font-bold text-sm mb-3">
                  {s.num}
                </span>
                <h3 className="font-heading text-base font-bold text-navy mb-1.5">
                  {s.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-muted mt-6">
            Every limo project is quoted individually in writing after a short discovery call — no public price list and no hidden fees. Price depends on pages, fleet size, booking flows, and whether you include AI Front Desk coverage.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <details key={idx} className="group bg-white border border-line rounded-card p-5 sm:p-6">
                <summary className="font-heading text-base font-bold text-navy cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span className="text-teal font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">+</span>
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
      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3 max-w-[54ch]">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Get your limo website and after-hours quote flow built
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Tell me your city, fleet, and how passengers book today, and I will reply with clear next steps.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-sm">
              <Link href="/ai-front-desk?trade=limo" className="text-white/85 underline underline-offset-4 hover:text-gold">
                AI Front Desk for limos
              </Link>
              <Link href="/services/ai-agents" className="text-white/85 underline underline-offset-4 hover:text-gold">
                AI agent development
              </Link>
              <Link href="/portfolio" className="text-white/85 underline underline-offset-4 hover:text-gold">
                See client work
              </Link>
              <Link href="/services" className="text-white/85 underline underline-offset-4 hover:text-gold">
                All services
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/contact?trade=limo&need=Both" className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              tradeOverride="limo"
              needOverride="a limo website"
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
