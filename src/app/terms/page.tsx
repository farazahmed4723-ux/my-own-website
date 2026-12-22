import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { BUSINESS } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms & Conditions",
  description:
    "Service scope, written quote policy, AI assistant disclaimer, and proposal terms for AI by Faraz in Toronto.",
  path: "/terms",
});

export default function TermsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" },
  ]);

  return (
    <div className="surface-paper py-12 sm:py-16 px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="max-w-3xl mx-auto">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted mb-4 flex items-center gap-2">
          <Link href="/" className="hover:text-cobalt">Home</Link>
          <span>/</span>
          <span className="text-ink font-semibold">Terms &amp; Conditions</span>
        </nav>

        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink mb-2">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-muted pb-6 mb-8 border-b border-line">
          Operated by {BUSINESS.founder} ({BUSINESS.brand}, Toronto, Ontario, Canada)
        </p>

        <div className="space-y-8 text-base text-ink/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              1. Service area and written proposals
            </h2>
            <p>
              {BUSINESS.brand}, operated by {BUSINESS.founder} in Toronto, Ontario, serves businesses across the Greater Toronto Area (including Mississauga) and clients worldwide. No prices are published on this website; every project, care plan, or AI Front Desk setup is scoped, priced, and agreed individually in a written proposal before work begins.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              2. AI assistant and example disclaimers
            </h2>
            <p>
              The chat feature on this website is an automated AI assistant, not {BUSINESS.founder} and not a human staff member. Website previews and example conversations on this site are illustrative demonstrations only. The AI assistant cannot issue binding quotes, confirm appointments, provide medical/legal advice, or create obligations on behalf of {BUSINESS.brand}.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              3. AI Front Desk service guarantee (subject to written proposal)
            </h2>
            <p>
              Where expressly included in an executed written proposal for an eligible AI Front Desk setup, any performance or fee-waiver terms (including eligibility, how bookings recorded through the system are counted, go-live start date, and third-party telecom/ad exclusions) are governed solely by that signed written proposal.
              {/* [OWNER LEGAL REVIEW REQUIRED: Confirm final 60-day / 5-booking guarantee eligibility, fee waiver scope, and cancellation notice wording with Faraz before launch.] */}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              4. Ownership, cancellation, and third-party platforms
            </h2>
            <p>
              Code ownership, delivery milestones, revision rounds, ongoing support, and cancellation notice periods are stated clearly in writing in each client&apos;s project proposal prior to starting. {BUSINESS.brand} is not responsible for outages or policy changes caused by third-party hosting, telecom carriers, search engines, or external API providers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              5. Contact
            </h2>
            <p>
              Questions about these terms or a written proposal can be sent to{" "}
              <a href={`mailto:${BUSINESS.email}`} className="text-cobalt font-semibold underline underline-offset-2">
                {BUSINESS.email}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
