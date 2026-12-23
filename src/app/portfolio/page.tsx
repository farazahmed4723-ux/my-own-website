import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import ReviewExcerptsBlock from "@/components/ReviewExcerptsBlock";
import WhatsAppButton from "@/components/WhatsAppButton";
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildPortfolioCollectionJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Client Work & Live Websites Toronto",
  description:
    "Real client websites and AI booking tools built by Faraz Ahmed in Toronto: Elite Class Limo, Royal Twelve Limo, STN Trucking, and Tabreed.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  const realProjects = portfolioProjects.filter((p) => p.isRealClient);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Work", path: "/portfolio" },
  ]);
  const portfolioJsonLd = buildPortfolioCollectionJsonLd();

  return (
    <div className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioJsonLd) }}
      />

      {/* Header */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-6xl mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted mb-4 flex items-center gap-2">
            <Link href="/" className="hover:text-teal">Home</Link>
            <span>/</span>
            <span className="text-navy">Client work</span>
          </nav>

          <p className="eyebrow mb-3">Real client projects</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight max-w-[24ch] mb-4">
            Live websites built for real service businesses
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch]">
            Every project below is a real client site built directly by Faraz Ahmed. Open the live sites on your phone to check the speed, structure, and booking flow yourself.
          </p>
        </div>
      </section>

      {/* Real Client Projects */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-6xl mx-auto space-y-12">
          {realProjects.map((project) => (
            <article
              key={project.id}
              id={project.slug}
              className="editorial-card overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 items-start">
                {/* Browser Frame Screenshot */}
                <div className="lg:col-span-6 border border-line rounded-card overflow-hidden bg-band">
                  <div className="px-3.5 py-2 bg-band border-b border-line flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                    <span className="ml-2 text-xs font-mono text-muted truncate">
                      {project.liveUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                    </span>
                  </div>
                  <div className="relative aspect-[16/10] bg-white">
                    <Image
                      src={project.image}
                      alt={`${project.title} — live client website built by AI by Faraz`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="object-cover object-top"
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="eyebrow">{project.category}</span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-btn bg-teal-soft text-teal">
                      {project.statusBadge}
                    </span>
                  </div>

                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
                    {project.title}
                  </h2>

                  <div className="space-y-3 text-sm sm:text-base text-muted leading-relaxed">
                    <p>
                      <strong className="text-navy">The problem:</strong> {project.problem}
                    </p>
                    <p>
                      <strong className="text-navy">What I built:</strong> {project.description}
                    </p>
                    <p>
                      <strong className="text-navy">What changed:</strong> {project.whatChanged}
                    </p>
                  </div>

                  <ul className="space-y-1.5 pt-2">
                    {project.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-navy">
                        <Check className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="text-xs font-semibold px-2.5 py-1 rounded-full bg-band text-navy border border-line"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    <Link
                      href={`/portfolio/${project.slug}`}
                      className="btn-primary text-sm"
                    >
                      <span>Read case study</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary text-sm"
                      >
                        <span>Visit live website</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                    {project.slug === "royal-twelve-limo" ? (
                      <Link
                        href="/services/limo-website-development"
                        className="text-sm font-semibold text-teal hover:underline"
                      >
                        See how I build limo websites →
                      </Link>
                    ) : (
                      <Link href={project.industryHref} className="text-sm font-semibold text-teal hover:underline">
                        Related industry →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Google Reviews Band */}
      <section className="py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-6xl mx-auto">
          <ReviewExcerptsBlock variant="on-light" heading="Client reviews on Google" />
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              Want a website or AI Front Desk built to this standard?
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-[54ch]">
              Tell me your trade and what you need. Every project is quoted clearly in writing after a short free discovery call.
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
