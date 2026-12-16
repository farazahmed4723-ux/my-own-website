import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { portfolioProjects } from "@/data/portfolio";
import {
  ExternalLink,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Code2,
  CheckCircle2,
} from "lucide-react";

import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  buildPortfolioCollectionJsonLd,
} from "@/lib/seo";
import VideoPortfolioGallery from "@/components/VideoPortfolioGallery";

export const metadata: Metadata = buildPageMetadata({
  title: "Web & AI Portfolio — Real Client Projects",
  description:
    "Explore live client websites built by Toronto web developer Faraz Ahmed, including Next.js apps, WordPress sites and AI chatbots. View work & inquire.",
  path: "/portfolio",
  keywords: [
    "Faraz Ahmed Portfolio",
    "Elite Class Limo Website Developer",
    "Next.js Case Studies",
    "AI Chatbot Portfolio",
  ],
});

export default function PortfolioPage() {
  const realProjects = portfolioProjects.filter((p) => p.isRealClient);
  const conceptProjects = portfolioProjects.filter((p) => !p.isRealClient);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ]);
  const portfolioJsonLd = buildPortfolioCollectionJsonLd();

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioJsonLd) }}
      />
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
          <Link href="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-600 dark:text-gray-300">Portfolio</span>
        </div>

        {/* Header */}
        <div className="max-w-3xl mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Proven Engineering</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
            Client Work & <span className="gradient-text-purple">Digital Platforms</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-gray-300 leading-relaxed">
            Authentic client websites and specialized engineering deliverables completed by Faraz Ahmed, featuring luxury design aesthetics, mobile responsiveness, and high-performance code.
          </p>
        </div>

        {/* Section 1: Real Client Projects */}
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <ShieldCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
            <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              Verified Client Deployments
            </h2>
          </div>

          <div className="space-y-12">
            {realProjects.map((project) => (
              <div
                key={project.id}
                data-cursor="portfolio"
                className="rounded-3xl glass-card border border-purple-200 dark:border-purple-500/30 overflow-hidden shadow-xl dark:shadow-2xl shadow-slate-200/50 dark:shadow-purple-950/20 hover:border-purple-400/60 dark:hover:border-purple-400/50 transition-colors"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 p-6 sm:p-10 lg:p-12 items-center">
                    {/* Left: Real Website Screenshot or Video Showcase */}
                  <div className="dark-preserve lg:col-span-7 relative rounded-2xl overflow-hidden aspect-[16/10] border border-slate-200 dark:border-white/10 bg-black/60 shadow-xl group">
                    {project.videoUrl ? (
                      <video
                        src={project.videoUrl}
                        poster={project.image}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-contain bg-[#070A1A] relative z-20"
                      />
                    ) : (
                      <Image
                        src={project.image}
                        alt={`${project.title} Screenshot`}
                        fill
                        className="object-cover group-hover:scale-103 transition-transform duration-700"
                        priority
                      />
                    )}
                    <div className="absolute top-4 left-4 z-30 pointer-events-none flex items-center gap-2">
                      <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold backdrop-blur-md flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{project.statusBadge}</span>
                      </span>
                    </div>
                  </div>

                  {/* Right: Project Information */}
                  <div className="lg:col-span-5 flex flex-col justify-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2">
                      {project.category}
                    </span>
                    <h3 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white mb-3">
                      {project.title}
                    </h3>

                    <div className="flex flex-col gap-1 text-xs text-slate-600 dark:text-gray-400 mb-5 pb-4 border-b border-slate-200 dark:border-white/10">
                      <div>Lead Developer: <span className="text-slate-900 dark:text-white font-medium">{project.developer}</span></div>
                      <div>Engagement: <span className="text-slate-700 dark:text-gray-300">{project.projectType}</span></div>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-gray-300 leading-relaxed mb-6">
                      {project.description}
                    </p>

                    {/* Highlights */}
                    <div className="space-y-2 mb-6">
                      {project.highlights.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-xs text-slate-700 dark:text-gray-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-2 mb-8">
                      {project.technologies.map((tech, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-md bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-gray-300 font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    {/* Live Button */}
                    {project.liveUrl && (
                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          id={`portfolio-visit-live-${project.slug}`}
                          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white text-sm font-semibold shadow-[0_0_20px_rgba(139,92,246,0.5)] hover:scale-105 transition-all"
                        >
                          <span>Visit Live Website</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        {project.slug === "royal-twelve-limo" && (
                          <Link
                            href="/services/limo-website-development"
                            className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-200 hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-purple-300 text-sm font-semibold transition-all"
                          >
                            <span>See how I build limo websites</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 1B: Dedicated Video Editing & Motion Graphics Gallery */}
        <div className="mb-20" id="video-editing-portfolio">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                Creative Post-Production & Reels
              </span>
              <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white mt-1">
                Featured Video Editing &amp; Viral Reels
              </h2>
            </div>
            <Link
              href="/video-editing"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white text-xs font-bold hover:scale-105 transition-all shadow-md shadow-purple-900/30 w-fit"
            >
              <span>View Full Video Editing Showcase &amp; Packages</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <VideoPortfolioGallery />
        </div>

        {/* Section 2: Clearly Labeled Concept Prototypes */}
        <div className="mb-20">
          <div className="mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
              Architectural Explorations
            </span>
            <h2 className="font-heading text-2xl font-bold text-slate-900 dark:text-white mt-1">
              Engineering Prototypes & Concepts
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-2 max-w-2xl">
              These entries represent specialized architecture studies, UI explorations, and experimental AI agent pipelines built to test emerging technologies.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {conceptProjects.map((concept) => (
              <div
                key={concept.id}
                className="rounded-2xl p-6 glass-card border border-slate-200/90 dark:border-white/10 flex flex-col justify-between hover:border-purple-500/40 transition-all duration-300 shadow-sm"
              >
                <div>
                  <div className="dark-preserve relative rounded-xl overflow-hidden aspect-[16/10] mb-5 border border-slate-200 dark:border-white/10 bg-black/40">
                    <Image
                      src={concept.image}
                      alt={concept.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-400/40 text-indigo-300 text-[10px] font-semibold backdrop-blur-md">
                        {concept.statusBadge}
                      </span>
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    {concept.category}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white mt-1 mb-2">
                    {concept.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed mb-4">
                    {concept.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {concept.technologies.map((t, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-slate-600 dark:text-gray-400 font-medium"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] text-[11px] text-slate-500 dark:text-gray-400 flex items-center justify-between">
                  <span>Author: {concept.developer}</span>
                  <span className="text-purple-600 dark:text-purple-400 font-medium">Research & Design</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inquire CTA */}
        <div className="p-8 sm:p-12 rounded-3xl glass-card border border-purple-200 dark:border-purple-500/30 text-center shadow-lg">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3">
            Have a project you want engineered to this standard?
          </h2>
          <p className="text-sm text-slate-600 dark:text-gray-300 max-w-xl mx-auto mb-8">
            Tell Faraz about your brand, requirements, and timeline. Get an honest appraisal and transparent roadmap.
          </p>
          <Link
            href="/contact"
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#A855F7] text-white font-semibold text-sm shadow-[0_0_20px_rgba(139,92,246,0.5)] hover:scale-105 transition-all inline-flex items-center gap-2"
          >
            <span>Start A Project Inquiry</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
