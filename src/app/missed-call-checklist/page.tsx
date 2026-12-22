import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import LeadMagnetBox from "@/components/LeadMagnetBox";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Missed-Call Leak Checklist for GTA Contractors",
  description:
    "Free one-page Missed-Call Leak Checklist for Toronto & GTA home-service contractors. Spot where calls and website quote requests slip away.",
  path: "/missed-call-checklist",
});

export default function MissedCallChecklistPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: "Missed-Call Leak Checklist", path: "/missed-call-checklist" },
  ]);

  return (
    <div className="bg-white py-12 sm:py-16 px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-4xl mx-auto space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted flex items-center gap-2">
          <Link href="/" className="hover:text-teal">Home</Link>
          <span>/</span>
          <Link href="/guides" className="hover:text-teal">Guides</Link>
          <span>/</span>
          <span className="text-navy">Missed-Call Leak Checklist</span>
        </nav>

        <div>
          <p className="eyebrow mb-2">Free contractor audit</p>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy leading-tight mb-3">
            Missed-Call Leak Checklist — for GTA contractors
          </h1>
          <p className="text-base text-muted max-w-[62ch]">
            Home-service businesses miss roughly 14–27% of incoming calls (CallRail 2025 / Invoca research). Use this 5-minute checklist to find where inquiries drop off on your phone line and website.
          </p>
        </div>

        <LeadMagnetBox sourcePage="/missed-call-checklist" />
      </div>
    </div>
  );
}
