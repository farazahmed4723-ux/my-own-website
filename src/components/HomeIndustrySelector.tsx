"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Car,
  ChevronDown,
  ChevronUp,
  Home,
  Stethoscope,
  Thermometer,
  Trees,
  Truck,
  UtensilsCrossed,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { trackEvent } from "@/lib/analytics";

export interface HomepageIndustryItem {
  id: string;
  label: string;
  href: string;
  hrefLabel: string;
  websitesSummary: string;
  aiAgentsSummary: string;
  videoSummary: string;
  icon: LucideIcon;
}

export const HOMEPAGE_INDUSTRIES: HomepageIndustryItem[] = [
  {
    id: "plumbing",
    label: "Plumbing",
    href: "/industries/plumbing",
    hrefLabel: "Explore Plumbing solutions",
    websitesSummary: "Mobile-first service pages and fast emergency quote forms for GTA homeowners.",
    aiAgentsSummary: "Instant missed-call SMS text-back and website chat while you are on a job.",
    videoSummary: "Short-form Reels & Shorts from real job-site clips with clean captions.",
    icon: Wrench,
  },
  {
    id: "hvac",
    label: "HVAC",
    href: "/industries/hvac",
    hrefLabel: "Explore HVAC solutions",
    websitesSummary: "Clear heating, cooling, and maintenance pages built to capture local service calls.",
    aiAgentsSummary: "After-hours no-heat/AC call text-back and lead routing to your team.",
    videoSummary: "Seasonal maintenance tips and equipment walkthroughs edited for social feeds.",
    icon: Thermometer,
  },
  {
    id: "roofing",
    label: "Roofing",
    href: "/industries/roofing",
    hrefLabel: "Explore Roofing solutions",
    websitesSummary: "Inspection-focused local pages showcasing repairs, replacements, and service areas.",
    aiAgentsSummary: "Automated missed-call follow-up so estimate requests are captured while on a roof.",
    videoSummary: "Before-and-after roof project edits with dynamic pacing and text overlays.",
    icon: Home,
  },
  {
    id: "electrical",
    label: "Electrical",
    href: "/industries/electrical",
    hrefLabel: "Explore Electrical solutions",
    websitesSummary: "Dedicated pages for panel upgrades, EV chargers, and residential or commercial work.",
    aiAgentsSummary: "24/7 website enquiry capture and missed-call SMS follow-up while on site.",
    videoSummary: "Clean vertical videos highlighting installations, safety tips, and project walkthroughs.",
    icon: Zap,
  },
  {
    id: "limo",
    label: "Limo Services",
    href: "/services/limo-website-development",
    hrefLabel: "Explore Limo Website solutions",
    websitesSummary: "B2B chauffeur and fleet websites with airport, wedding, and corporate quote forms.",
    aiAgentsSummary: "AI concierge chat and missed-call text-back while chauffeurs are driving.",
    videoSummary: "Polished fleet showcase Reels and event highlights for GTA luxury brands.",
    icon: Car,
  },
  {
    id: "trucking",
    label: "Trucking",
    href: "/portfolio/stn-trucking-ltd",
    hrefLabel: "See STN Trucking client work",
    websitesSummary: "Credible commercial fleet websites built for shipper quotes and driver recruitment.",
    aiAgentsSummary: "AI inbox drafting and web chat to route freight enquiries cleanly to dispatch.",
    videoSummary: "Fleet, equipment, and recruiting short-form videos edited from phone footage.",
    icon: Truck,
  },
  {
    id: "dental",
    label: "Dental Clinics",
    href: "/industries/dental-clinics",
    hrefLabel: "Explore Dental Clinic solutions",
    websitesSummary: "Clear treatment pages and mobile-friendly appointment request forms for GTA clinics.",
    aiAgentsSummary: "General scheduling and reception enquiry follow-up (no clinical or symptom collection).",
    videoSummary: "Patient-friendly educational Reels and clinic tours with clean captions.",
    icon: Stethoscope,
  },
  {
    id: "restaurants",
    label: "Restaurants",
    href: "/industries/restaurants",
    hrefLabel: "Explore Restaurant solutions",
    websitesSummary: "Fast mobile menu, hours, and catering enquiry websites without bloated templates.",
    aiAgentsSummary: "Rush-hour missed-call text-back and web chat for hours, menus, and group enquiries.",
    videoSummary: "High-retention food and kitchen Reels edited to drive local GTA foot traffic.",
    icon: UtensilsCrossed,
  },
  {
    id: "landscaping",
    label: "Landscaping",
    href: "/industries/landscaping",
    hrefLabel: "Explore Landscaping solutions",
    websitesSummary: "Seasonal service pages for maintenance, interlock, and snow removal quotes.",
    aiAgentsSummary: "Instant missed-call text-back when crews are running equipment on site.",
    videoSummary: "Before-and-after yard transformation Reels with crisp motion captions.",
    icon: Trees,
  },
  {
    id: "other",
    label: "Other Business",
    href: "/services",
    hrefLabel: "Explore all services",
    websitesSummary: "Custom Next.js, WordPress, or Shopify websites tailored to how your buyers enquire.",
    aiAgentsSummary: "Custom AI chatbots, email-drafting agents, and CRM workflow automation.",
    videoSummary: "Short-form Reels, TikToks, and Shorts edited from raw clips with captions and motion.",
    icon: Briefcase,
  },
];

const MOBILE_INITIAL_COUNT = 6;

