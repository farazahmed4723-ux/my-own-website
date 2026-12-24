"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock, Home, Sparkles } from "lucide-react";
import {
  hasAiService,
  hasVideoService,
  type EnquiryClassification,
  type QuotationDetails,
} from "@/lib/quotation";

interface PortfolioSuggestion {
  id: string;
  title: string;
  tag: string;
  description: string;
  href: string;
}

interface BookingSuccessScreenProps {
  customerName: string;
  referenceCode: string;
  classification: EnquiryClassification;
  services: string[];
  trade: string;
  timeframe: string;
  quotationDetails: QuotationDetails;
  serverMessage?: string;
  onStartAnother: () => void;
}

function getRelevantPortfolioSuggestions(
  trade: string,
  services: string[]
): PortfolioSuggestion[] {
  const items: PortfolioSuggestion[] = [];
  const pushUnique = (item: PortfolioSuggestion) => {
    if (!items.some((existing) => existing.id === item.id)) {
      items.push(item);
    }
  };

  if (trade === "Limo & Chauffeur") {
    pushUnique({
      id: "elite-class-limo",
      title: "Elite Class Limo",
      tag: "Limo Website",
      description: "GTA chauffeur & airport transfer booking website with instant quote flow.",
      href: "/portfolio/elite-class-limo",
    });
    pushUnique({
      id: "royal-twelve-limo",
      title: "Royal Twelve Limo",
      tag: "Limo Website",
      description: "Luxury fleet showcase and multi-service reservation enquiry experience.",
      href: "/portfolio/royal-twelve-limo",
    });
  }

  if (trade === "HVAC") {
    pushUnique({
      id: "tabreed-riyadh",
      title: "Tabreed HVAC Riyadh",
      tag: "HVAC Project",
      description: "Commercial & residential cooling website built for clear service enquiries.",
      href: "/portfolio/tabreed-riyadh",
    });
  }

  if (trade === "Trucking & Logistics") {
    pushUnique({
      id: "stn-trucking-ltd",
      title: "STN Trucking Ltd.",
      tag: "Trucking Website",
      description: "Freight quote, dispatch enquiry, and commercial carrier website.",
      href: "/portfolio/stn-trucking-ltd",
    });
  }

  if (hasVideoService(services)) {
    pushUnique({
      id: "video-editing-samples",
      title: "Before & After Video Edits",
      tag: "Video Editing",
      description: "Real raw-to-edited Reels, dynamic captions, motion graphics, and VFX.",
      href: "/video-editing#edits",
    });
  }

  if (hasAiService(services)) {
    pushUnique({
      id: "ai-front-desk-demo",
      title: "Interactive AI Front Desk Demo",
      tag: "AI Front Desk",
      description: "Walk through how missed-call text-back and 24/7 website enquiry capture work.",
      href: "/#demo",
    });
    pushUnique({
      id: "ai-email-agent-demo",
      title: "AI Email & Inbox Agent Preview",
      tag: "AI Agents",
      description: "See how AI drafts replies, qualifies enquiries, and organizes follow-ups.",
      href: "/#inbox",
    });
  }

  // Fallback verified client work when no trade/service specific item matched
  if (items.length === 0) {
    pushUnique({
      id: "royal-twelve-limo",
      title: "Royal Twelve Limo",
      tag: "Client Website",
      description: "Custom service website built for clear mobile quote requests.",
      href: "/portfolio/royal-twelve-limo",
    });
    pushUnique({
      id: "stn-trucking-ltd",
      title: "STN Trucking Ltd.",
      tag: "Client Website",
      description: "Commercial service website with structured freight enquiry forms.",
      href: "/portfolio/stn-trucking-ltd",
    });
  }

  return items.slice(0, 4);
}

function buildCompactSummaryBullets(qd: QuotationDetails): string[] {
  const bullets: string[] = [];
  if (qd.website?.projectMode || qd.website?.pageCount) {
    bullets.push(
      `Website: ${[qd.website.projectMode, qd.website.pageCount].filter(Boolean).join(" · ")}`
    );
  }
  if (qd.website?.features && qd.website.features.length > 0) {
    bullets.push(`Website features: ${qd.website.features.slice(0, 4).join(", ")}`);
  }
  if (qd.ai?.capabilities && qd.ai.capabilities.length > 0) {
    bullets.push(`AI focus: ${qd.ai.capabilities.join(", ")}`);
  }
  if (qd.ai?.monthlyEnquiries) {
    bullets.push(`Monthly enquiries: ${qd.ai.monthlyEnquiries}`);
  }
  if (qd.video?.platforms && qd.video.platforms.length > 0) {
    bullets.push(
      `Video: ${qd.video.platforms.join(", ")}${qd.video.videoCount ? ` · ${qd.video.videoCount}` : ""}`
    );
  }
  return bullets.slice(0, 4);
}

