import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { CheckCircle2, Clock, ArrowRight, ExternalLink } from "lucide-react";
import CalendarEmbed from "@/components/CalendarEmbed";
import { verifyApprovedLeadAccess } from "@/lib/lead-gate";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPageMetadata({
  title: "Request Status",
  description: "Private enquiry review status for AI by Faraz.",
  path: "/thank-you",
  noIndex: true,
});

/**
 * Server-verified Thank-You & Approval Exchange Page.
 * - NEVER grants calendar or WhatsApp access from unverified query params (?trade=&need=).
 * - Requires a valid, server-verified, non-expired owner-approved reference & token.
 * - Never exposes raw phone numbers in public source or client JS bundles.
 */
export default async function ThankYouPage({
  searchParams,
}: {
  searchParams?: { ref?: string; token?: string };
}) {
  const ref = searchParams?.ref || "";
  const token = searchParams?.token || "";

  const access =
    ref && token
      ? await verifyApprovedLeadAccess(ref, token)
      : { approved: false, reason: "An owner-approved invitation link is required to schedule a call." };

  if (!access.approved || !access.lead) {
    return (
      <div className="surface-paper py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="surface-card p-6 sm:p-8 space-y-4">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-cobalt shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-2">
                <p className="afb-label">Private review gate</p>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
                  Requests are reviewed before scheduling opens
                </h1>
                <p className="text-base text-muted leading-relaxed max-w-[60ch]">
                  {access.reason} Faraz reviews verified project enquiries personally before sending a one-time scheduling or WhatsApp link.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/contact" className="btn-primary text-sm">
                <span>Submit or verify an enquiry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/portfolio" className="btn-secondary text-sm">
                <span>Browse client work</span>
              </Link>
              <Link href="/guides" className="btn-secondary text-sm">
                <span>Read owner guides</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { lead } = access;
  const needLabel = lead.services.join(" + ") || "your project";

  return (
    <div className="surface-paper py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-10">
        <div className="surface-band border border-cobalt/30 rounded-[16px] p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-cobalt shrink-0 mt-1" aria-hidden="true" />
            <div>
              <p className="afb-label mb-1">Approved · Reference {lead.referenceCode}</p>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-2">
                Your enquiry for {needLabel} is approved
              </h1>
              <p className="text-base text-muted max-w-[60ch]">
                Faraz has reviewed your {lead.trade} enquiry. Pick a time below (America/Toronto time) or open the editable WhatsApp message draft if you prefer to message directly.
              </p>
            </div>
          </div>
        </div>

        {/* 1. Approved Calendar Booking (only rendered after server approval) */}
        <section>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-ink mb-4">
            1. Pick a time for your discovery call
          </h2>
          <CalendarEmbed
            trade={lead.trade}
            need={needLabel}
            bookingUrlOverride={lead.bookingUrl}
          />
        </section>

        {/* 2. Deliberate Editable WhatsApp Draft (server-built ONLY after approval) */}
        {lead.whatsappDraftUrl && (
          <section className="surface-card p-6 space-y-3">
            <h2 className="font-heading text-xl font-bold text-ink">
              2. Or message Faraz on WhatsApp
            </h2>
            <p className="text-sm text-muted max-w-[60ch]">
              Nothing is sent automatically. Clicking below opens WhatsApp with an editable draft you can review before sending:
            </p>
            <p className="text-sm surface-band border border-line rounded-[10px] p-3 text-ink italic">
              &ldquo;{lead.whatsappDraftMessage}&rdquo;
            </p>
            <a
              href={lead.whatsappDraftUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex text-sm"
            >
              <span>Open editable WhatsApp draft</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </section>
        )}

        <section className="surface-band border border-line rounded-[14px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="afb-label mb-1">While you prepare</p>
            <h2 className="font-heading text-lg font-bold text-ink">
              Browse real client work or owner guides
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/portfolio" className="btn-secondary text-sm">
              <span>See client work</span>
            </Link>
            <Link href="/guides" className="btn-primary text-sm">
              <span>Owner guides</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
