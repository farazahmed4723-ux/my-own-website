import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import { BUSINESS } from "@/lib/site-config";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How AI by Faraz (Faraz Ahmed, Toronto) collects, verifies, stores, and protects enquiry, calculator, chat, and analytics data under Canadian privacy and CASL principles.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy" },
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
          <span className="text-ink font-semibold">Privacy Policy</span>
        </nav>

        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-ink mb-2">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted pb-6 mb-8 border-b border-line">
          Operated by {BUSINESS.founder} ({BUSINESS.brand}, Toronto, Ontario, Canada)
        </p>

        <div className="space-y-8 text-base text-ink/90 leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              1. Who we are
            </h2>
            <p>
              {BUSINESS.brand} ({BUSINESS.website}) is operated by {BUSINESS.founder} in Toronto, Ontario, Canada. For privacy questions, access requests, or data deletion requests, email{" "}
              <a href={`mailto:${BUSINESS.email}`} className="text-cobalt font-semibold underline underline-offset-2">
                {BUSINESS.email}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              2. What information we collect and why
            </h2>
            <ul className="list-disc pl-5 space-y-2 text-muted">
              <li>
                <strong className="text-ink">Qualified booking &amp; quote requests:</strong> Your selected services, business type, purpose, timeframe, name, and either your email address or phone number, plus the page submitted from. Used only to verify your contact via single-use code, review your enquiry, and respond or issue an approved scheduling link.
              </li>
              <li>
                <strong className="text-ink">Missed-call calculator &amp; checklist:</strong> Viewing the calculator estimate requires no personal data. If you choose to request an estimate copy or unlock the contractor checklist, we collect your email address solely to fulfil that request.
              </li>
              <li>
                <strong className="text-ink">AI website chat:</strong> Messages you enter and your chosen service/trade context so the assistant can answer from published site information. Please do not enter medical, clinical, payment, or sensitive personal information in chat.
              </li>
              <li>
                <strong className="text-ink">Optional marketing consent (CASL):</strong> Always separate and unchecked by default. If you affirmatively opt in to occasional tips, we store a server-generated consent record (consent version, timestamp, source page, and exact wording shown). You may unsubscribe at any time by replying &ldquo;unsubscribe&rdquo; or emailing {BUSINESS.email}. We never use purchased contact lists.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              3. Service providers and processors
            </h2>
            <p>Depending on configured integrations, this website uses only the following service providers:</p>
            <ul className="list-disc pl-5 space-y-1.5 text-muted">
              <li><strong className="text-ink">Hosting &amp; server runtime:</strong> Vercel.</li>
              <li><strong className="text-ink">Lead &amp; chat database:</strong> Supabase (PostgreSQL) and, when configured, an owner-controlled lead webhook.</li>
              <li><strong className="text-ink">Spam &amp; bot verification:</strong> Cloudflare Turnstile alongside server-side rate limits and honeypot checks.</li>
              <li><strong className="text-ink">Transactional verification &amp; owner email/SMS delivery:</strong> Web3Forms (owner enquiry email delivery), Resend (email), and Twilio (SMS OTP), when configured.</li>
              <li><strong className="text-ink">Calendar scheduling:</strong> Cal.com or Calendly, only after owner approval of your enquiry.</li>
              <li><strong className="text-ink">AI chat model provider:</strong> Google Gemini, OpenAI, or Anthropic, depending on configured server provider.</li>
              <li><strong className="text-ink">Analytics (opt-in only):</strong> Google Analytics 4 (GA4) and, if configured, Microsoft Clarity with form masking and admin/login/contact route exclusions. Analytics scripts load only after you click &ldquo;Accept analytics&rdquo; and can be withdrawn anytime via &ldquo;Cookie preferences&rdquo; in the footer. No names, emails, phone numbers, or form text are sent to analytics.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              4. Retention, deletion, and never selling your data
            </h2>
            <p>
              We never sell, rent, or trade your personal information. Enquiry records are retained only {BUSINESS.proposedRetentionLabel}. Single-use verification codes are stored strictly as cryptographic hashes and expire automatically after 10 minutes.
              {/* [OWNER & PRIVACY COUNSEL REVIEW REQUIRED: Confirm exact automated retention schedule before publishing a fixed retention period.] */}
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-xl font-bold text-ink">
              5. Your choices, access, and withdrawal of consent
            </h2>
            <p>
              You can decline or withdraw analytics consent at any time using &ldquo;Cookie preferences&rdquo; in the site footer without losing access to any page or form. To request access, correction, suppression from follow-ups, or deletion of your enquiry record, email{" "}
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
