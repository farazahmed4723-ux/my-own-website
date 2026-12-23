import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { ArrowLeft, ArrowRight, Check, ExternalLink } from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import ReviewExcerptsBlock from "@/components/ReviewExcerptsBlock";
import WhatsAppButton from "@/components/WhatsAppButton";
import CaseStudyTracker from "@/components/CaseStudyTracker";
import { buildBreadcrumbJsonLd, buildCaseStudyJsonLd, buildPageMetadata } from "@/lib/seo";

interface CaseStudyPageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return portfolioProjects
    .filter((p) => p.isRealClient)
    .map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: CaseStudyPageProps): Promise<Metadata> {
  const project = portfolioProjects.find((p) => p.slug === params.slug && p.isRealClient);
  if (!project) return { title: "Project Not Found" };

  return buildPageMetadata({
    title: `${project.title} — Client Case Study`,
    description: `${project.description} Built by Faraz Ahmed at AI by Faraz in Toronto.`,
    path: `/portfolio/${project.slug}`,
    ogImage: {
      url: project.image,
      width: 1200,
      height: 675,
      alt: `${project.title} — Website Built by AI by Faraz`,
    },
  });
}

export default function CaseStudyDetailPage({ params }: CaseStudyPageProps) {
  const project = portfolioProjects.find((p) => p.slug === params.slug && p.isRealClient);
  if (!project) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Work", path: "/portfolio" },
    { name: project.title, path: `/portfolio/${project.slug}` },
  ]);

  const creativeWorkJsonLd = buildCaseStudyJsonLd(project);

  const tradeHint =
    project.slug.includes("limo")
      ? "limo"
      : project.slug.includes("trucking")
      ? "trucking"
      : project.slug.includes("tabreed")
      ? "hvac"
      : "other";

  const relatedIndustryLabel =
    project.industryHref === "/services/limo-website-development"
      ? "Limo website development"
      : project.industryHref === "/industries/trucking"
      ? "Trucking & Logistics solutions"
      : project.industryHref === "/industries/hvac"
      ? "AI receptionist for HVAC companies"
      : "Website development in Toronto";

  return (
    <div className="bg-white">
      <CaseStudyTracker slug={project.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />

      {/* Header */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 bg-band border-b border-line">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5 text-xs font-medium text-muted">
            <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-teal font-semibold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All client work</span>
            </Link>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2">
              <Link href="/" className="hover:text-teal">Home</Link>
              <span>/</span>
              <Link href="/portfolio" className="hover:text-teal">Work</Link>
              <span>/</span>
              <span className="text-navy">{project.title}</span>
            </nav>
          </div>

          <p className="eyebrow mb-2">{project.category}</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[44px] font-bold text-navy leading-tight mb-4">
            {project.title} — {project.projectType}
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] leading-relaxed mb-6">
            {project.description}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm"
              >
                <span>Visit live website</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
            <Link href={project.industryHref} className="btn-secondary text-sm">
              <span>{relatedIndustryLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Browser-Frame Screenshot */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-5xl mx-auto">
          <div className="border border-line rounded-card overflow-hidden bg-band">
            <div className="px-4 py-2.5 bg-band border-b border-line flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="w-2.5 h-2.5 rounded-full bg-line" />
              <span className="ml-2 text-xs font-mono text-muted">
                {project.liveUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </span>
            </div>
            <div className="relative aspect-[16/10] bg-white">
              <Image
                src={project.image}
                alt={`${project.title} website screenshot built by AI by Faraz`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 980px"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Case Study Structure: Background -> Challenge -> Requirements -> Solution -> Experience -> Functional Result */}
      <section className="py-16 px-4 sm:px-6 border-b border-line">
        <div className="max-w-4xl mx-auto space-y-10">
          <div>
            <p className="eyebrow mb-2">1. Client background</p>
            <h2 className="font-heading text-2xl font-bold text-navy mb-3">
              About {project.title}
            </h2>
            <p className="text-base text-muted leading-relaxed max-w-[66ch]">
              {project.clientBackground}
            </p>
          </div>

          <div>
            <p className="eyebrow mb-2">2. Business challenge &amp; requirements</p>
            <h2 className="font-heading text-2xl font-bold text-navy mb-3">
              What the business needed fixed
            </h2>
            <p className="text-base text-muted leading-relaxed max-w-[66ch] mb-4">
              {project.problem}
            </p>
            <ul className="space-y-2">
              {project.projectRequirements.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-navy">
                  <Check className="w-4 h-4 text-teal shrink-0 mt-1" aria-hidden="true" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-2">3. Solution implemented &amp; deliverables</p>
            <h2 className="font-heading text-2xl font-bold text-navy mb-4">
              Actual features delivered
            </h2>
            <p className="text-base text-muted leading-relaxed max-w-[66ch] mb-5">
              {project.description}
            </p>
            <ul className="space-y-2.5">
              {project.highlights.map((item, idx) => (
                <li key={idx} className="editorial-card p-4 flex items-start gap-3 text-sm sm:text-base text-navy">
                  <Check className="w-5 h-5 text-teal shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted mt-4">
              Tools used: {project.technologies.join(" · ")}
            </p>
          </div>

          <div>
            <p className="eyebrow mb-2">4. Desktop &amp; mobile experience</p>
            <h2 className="font-heading text-2xl font-bold text-navy mb-3">
              Built for real buyers on phones and desktops
            </h2>
            <p className="text-base text-muted leading-relaxed max-w-[66ch]">
              {project.desktopMobileExperience}
            </p>
          </div>

          <div>
            <p className="eyebrow mb-2">5. Functional improvements</p>
            <h2 className="font-heading text-2xl font-bold text-navy mb-3">
              What changed in practice
            </h2>
            <p className="text-base text-navy leading-relaxed max-w-[66ch] bg-band border border-line rounded-card p-6">
              {project.whatChanged}
            </p>
          </div>

          {/* Related Services & Industry */}
          <div className="pt-2 border-t border-line space-y-3">
            <h2 className="font-heading text-lg font-bold text-navy">
              Related services delivered
            </h2>
            <div className="flex flex-wrap gap-3">
              {project.relatedServices.map((svc) => (
                <Link
                  key={svc.href}
                  href={svc.href}
                  className="btn-secondary !min-h-[44px] !px-4 !text-sm"
                >
                  <span>{svc.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>

          {/* Review Excerpt Slot */}
          <div className="pt-4">
            <ReviewExcerptsBlock variant="on-light" heading="Client reviews on Google" />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-navy text-white py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-[54ch]">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">
              Want a similar build for your business?
            </h2>
            <p className="text-sm sm:text-base text-white/80">
              Every project is quoted clearly in writing after a short discovery call — no public price lists, no hidden fees.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href={`/contact?trade=${encodeURIComponent(tradeHint)}`} className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              tradeOverride={tradeHint}
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