export default function BookingSuccessScreen({
  customerName,
  referenceCode,
  classification,
  services,
  trade,
  timeframe,
  quotationDetails,
  serverMessage,
  onStartAnother,
}: BookingSuccessScreenProps) {
  const firstName = customerName.trim().split(/\s+/)[0] || "there";
  const suggestions = getRelevantPortfolioSuggestions(trade, services);
  const summaryBullets = buildCompactSummaryBullets(quotationDetails);

  return (
    <div
      className="space-y-5 afb-swap"
      aria-live="polite"
      data-testid="booking-success-screen"
    >
      {/* Confirmation Banner */}
      <div className="p-4 sm:p-5 rounded-[12px] bg-band border border-cobalt/35 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-6 h-6 text-cobalt shrink-0" aria-hidden="true" />
            <div>
              <h4 className="font-heading text-lg sm:text-xl font-bold text-ink leading-tight">
                Thank you, {firstName} — enquiry received.
              </h4>
              <p className="text-xs font-semibold text-cobalt mt-0.5">
                Reference: <span className="font-mono">{referenceCode}</span> · {classification}
              </p>
            </div>
          </div>
        </div>

        <p className="text-sm text-ink leading-relaxed">
          {serverMessage ||
            "Your request has been sent to Faraz for personal review. Faraz reviews every project enquiry before replying directly or sharing a private booking link."}
        </p>

        {/* Explicit manual-review notice — never claims a meeting is auto-booked */}
        <div className="flex items-start gap-2 rounded-[9px] bg-paper border border-line px-3 py-2.5 text-xs text-muted">
          <Clock className="w-4 h-4 text-cobalt shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            <strong className="text-ink">No meeting has been booked automatically.</strong>{" "}
            You will receive a personal follow-up from Faraz once your project details are reviewed.
          </span>
        </div>
      </div>

      {/* Request Summary */}
      <div className="p-4 rounded-[11px] bg-paper border border-line space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-muted">
          Your request summary
        </p>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
          <div>
            <dt className="text-xs text-muted">Selected services</dt>
            <dd className="font-semibold text-ink">{services.join(", ")}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Business category</dt>
            <dd className="font-semibold text-ink">
              {trade}
              {quotationDetails.city ? ` · ${quotationDetails.city}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Timeline</dt>
            <dd className="font-semibold text-ink">{timeframe}</dd>
          </div>
          {quotationDetails.budgetCad && (
            <div>
              <dt className="text-xs text-muted">Estimated budget</dt>
              <dd className="font-semibold text-ink">{quotationDetails.budgetCad}</dd>
            </div>
          )}
        </dl>

        {summaryBullets.length > 0 && (
          <ul className="pt-2 mt-1 border-t border-line space-y-1 text-xs text-muted list-disc pl-4">
            {summaryBullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Contextual Verified Portfolio Examples */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
          <p className="text-sm font-bold text-ink">
            Relevant examples to explore while Faraz reviews your request
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {suggestions.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group p-3.5 rounded-[10px] bg-band border border-line hover:border-cobalt transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-cobalt">
                  {item.tag}
                </span>
                <p className="font-heading text-sm font-bold text-ink mt-0.5 group-hover:text-cobalt transition-colors flex items-center justify-between gap-1">
                  <span>{item.title}</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </p>
                <p className="text-xs text-muted mt-1 leading-snug">{item.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 pt-1">
        <Link href="/portfolio" className="btn-primary flex-1 !min-h-[44px] !text-sm">
          <span>View full portfolio</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </Link>
        <Link href="/" className="btn-secondary flex-1 !min-h-[44px] !text-sm">
          <Home className="w-4 h-4" aria-hidden="true" />
          <span>Return to homepage</span>
        </Link>
      </div>

      <div className="text-center pt-0.5">
        <button
          type="button"
          onClick={onStartAnother}
          className="inline-flex items-center min-h-[40px] px-2 text-xs font-semibold text-muted hover:text-cobalt underline underline-offset-4 cursor-pointer"
        >
          Start another enquiry
        </button>
      </div>
    </div>
  );
}
