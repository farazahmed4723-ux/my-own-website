import React from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import {
  servicesData,
  serviceSeo,
  serviceLocalContent,
  serviceRelatedSlugs,
} from "@/data/services";
import {
  buildBreadcrumbJsonLd,
  buildCustomFaqJsonLd,
  buildPageMetadata,
  buildServiceDetailJsonLd,
  SITE_URL,
} from "@/lib/seo";
import WhatsAppButton from "@/components/WhatsAppButton";
import HomeVideoSection from "@/components/HomeVideoSection";

interface ServicePageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return servicesData
    .filter((service) => service.slug !== "video-editing")
    .map((service) => ({
      slug: service.slug,
    }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  if (params.slug === "video-editing") {
    permanentRedirect("/video-editing");
  }
  const service = servicesData.find((s) => s.slug === params.slug);
  if (!service) return { title: "Service Not Found" };

  const seo = serviceSeo[service.slug];
  return buildPageMetadata({
    title: seo?.title ?? `${service.title}`,
    description:
      seo?.description ??
      `${service.shortDescription} Built directly by Faraz Ahmed in Toronto.`,
    path: `/services/${service.slug}`,
  });
}

export default function ServiceDetailPage({ params }: ServicePageProps) {
  if (params.slug === "video-editing") {
    permanentRedirect("/video-editing");
  }
  const service = servicesData.find((s) => s.slug === params.slug);
  if (!service) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.title, path: `/services/${service.slug}` },
  ]);
  const serviceJsonLd = buildServiceDetailJsonLd(service);
  const local = serviceLocalContent[service.slug];
  const faqJsonLd =
    local && local.faqs.length > 0 ? buildCustomFaqJsonLd(local.faqs) : null;

  const relatedSlugs = serviceRelatedSlugs[service.slug] ?? [
    "website-development",
    "ai-chatbots",
    "seo-performance",
  ];
  const relatedServices = relatedSlugs
    .map((slug) => servicesData.find((s) => s.slug === slug))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  return (
    <div className="surface-paper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      {/* Hero */}
      <section
        data-surface="light"
        className="surface-band py-12 sm:py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-muted mb-4 flex flex-wrap items-center gap-2"
          >
            <Link href="/" className="hover:text-cobalt hover:underline underline-offset-4">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/services" className="hover:text-cobalt hover:underline underline-offset-4">
              Services
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink font-semibold">{service.badge}</span>
          </nav>

          <p className="afb-label mb-3">{service.badge} · Toronto &amp; GTA</p>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-[46px] font-bold text-ink leading-[1.08] max-w-[24ch] mb-4">
            {service.title}
          </h1>
          <p className="text-base sm:text-lg text-muted max-w-[64ch] leading-relaxed mb-7">
            {service.fullDescription}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/contact?service=${encodeURIComponent(service.slug)}`}
              className="btn-primary"
            >
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="service"
              needOverride={service.badge}
              label="Chat on WhatsApp"
            />
            <Link href="/portfolio" className="btn-secondary">
              See client work
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICE UPDATE §A1: Website Chatbots concrete visitor Q + handover example */}
      {service.slug === "ai-chatbots" && (
        <section
          data-surface="light"
          className="surface-paper py-14 px-4 sm:px-6 border-b border-line"
        >
          <div className="max-w-[1100px] mx-auto">
            <p className="afb-label mb-2">How it works on your site</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-3">
              Clear answers from your service details — human handover for everything else
            </h2>
            <p className="text-base text-muted max-w-[64ch] mb-8">
              I build website chatbots that answer customer questions using your own service details, collect enquiries and pass tricky questions to your team.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="surface-card p-6 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-cobalt">
                  Example 1 · Routine visitor question (Fictional)
                </span>
                <div className="surface-band rounded-[10px] p-3.5 text-sm text-ink">
                  <strong className="block text-xs text-muted mb-1">Visitor</strong>
                  “Do you service Mississauga and Oakville for furnace repairs?”
                </div>
                <div className="border border-line rounded-[10px] p-3.5 text-sm text-ink">
                  <strong className="block text-xs text-cobalt mb-1">AI Website Assistant</strong>
                  “Yes — we cover Toronto, Mississauga, and Oakville. Would you like to leave your address and contact details so our technician can follow up?”
                </div>
              </div>

              <div className="surface-card p-6 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-cobalt">
                  Example 2 · Human handover (Fictional)
                </span>
                <div className="surface-band rounded-[10px] p-3.5 text-sm text-ink">
                  <strong className="block text-xs text-muted mb-1">Visitor</strong>
                  “My system is still under warranty from last winter and making a loud banging noise — can you waive the diagnostic fee?”
                </div>
                <div className="border border-line rounded-[10px] p-3.5 text-sm text-ink">
                  <strong className="block text-xs text-cobalt mb-1">AI Website Assistant → Team handover</strong>
                  “I’m an AI assistant, so I can’t confirm warranty exceptions or fees. Share your name and phone or email and I’ll pass this straight to the owner to review.”
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              <Link
                href="/services/ai-agents#email-replies"
                className="font-bold text-cobalt underline underline-offset-4"
              >
                Need help sorting and drafting email replies instead? See Email Agents →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* SERVICE UPDATE §A2: Email Agents use case (#email-replies) on /services/ai-agents */}
      {service.slug === "ai-agents" && (
        <section
          id="email-replies"
          data-surface="light"
          className="surface-paper py-16 px-4 sm:px-6 border-b border-line scroll-mt-24"
        >
          <div className="max-w-[1100px] mx-auto space-y-10">
            <div className="max-w-[66ch]">
              <p className="afb-label mb-2">Email agents · Approval first</p>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-3">
                How an AI agent handles customer emails
              </h2>
              <p className="text-base text-muted leading-relaxed">
                I build AI agents that read new enquiries, sort them by topic and draft replies in your business’s tone. You decide which routine answers can go out automatically and which need your approval. Draft review is the default — automatic replies require an explicitly approved category and policy.
              </p>
            </div>

            {/* 4-step flow */}
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: "01",
                  title: "Sort incoming message",
                  desc: "Reads new enquiries and tags them by topic — routine question, quote request, scheduling, or urgent issue.",
                },
                {
                  step: "02",
                  title: "Find approved info",
                  desc: "Looks up only your approved business hours, service areas, policies, and FAQ answers.",
                },
                {
                  step: "03",
                  title: "Draft response",
                  desc: "Writes a clear reply in your business’s tone without guessing prices or confirming bookings.",
                },
                {
                  step: "04",
                  title: "Approval or handover",
                  desc: "Holds the draft for your review by default, or sends only if the category has your explicit auto-reply policy.",
                },
              ].map((item) => (
                <li key={item.step} className="surface-card p-5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-sm mb-3">
                    {item.step}
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </li>
              ))}
            </ol>

            {/* Routine vs Human-Review Examples (Fictional — no live mailbox access) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="surface-band border border-line rounded-[16px] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                  <strong className="font-heading text-lg font-bold text-ink">
                    Routine example · Business hours
                  </strong>
                  <span className="text-xs font-bold text-cobalt">Fictional enquiry</span>
                </div>
                <div className="text-sm text-ink">
                  <span className="block text-xs font-bold text-muted mb-1">Customer</span>
                  “Are you open on Saturdays for residential service in Toronto?”
                </div>
                <div className="surface-card p-4 text-sm text-ink">
                  <span className="block text-xs font-bold text-cobalt mb-1">
                    AI draft · Approved routine category
                  </span>
                  “Thanks for reaching out! Our standard hours are Monday to Saturday, 8 am to 6 pm in Toronto and the GTA. Reply with your area and what you need and our team will follow up.”
                </div>
                <p className="text-xs text-muted">
                  Only goes out automatically if you explicitly approve “hours &amp; coverage” for auto-reply.
                </p>
              </div>

              <div className="surface-band border border-line rounded-[16px] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                  <strong className="font-heading text-lg font-bold text-ink">
                    Human review · Airport quote
                  </strong>
                  <span className="text-xs font-bold text-cobalt">Fictional enquiry</span>
                </div>
                <div className="text-sm text-ink">
                  <span className="block text-xs font-bold text-muted mb-1">Customer</span>
                  “Can you pick up four people from Pearson on Friday? How much is it?”
                </div>
                <div className="surface-card p-4 text-sm text-ink">
                  <span className="block text-xs font-bold text-cobalt mb-1">
                    AI draft · Awaiting dispatcher review
                  </span>
                  “Thanks for reaching out! What time does your flight land, where are you headed and how many bags will you have? Our team can then check availability and quote the ride.”
                </div>
                <p className="text-xs text-muted">
                  No price or booking is confirmed. This preview never connects to any real mailbox or sends emails.
                </p>
              </div>
            </div>

            {/* Guardrails box */}
            <div className="surface-card p-6 flex items-start gap-3">
              <ShieldCheck className="w-6 h-6 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1.5 text-sm sm:text-base text-ink">
                <h3 className="font-heading text-lg font-bold text-ink">
                  Always sent to a human for review
                </h3>
                <p className="text-muted leading-relaxed">
                  Custom prices, refunds, complaints or sensitive messages, uncertain answers, and any booking or contractual commitment always stop for human approval. Draft review is the default until you explicitly approve a routine category and policy.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SERVICE UPDATE §A3: Cross-link on /services/ai-automation */}
      {service.slug === "ai-automation" && (
        <section
          data-surface="light"
          className="surface-paper py-10 px-4 sm:px-6 border-b border-line"
        >
          <div className="max-w-[1100px] mx-auto">
            <div className="surface-band border border-line rounded-[14px] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-[60ch]">
                <h2 className="font-heading text-lg font-bold text-ink">
                  Looking specifically for help replying to customer emails?
                </h2>
                <p className="text-sm text-muted mt-1">
                  This page focuses on workflow automation (lead routing, reminders, CRM updates). For sorting incoming emails and drafting replies with human approval, see the email agent example.
                </p>
              </div>
              <Link
                href="/services/ai-agents#email-replies"
                className="btn-secondary !min-h-[44px] !text-sm shrink-0"
              >
                <span>See email agents</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {service.slug === "video-editing" && (
        <HomeVideoSection showServicePageLink={false} />
      )}

      {/* What's Included */}
      <section
        data-surface="light"
        className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">What’s included</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            Practical deliverables built around your business
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {service.features.map((feature, idx) => (
              <div key={idx} className="surface-card p-5 flex items-start gap-3">
                <Check className="w-5 h-5 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-sm sm:text-base text-ink leading-relaxed">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Common Use Cases */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">Where this helps most</p>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
            Who this is built for
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {service.useCases.map((uc, idx) => (
              <div key={idx} className="surface-card p-6">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-cobalt text-[var(--afb-on-action)] font-heading font-bold text-xs mb-3">
                  {idx + 1}
                </span>
                <p className="text-sm sm:text-base text-ink leading-relaxed">{uc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table on /services/website-development ONLY */}
      {service.slug === "website-development" && (
        <section
          data-surface="light"
          className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
        >
          <div className="max-w-[1100px] mx-auto">
            <p className="afb-label mb-2">Compare approaches</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-6">
              DIY website builder vs big agency vs AI by Faraz
            </h2>

            <div className="overflow-x-auto surface-card">
              <table className="w-full text-left border-collapse text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-line surface-band">
                    <th className="p-4 font-heading font-bold text-ink">Factor</th>
                    <th className="p-4 font-heading font-bold text-ink">DIY website builder</th>
                    <th className="p-4 font-heading font-bold text-ink">Big agency</th>
                    <th className="p-4 font-heading font-bold text-cobalt">AI by Faraz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  <tr>
                    <td className="p-4 font-semibold text-ink">Time to launch</td>
                    <td className="p-4 text-muted">Your own evenings and weekends</td>
                    <td className="p-4 text-muted">Often stretched across discovery layers and queues</td>
                    <td className="p-4 text-ink font-medium">Typically 1–2 weeks for small business sites; 2–4 weeks for larger builds</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-ink">Pricing model</td>
                    <td className="p-4 text-muted">Recurring platform and add-on fees</td>
                    <td className="p-4 text-muted">Agency overhead and retainers</td>
                    <td className="p-4 text-ink font-medium">Quoted clearly in writing per project; no hidden fees</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-ink">Who you talk to</td>
                    <td className="p-4 text-muted">Help docs or ticket support</td>
                    <td className="p-4 text-muted">Salesperson and account managers</td>
                    <td className="p-4 text-ink font-medium">Directly with Faraz — the person building your site</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-semibold text-ink">Ongoing support</td>
                    <td className="p-4 text-muted">You troubleshoot updates yourself</td>
                    <td className="p-4 text-muted">Change requests go through a queue</td>
                    <td className="p-4 text-ink font-medium">Post-launch testing plus optional Care Plan or AI Front Desk</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* How It Works + Pricing Transparency */}
      <section
        data-surface="light"
        className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto space-y-10">
          <div>
            <p className="afb-label mb-2">How it works</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
              Four clear steps
            </h2>
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {service.process.map((step) => (
                <li key={step.step} className="surface-card p-5">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-cobalt text-[var(--afb-on-action)] font-heading font-bold text-sm mb-3">
                    {step.step}
                  </span>
                  <h3 className="font-heading text-base font-bold text-ink mb-1.5">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="surface-band border border-line rounded-[14px] p-6 space-y-2">
            <h3 className="font-heading text-lg font-bold text-ink">
              How pricing works
            </h3>
            <p className="text-sm sm:text-base text-ink leading-relaxed max-w-[66ch]">
              Every project is quoted individually in writing after a short free discovery call — clear quote and timeline, no hidden fees. Price depends on: {service.priceDependsOn}
            </p>
            <p className="text-xs text-muted pt-2">
              Tools used where helpful: {service.technologies.join(" · ")}
            </p>
          </div>
        </div>
      </section>

      {/* Local Context + Proof */}
      {local && (
        <section
          data-surface="light"
          className="surface-band py-16 px-4 sm:px-6 border-b border-line"
        >
          <div className="max-w-[1100px] mx-auto">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-5">
              {local.heading}
            </h2>
            <div className="space-y-4 max-w-[68ch] text-base text-ink leading-relaxed">
              {local.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {local.proof && local.proof.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-6">
                {local.proof.map((item, idx) => (
                  <Link
                    key={idx}
                    href={item.href}
                    className="btn-secondary !min-h-[44px] !px-4 !text-sm"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* FAQ */}
      {local && local.faqs.length > 0 && (
        <section
          data-surface="light"
          className="surface-paper py-16 px-4 sm:px-6 border-b border-line"
        >
          <div className="max-w-[920px] mx-auto">
            <p className="afb-label mb-2">Common questions</p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-ink mb-8">
              Frequently asked questions
            </h2>
            <div className="space-y-3">
              {local.faqs.map((faq, idx) => (
                <details key={idx} className="group surface-card p-5 sm:p-6">
                  <summary className="font-heading text-base font-bold text-ink cursor-pointer list-none flex items-center justify-between gap-4">
                    <span>{faq.question}</span>
                    <span className="text-cobalt font-bold text-xl shrink-0 group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="text-sm sm:text-base text-muted leading-relaxed mt-3 max-w-[64ch]">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Services */}
      <section
        data-surface="light"
        className="surface-band py-16 px-4 sm:px-6 border-b border-line"
      >
        <div className="max-w-[1100px] mx-auto">
          <p className="afb-label mb-2">Related services</p>
          <h2 className="font-heading text-2xl font-bold text-ink mb-6">
            Often paired together
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedServices.map((rel) => {
              const target =
                rel.slug === "video-editing"
                  ? "/video-editing"
                  : `/services/${rel.slug}`;
              return (
                <Link
                  key={rel.id}
                  href={target}
                  className="surface-card p-5 flex flex-col justify-between gap-3 group afb-lift"
                >
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-cobalt">
                      {rel.badge}
                    </span>
                    <h3 className="font-heading text-base font-bold text-ink mt-1 mb-1.5 group-hover:text-cobalt">
                      {rel.title}
                    </h3>
                    <p className="text-sm text-muted">{rel.shortDescription}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-cobalt">
                    <span>View {rel.badge}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section data-surface="dark" className="surface-dark py-16 px-4 sm:px-6">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">
              Want a clear written quote for your project?
            </h2>
            <p className="text-sm sm:text-base text-supporting max-w-[54ch]">
              Book a free discovery call directly with Faraz Ahmed in Toronto. No obligation and no hidden fees.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href={`/contact?service=${encodeURIComponent(service.slug)}`}
              className="btn-primary-on-dark"
            >
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <WhatsAppButton
              location="cta"
              needOverride={service.badge}
              variant="on-dark"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