export default function HomeIndustrySelector() {
  const { selectedTrade, setSelectedTrade, setDemoTrade, triggerBookingFlow } = useTrade();
  const [expandedMobile, setExpandedMobile] = useState<boolean>(false);

  const activeItem =
    HOMEPAGE_INDUSTRIES.find(
      (item) =>
        item.id === selectedTrade.toLowerCase() ||
        item.label.toLowerCase() === selectedTrade.toLowerCase()
    ) || null;

  const handleSelect = (item: HomepageIndustryItem) => {
    setSelectedTrade(item.id);
    setDemoTrade(item.id);
    trackEvent("trade_select", {
      trade: item.id,
      section: "homepage_industry_selector",
    });
  };

  const handleRequestCall = (item: HomepageIndustryItem) => {
    triggerBookingFlow({ trade: item.label, whatsapp: false });
    document.getElementById("booking")?.scrollIntoView({ block: "start" });
  };

  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      data-surface="light"
      className="surface-paper border-t border-line py-9 sm:py-11 lg:py-12 px-4 sm:px-6 lg:px-8 scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto">
        {/* Section Heading & Supporting Copy */}
        <div className="max-w-[680px] mb-6 sm:mb-7">
          <h2
            id="industries-heading"
            className="font-heading text-[26px] sm:text-[32px] lg:text-[36px] font-bold text-ink leading-[1.12] tracking-[-0.02em]"
          >
            Solutions for your industry.
          </h2>
          <p className="text-muted text-[15.5px] sm:text-[17px] leading-[1.55] mt-2">
            Select your business to explore websites, AI agents and video editing solutions.
          </p>
        </div>

        {/*
          Responsive Grid:
          - Mobile (<768px): 2-column grid, 6 priority industries visible initially,
            remaining 4 kept in initial HTML for SEO and revealed on "View all industries".
          - Tablet & Desktop (>=768px): compact 5-column, 2-row equal-height grid.
        */}
        <div
          role="group"
          aria-label="Select your industry"
          className="grid grid-cols-2 md:grid-cols-5 gap-2.5 sm:gap-3"
        >
          {HOMEPAGE_INDUSTRIES.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = activeItem?.id === item.id;
            const hiddenOnMobileCollapsed = idx >= MOBILE_INITIAL_COUNT && !expandedMobile;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleSelect(item)}
                className={`${
                  hiddenOnMobileCollapsed ? "hidden md:flex" : "flex"
                } h-full min-h-[60px] lg:min-h-[64px] w-full flex-row md:flex-col lg:flex-row items-center md:items-start lg:items-center gap-2.5 sm:gap-3 md:gap-2 lg:gap-3 px-3 sm:px-3.5 py-3 rounded-[12px] border text-left transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? "border-cobalt bg-band ring-1 ring-cobalt/25 shadow-sm"
                    : "border-line bg-[var(--afb-raised)] hover:border-cobalt/60 hover:bg-band/40"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-9 h-9 rounded-[9px] grid place-items-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-cobalt text-[var(--afb-on-action)]"
                      : "bg-band text-cobalt"
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} aria-hidden={true} />
                </span>
                <span className="font-heading text-[14px] sm:text-[15px] font-bold text-ink leading-snug">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile-only expandable toggle (comfortable >=44px touch target) */}
        <div className="mt-3.5 md:hidden">
          <button
            type="button"
            aria-expanded={expandedMobile}
            onClick={() => setExpandedMobile((prev) => !prev)}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[10px] border border-control-border bg-paper text-ink text-sm font-bold hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer"
          >
            <span>
              {expandedMobile ? "Show fewer industries" : "View all industries"}
            </span>
            {expandedMobile ? (
              <ChevronUp className="w-4 h-4 text-cobalt" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-cobalt" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Compact Contextual Industry Detail Panel (appears cleanly once an industry is selected) */}
        {activeItem && (
          <div
            aria-live="polite"
            className="mt-4 sm:mt-5 rounded-[14px] border border-cobalt/30 bg-band/70 p-4 sm:p-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <p className="font-heading text-[16px] sm:text-[18px] font-bold text-ink">
                  Tailored for {activeItem.label} in Toronto &amp; the GTA
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-4 text-[13.5px] sm:text-[14px] text-muted leading-relaxed">
                  <div>
                    <strong className="text-ink font-semibold">Websites: </strong>
                    {activeItem.websitesSummary}
                  </div>
                  <div>
                    <strong className="text-ink font-semibold">AI Agents: </strong>
                    {activeItem.aiAgentsSummary}
                  </div>
                  <div>
                    <strong className="text-ink font-semibold">Video Editing: </strong>
                    {activeItem.videoSummary}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href={activeItem.href}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-[10px] bg-cobalt text-[var(--afb-on-action)] text-xs sm:text-sm font-bold hover:opacity-95 transition-opacity"
                >
                  <span>{activeItem.hrefLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => handleRequestCall(activeItem)}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[10px] border border-control-border bg-paper text-ink text-xs sm:text-sm font-bold hover:border-cobalt hover:text-cobalt transition-colors cursor-pointer"
                >
                  Book a free call
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Crawlable SEO links for all industry pages present in initial HTML */}
        <nav aria-label="Industry solution pages" className="sr-only">
          <ul>
            {HOMEPAGE_INDUSTRIES.map((item) => (
              <li key={`seo-${item.id}`}>
                <Link href={item.href}>
                  {item.label} — Websites, AI Agents &amp; Video Editing Toronto: {item.websitesSummary}{" "}
                  {item.aiAgentsSummary} {item.videoSummary}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
