import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { Check, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";
import BookingForm from "@/components/BookingForm";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Book a Free Call | AI by Faraz",
  description:
    "Book a free discovery call with Faraz Ahmed in Toronto for an AI Front Desk or business website. Clear written quote and timeline, no obligation.",
  path: "/contact",
});

export default function ContactPage({
  searchParams,
}: {
  searchParams?: {
    trade?: string;
    service?: string;
    need?: string;
    channel?: string;
    sample?: string;
  };
}) {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Book a free call", path: "/contact" },
  ]);

  const initialTrade = searchParams?.trade || "";
  const initialService = searchParams?.service || searchParams?.need || "";
  const isWhatsApp = searchParams?.channel === "whatsapp";
  const initialSample = searchParams?.sample || "";

  return (
    <div className="surface-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section
        data-surface="light"
        className="surface-band py-12 sm:py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1200px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt underline-offset-4 hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">Book a free call</span>
          </nav>

          <p className="afb-label mb-3">AI by Faraz · Toronto</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-ink leading-[1.08] max-w-[24ch] mb-4">
            Tell me about your business and what you need
          </h1>
          <p className="text-muted text-base sm:text-lg max-w-[64ch] leading-relaxed">
            Two short steps — choose the services you need, tell me your business type, then share your name and email or phone. Faraz reviews every request personally before sending a booking invite or WhatsApp access.
          </p>
        </div>
      </section>

      <section data-surface="light" className="py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Single Two-Step Qualified Contact Form (no pre-approval calendar embed) */}
          <div className="lg:col-span-7">
            <BookingForm
              defaultTrade={initialTrade}
              defaultService={initialService}
              defaultWhatsApp={isWhatsApp}
              defaultSampleRef={initialSample}
              sourcePage="/contact"
            />
          </div>

          {/* Right: Owner Review Process & Direct Public Written Links */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="surface-card p-6 space-y-4">
              <h2 className="font-heading text-xl font-bold text-ink">
                How requests are reviewed
              </h2>
              <ul className="space-y-3 text-sm text-muted">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-ink">Owner review first:</strong> Requests go into a private queue so Faraz can confirm scope before opening calendar slots or WhatsApp.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-ink">Clear written proposal:</strong> Scope, timeline, and exact cost in writing before you decide. No public prices and no hidden fees.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-cobalt shrink-0 mt-1" aria-hidden="true" />
                  <span>
                    <strong className="text-ink">Direct with Faraz:</strong> No account managers or hand-offs. The person reviewing your request builds your project.
                  </span>
                </li>
              </ul>

              <div className="pt-4 border-t border-line space-y-2.5 text-sm text-muted">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                  <span>15-minute discovery calls in America/Toronto by invitation</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                  <span>Free discovery call · Clear written quote · No obligation</span>
                </div>
              </div>
            </div>

            <div className="surface-card p-6 space-y-3">
              <h2 className="font-heading text-lg font-bold text-ink">
                Prefer to write directly?
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                For written enquiries outside the booking flow, email{" "}
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="text-cobalt font-semibold underline underline-offset-2"
                >
                  {BUSINESS.email}
                </a>{" "}
                or connect on public profiles:
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-sm font-semibold">
                <a
                  href={BUSINESS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cobalt underline underline-offset-4 min-h-[44px]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={BUSINESS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-cobalt underline underline-offset-4 min-h-[44px]"
                >
                  <span>Instagram @aibyfaraz</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="text-sm text-muted">
              Exploring first? See{" "}
              <Link
                href="/ai-front-desk"
                className="text-cobalt font-semibold underline underline-offset-2"
              >
                how the AI Front Desk works
              </Link>
              ,{" "}
              <Link
                href="/video-editing"
                className="text-cobalt font-semibold underline underline-offset-2"
              >
                video editing samples
              </Link>
              , or{" "}
              <Link
                href="/portfolio"
                className="text-cobalt font-semibold underline underline-offset-2"
              >
                client websites
              </Link>
              .
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
