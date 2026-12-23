"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageSquare,
  PhoneMissed,
  Play,
  Square,
  Star,
  Mail,
} from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { portfolioProjects, PortfolioProject } from "@/data/portfolio";
import { BUSINESS } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";
import HeroPortfolioShowcase from "@/components/HeroPortfolioShowcase";

interface DemoTradeEntry {
  id: string;
  label: string;
  customerMsg: string;
  handover: string;
  defaultJobValue: number;
}

const DEMO_TRADES: DemoTradeEntry[] = [
  {
    id: "plumbing",
    label: "Plumbing",
    customerMsg: "Water’s leaking under my sink in Scarborough.",
    handover: "Send the location and leak description to the plumber for a callback.",
    defaultJobValue: 400,
  },
  {
    id: "hvac",
    label: "HVAC",
    customerMsg: "The furnace won’t start. I’m in Etobicoke.",
    handover: "The technician gets a callback request.",
    defaultJobValue: 400,
  },
  {
    id: "roofing",
    label: "Roofing",
    customerMsg: "Can someone look at a leak near my chimney?",
    handover: "Send the inspection request to the roofer.",
    defaultJobValue: 800,
  },
  {
    id: "electrical",
    label: "Electrical",
    customerMsg: "Can I get a quote for an EV charger in Vaughan?",
    handover: "Pass the installation enquiry to the electrician.",
    defaultJobValue: 400,
  },
  {
    id: "limo",
    label: "Limo Services",
    customerMsg: "I need a ride from Oakville to Pearson on Friday.",
    handover: "Ask for pickup time and passengers, then forward the quote request.",
    defaultJobValue: 200,
  },
  {
    id: "trucking",
    label: "Trucking",
    customerMsg: "Do you have a flatbed available from Brampton to Montreal tomorrow?",
    handover: "Collect pickup, drop-off, load details, and timeline, then forward to dispatch.",
    defaultJobValue: 800,
  },
  {
    id: "dental",
    label: "Dental Clinics",
    customerMsg: "Do you have Saturday appointments?",
    handover: "Send a scheduling request to reception. Do not request symptoms or health details.",
    defaultJobValue: 400,
  },
  {
    id: "landscaping",
    label: "Landscaping",
    customerMsg: "Can you quote a spring cleanup in Markham?",
    handover: "Forward the cleanup request and area.",
    defaultJobValue: 800,
  },
  {
    id: "restaurants",
    label: "Restaurants",
    customerMsg: "Is there room for six this Friday?",
    handover: "Ask for the preferred time and forward the enquiry without confirming a table.",
    defaultJobValue: 200,
  },
  {
    id: "other",
    label: "Another trade",
    customerMsg: "Do you cover my neighbourhood?",
    handover: "Collect the area and forward the question when coverage is unknown.",
    defaultJobValue: 400,
  },
];

function GoogleGIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.27a12 12 0 0 0 0 10.78l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

function TorontoSkylineOutline() {
  return (
    <svg
      viewBox="0 0 380 230"
      fill="none"
      aria-hidden="true"
      className="absolute left-2 sm:left-4 bottom-[162px] sm:bottom-[196px] lg:bottom-[212px] w-[60%] max-w-[310px] h-auto pointer-events-none select-none"
      style={{ opacity: "var(--afb-skyline-opacity, 0.88)" }}
    >
      <g
        stroke="var(--afb-skyline-stroke, #B8BEC8)"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Horizon baseline */}
        <line x1="6" y1="216" x2="374" y2="216" />

        {/* Left waterfront residences & stepped mid-rises */}
        <rect x="16" y="190" width="16" height="26" />
        <line x1="20" y1="196" x2="28" y2="196" strokeWidth="0.9" />
        <line x1="20" y1="203" x2="28" y2="203" strokeWidth="0.9" />

        <rect x="36" y="172" width="16" height="44" />
        <rect x="40" y="166" width="8" height="6" />
        <line x1="41" y1="178" x2="41" y2="212" strokeWidth="0.85" />
        <line x1="47" y1="178" x2="47" y2="212" strokeWidth="0.85" />

        <rect x="56" y="156" width="22" height="60" />
        <line x1="61" y1="163" x2="61" y2="212" strokeWidth="0.85" />
        <line x1="67" y1="163" x2="67" y2="212" strokeWidth="0.85" />
        <line x1="73" y1="163" x2="73" y2="212" strokeWidth="0.85" />
        <line x1="56" y1="176" x2="78" y2="176" strokeWidth="0.8" />
        <line x1="56" y1="194" x2="78" y2="194" strokeWidth="0.8" />

        {/* Rogers Centre ribbed retractable dome */}
        <path d="M84 216 C84 186 150 186 150 216" />
        <path d="M93 216 C93 194 141 194 141 216" strokeWidth="0.95" />
        <path d="M106 191 L103 216" strokeWidth="0.85" />
        <path d="M117 189 L117 216" strokeWidth="0.85" />
        <path d="M128 191 L131 216" strokeWidth="0.85" />
        <line x1="88" y1="205" x2="146" y2="205" strokeWidth="0.9" />

        {/* Mid-left Financial District tower (TD / Brookfield style) */}
        <rect x="155" y="132" width="24" height="84" />
        <line x1="161" y1="138" x2="161" y2="212" strokeWidth="0.85" />
        <line x1="167" y1="138" x2="167" y2="212" strokeWidth="0.85" />
        <line x1="173" y1="138" x2="173" y2="212" strokeWidth="0.85" />
        <line x1="155" y1="152" x2="179" y2="152" strokeWidth="0.8" />
        <line x1="155" y1="172" x2="179" y2="172" strokeWidth="0.8" />
        <line x1="155" y1="192" x2="179" y2="192" strokeWidth="0.8" />

        <rect x="183" y="164" width="16" height="52" />
        <line x1="188" y1="170" x2="188" y2="212" strokeWidth="0.85" />
        <line x1="194" y1="170" x2="194" y2="212" strokeWidth="0.85" />

        {/* Iconic CN Tower with spire, SkyPod, main observation deck & tapered ribs */}
        <line x1="216" y1="12" x2="216" y2="54" />
        <line x1="213.5" y1="30" x2="218.5" y2="30" strokeWidth="0.9" />
        <line x1="213" y1="42" x2="219" y2="42" strokeWidth="0.9" />
        {/* SkyPod */}
        <ellipse cx="216" cy="56.5" rx="5" ry="2.4" />
        {/* Upper concrete shaft */}
        <line x1="213.5" y1="59" x2="212.5" y2="76" />
        <line x1="218.5" y1="59" x2="219.5" y2="76" />
        {/* Main Observation Pod & glass band */}
        <path d="M202 79 C202 73 230 73 230 79 L227 87 C224 91 208 91 205 87 Z" />
        <line x1="203" y1="81" x2="229" y2="81" strokeWidth="0.95" />
        <line x1="204.5" y1="84.5" x2="227.5" y2="84.5" strokeWidth="0.85" />
        {/* Three-ribbed tapered tower leg */}
        <path d="M210.5 90 L205.5 216" />
        <path d="M221.5 90 L226.5 216" />
        <line x1="216" y1="90" x2="216" y2="216" strokeWidth="0.95" />

        {/* First Canadian Place (stepped crown + antenna + fine mullions) */}
        <rect x="236" y="148" width="18" height="68" />
        <line x1="242" y1="154" x2="242" y2="212" strokeWidth="0.85" />
        <line x1="248" y1="154" x2="248" y2="212" strokeWidth="0.85" />

        <rect x="258" y="114" width="26" height="102" />
        <rect x="263" y="106" width="16" height="8" />
        <line x1="271" y1="90" x2="271" y2="106" />
        <line x1="264" y1="120" x2="264" y2="212" strokeWidth="0.85" />
        <line x1="271" y1="120" x2="271" y2="212" strokeWidth="0.85" />
        <line x1="278" y1="120" x2="278" y2="212" strokeWidth="0.85" />
        <line x1="258" y1="138" x2="284" y2="138" strokeWidth="0.8" />
        <line x1="258" y1="164" x2="284" y2="164" strokeWidth="0.8" />
        <line x1="258" y1="190" x2="284" y2="190" strokeWidth="0.8" />

        {/* Scotia Plaza slanted crown */}
        <path d="M289 144 L310 132 L310 216 L289 216 Z" />
        <line x1="296" y1="142" x2="296" y2="212" strokeWidth="0.85" />
        <line x1="303" y1="138" x2="303" y2="212" strokeWidth="0.85" />

        {/* Royal Bank / Harbourfront towers */}
        <rect x="315" y="158" width="19" height="58" />
        <line x1="321" y1="164" x2="321" y2="212" strokeWidth="0.85" />
        <line x1="328" y1="164" x2="328" y2="212" strokeWidth="0.85" />

        <rect x="339" y="176" width="18" height="40" />
        <rect x="360" y="190" width="12" height="26" />
      </g>
    </svg>
  );
}

export function HomeHero() {
  const { triggerBookingFlow } = useTrade();
  const [panelVariant, setPanelVariant] = useState<"ivory" | "ice">("ivory");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("heroBg") === "ice") {
      setPanelVariant("ice");
    } else {
      setPanelVariant("ivory");
    }
  }, []);

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackEvent("book_call_click", { location: "hero", service: "AI Front Desk" });
    triggerBookingFlow({ service: "AI Front Desk", whatsapp: false });
    document.getElementById("booking")?.scrollIntoView({ block: "start" });
  };

  const handleSeeDemoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    document.getElementById("demo")?.scrollIntoView({ block: "start" });
  };

  return (
    <section
      id="hero-section"
      data-surface="light"
      className="surface-paper relative"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-6 sm:pt-8 sm:pb-10 lg:py-11 grid grid-cols-1 lg:grid-cols-[56fr_44fr] gap-5 sm:gap-7 lg:gap-10 items-center">
        {/* Left Content Column */}
        <div className="min-w-0">
          {/* 1. Small Positioning Label */}
          <p
            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-[10px] px-3 py-1.5 sm:px-3.5 sm:py-2 text-[12px] sm:text-[13px] lg:text-[15px] font-bold uppercase tracking-[1.1px] leading-snug mb-3 sm:mb-4 lg:mb-5 max-w-full"
            style={{
              backgroundColor: "var(--afb-hero-badge-bg)",
              color: "var(--afb-hero-badge-text)",
            }}
          >
            <MapPin
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0"
              strokeWidth={2.25}
              aria-hidden="true"
            />
            <span>TORONTO &amp; GTA • AI FRONT DESK</span>
          </p>

          {/* 2. Main Headline — One semantic H1 */}
          <h1 className="font-heading text-[32px] min-[375px]:text-[36px] sm:text-[46px] lg:text-[52px] xl:text-[62px] font-extrabold text-ink leading-[1.08] tracking-[-0.025em] [word-spacing:normal]">
            <span className="block">Turn missed calls into</span>
            <span
              className="block"
              style={{ color: "var(--afb-hero-accent)" }}
            >
              new business opportunities.
            </span>
          </h1>

          {/* 3. Clear Supporting Text */}
          <p className="text-muted text-[16px] sm:text-[17.5px] lg:text-[19px] leading-[1.6] max-w-[560px] mt-3.5 sm:mt-4 [text-wrap:pretty]">
            I build AI front desks that text missed callers back, answer website enquiries and help your business follow up with potential customers, even after hours.
          </p>

          {/* 4. Primary + Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 mt-5 sm:mt-6 lg:mt-7">
            <a
              href="#booking"
              onClick={handleBookClick}
              className="btn-primary !rounded-[12px] !px-5 sm:!px-6 !min-h-[48px] sm:!min-h-[52px] !text-[15px] sm:!text-[16px] whitespace-nowrap"
            >
              <span>Book a free call</span>
              <ArrowUpRight className="w-5 h-5" aria-hidden="true" />
            </a>

            <a
              href="#demo"
              onClick={handleSeeDemoClick}
              className="inline-flex items-center gap-2.5 min-h-[46px] text-[15px] sm:text-[16px] font-bold text-ink hover:text-cobalt transition-colors whitespace-nowrap group"
            >
              <span
                aria-hidden="true"
                className="w-9 h-9 rounded-full border-2 border-ink group-hover:border-cobalt grid place-items-center shrink-0 transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </span>
              <span>See how it works</span>
            </a>
          </div>

          {/* 5. Secondary Services Discovery Line */}
          <p className="text-[14px] sm:text-[15px] text-muted mt-4 sm:mt-5 leading-relaxed max-w-[540px]">
            <Link
              href="/services/website-development"
              className="font-semibold text-ink hover:text-cobalt underline decoration-line underline-offset-4 hover:decoration-cobalt"
            >
              Website development
            </Link>
            ,{" "}
            <Link
              href="/services/ai-automation"
              className="font-semibold text-ink hover:text-cobalt underline decoration-line underline-offset-4 hover:decoration-cobalt"
            >
              AI automation
            </Link>{" "}
            and{" "}
            <Link
              href="/video-editing"
              className="font-semibold text-ink hover:text-cobalt underline decoration-line underline-offset-4 hover:decoration-cobalt"
            >
              video editing
            </Link>{" "}
            are also available.
          </p>
        </div>

        {/* Right Portrait Panel (Warm Ivory #F7F5F0 Option A / Light Ice Blue #EAF2FF Option B in light mode; preserved dark mode) */}
        <div className="relative lg:pl-4">
          <div
            id="hero-portrait-panel"
            data-panel-variant={panelVariant}
            className="relative rounded-[24px] sm:rounded-[30px] overflow-hidden min-h-[348px] sm:min-h-[445px] lg:min-h-[488px] xl:min-h-[512px] pt-3 sm:pt-4 flex items-end justify-end border shadow-[0_18px_46px_-16px_rgba(16,32,68,0.12)]"
            style={{
              backgroundColor:
                panelVariant === "ice"
                  ? "var(--afb-hero-panel-ice, #EAF2FF)"
                  : "var(--afb-hero-panel, #F7F5F0)",
              borderColor:
                panelVariant === "ice"
                  ? "var(--afb-hero-panel-ice-border, #D9E6FB)"
                  : "var(--afb-hero-panel-border, #E8E4DC)",
            }}
          >
            {/* Subtle Architectural Toronto Skyline + CN Tower behind portrait (#B8BEC8 in light mode) */}
            <TorontoSkylineOutline />

            {/* Exact Original Navy Suit Portrait (untouched, sharp, natural breathing space) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/faraz-navy-suit-hero.webp?v=2"
              alt="Faraz Ahmed, founder of AI by Faraz, Toronto"
              width={760}
              height={1178}
              fetchPriority="high"
              decoding="async"
              className="relative z-10 w-[64%] max-w-[258px] sm:w-[58%] sm:max-w-[310px] lg:w-[65%] lg:max-w-[346px] h-auto object-contain block mr-1 sm:mr-3 pointer-events-none select-none"
            />

            {/* Crisp Founder Nameplate bottom-right (high contrast on light ivory/ice & navy suit & dark mode) */}
            <div
              id="hero-founder-caption"
              className="absolute right-3 sm:right-4 bottom-3 sm:bottom-3.5 z-20 text-right leading-tight pointer-events-none rounded-[10px] px-2.5 py-1.5 sm:px-3 sm:py-2 border shadow-[0_4px_14px_rgba(16,32,68,0.08)]"
              style={{
                backgroundColor: "var(--afb-hero-caption-bg)",
                borderColor: "var(--afb-hero-caption-border)",
              }}
            >
              <p
                className="font-heading text-[12.5px] sm:text-[14px] font-bold"
                style={{ color: "var(--afb-hero-caption-ink)" }}
              >
                Faraz Ahmed
              </p>
              <p
                className="text-[10px] sm:text-[11.5px] font-medium"
                style={{ color: "var(--afb-hero-caption-sub)" }}
              >
                Founder, AI by Faraz
              </p>
            </div>
          </div>

          {/* Floating Interactive Live Portfolio Showcase (-10% further refined scale, never covers body unnecessarily) */}
          <div className="absolute left-2.5 bottom-2.5 w-[47%] max-w-[186px] sm:left-4 sm:bottom-4 sm:w-[42%] sm:max-w-[228px] lg:-left-7 xl:-left-10 lg:bottom-5 lg:w-[252px] xl:w-[274px] lg:max-w-none z-20">
            <HeroPortfolioShowcase />
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeTrustBar() {
  return (
    <section
      aria-label="Trust indicators"
      data-surface="light"
      className="surface-band border-t border-line py-3.5 sm:py-4 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-[1320px] mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-[13px] sm:text-[14px] font-semibold text-ink">
        <a
          href={BUSINESS.googleProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 min-h-[40px] hover:text-cobalt hover:underline underline-offset-4"
        >
          <GoogleGMarkInline />
          <span>Read verified Google reviews</span>
          <ArrowUpRight className="w-4 h-4 shrink-0 text-cobalt" aria-hidden="true" />
        </a>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-muted font-medium">
          <span className="inline-flex items-center gap-1.5 text-ink font-semibold">
            <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <span>2+ years building client sites &amp; AI</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink font-semibold">
            <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <span>Direct with Faraz in Toronto</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-ink font-semibold">
            <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <span>Clear written quotes — no hidden fees</span>
          </span>
        </div>
      </div>
    </section>
  );
}

function GoogleGMarkInline() {
  return <GoogleGIcon />;
}

export function HomeCallerDemo() {
  const { demoTrade, setSelectedTrade, setDemoTrade } = useTrade();
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [cueIndex, setCueIndex] = useState<number>(-1);
  const [swapTick, setSwapTick] = useState<number>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const timerRef = useRef<number | null>(null);

  const activeTrade =
    DEMO_TRADES.find((t) => t.id === demoTrade) || DEMO_TRADES[1]; // HVAC initial demonstration

  const stopReplay = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCueIndex(-1);
  };

  const startReplay = () => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      stopReplay();
      return;
    }
    stopReplay();
    const step = (idx: number) => {
      if (idx > 3) {
        stopReplay();
        return;
      }
      setCueIndex(idx);
      timerRef.current = window.setTimeout(() => step(idx + 1), 1180);
    };
    step(0);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") stopReplay();
    };
    const onVisibility = () => {
      if (document.hidden) stopReplay();
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (mq.matches) stopReplay();
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    if (mq.addEventListener) mq.addEventListener("change", onMotionChange);

    let io: IntersectionObserver | undefined;
    if (sectionRef.current && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => !e.isIntersecting)) stopReplay();
        },
        { threshold: 0.1 }
      );
      io.observe(sectionRef.current);
    }

    return () => {
      stopReplay();
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility);
      if (mq.removeEventListener) mq.removeEventListener("change", onMotionChange);
      io?.disconnect();
    };
  }, []);

  const handleTradeChange = (newId: string) => {
    stopReplay();
    setDemoTrade(newId);
    setSelectedTrade(newId);
    setSwapTick((n) => n + 1);
    const chosen = DEMO_TRADES.find((t) => t.id === newId);
    if (chosen) {
      setStatusMessage(`${chosen.label} example updated.`);
    }
  };

  const isPlaying = cueIndex >= 0;

  return (
    <section
      ref={sectionRef}
      id="demo"
      data-surface="light"
      className="surface-band py-12 sm:py-16 px-4 sm:px-6 border-y border-line scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 lg:gap-16 items-center">
        <div>
          <p className="afb-label mb-3">See how it works</p>
          <h2 className="font-heading text-[30px] sm:text-[40px] font-bold text-ink leading-[1.1]">
            What does the caller see?
          </h2>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 my-5">
            <label
              htmlFor="demo-trade-select"
              className="text-base font-semibold text-muted"
            >
              Business type
            </label>
            <select
              id="demo-trade-select"
              value={activeTrade.id}
              onChange={(e) => handleTradeChange(e.target.value)}
              className="min-h-[46px] min-w-[220px] px-3.5 py-2 rounded-[9px] border border-control-border bg-paper text-ink font-semibold text-[15px]"
            >
              {DEMO_TRADES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => (isPlaying ? stopReplay() : startReplay())}
              className="replay-only-motion inline-flex items-center gap-2 min-h-[44px] px-4 rounded-[9px] border border-control-border bg-transparent hover:bg-paper text-cobalt font-semibold text-[15px] cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>Stop example</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>Replay example</span>
                </>
              )}
            </button>

            <Link
              href="/ai-front-desk"
              className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
            >
              <span>View all AI Front Desk features</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <span role="status" aria-atomic="true" className="sr-only">
            {statusMessage}
          </span>
        </div>

        {/* Example conversation card */}
        <div
          key={swapTick}
          className={`surface-card p-5 sm:p-6 flex flex-col gap-3 ${
            swapTick > 0 ? "afb-swap" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
            <span className="inline-flex items-center gap-2 font-bold text-ink text-[15px]">
              <MessageSquare className="w-5 h-5 text-cobalt" aria-hidden="true" />
              <span>Example conversation</span>
            </span>
            <span className="text-xs font-semibold text-muted">
              Fictional customer · {activeTrade.label}
            </span>
          </div>

          <div
            className={`flex items-center gap-2 text-xs sm:text-[13px] font-semibold text-muted rounded-lg px-2 py-1 ${
              cueIndex === 0 ? "demo-cue" : ""
            }`}
          >
            <PhoneMissed className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <span>Missed call · 9:42 pm</span>
          </div>

          <div
            className={`self-start max-w-[85%] bg-band text-ink rounded-[4px_14px_14px_14px] px-4 py-3 text-[15px] leading-snug ${
              cueIndex === 1 ? "demo-cue" : ""
            }`}
          >
            <span>
              Sorry we missed your call. I’m the AI assistant. What do you need help with?
            </span>
            <time className="block text-right text-[11px] text-muted mt-1">
              9:42 pm
            </time>
          </div>

          <div
            className={`self-end max-w-[85%] rounded-[14px_4px_14px_14px] px-4 py-3 text-[15px] leading-snug ${
              cueIndex === 2 ? "demo-cue" : ""
            }`}
            style={{
              backgroundColor: "var(--afb-visitor-bg)",
              color: "var(--afb-visitor-text)",
            }}
          >
            <span>{activeTrade.customerMsg}</span>
            <time className="block text-right text-[11px] opacity-85 mt-1">
              9:43 pm
            </time>
          </div>

          <div
            className={`pt-2 border-t border-line text-[13px] flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 rounded-lg px-2 py-1 ${
              cueIndex === 3 ? "demo-cue" : ""
            }`}
          >
            <span className="font-bold text-cobalt shrink-0">Next step</span>
            <span className="text-muted font-medium">
              {activeTrade.handover} A callback request is not a booked job.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeProofBand() {
  const realClients = portfolioProjects.filter((p) => p.isRealClient);
  const [previewProject, setPreviewProject] = useState<PortfolioProject | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const openPreview = (proj: PortfolioProject, trigger: HTMLButtonElement) => {
    openerRef.current = trigger;
    setPreviewProject(proj);
    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
    requestAnimationFrame(() => closeBtnRef.current?.focus());
  };

  const closePreview = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
    setPreviewProject(null);
    openerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onClose = () => {
      setPreviewProject(null);
      openerRef.current?.focus({ preventScroll: true });
    };
    dlg.addEventListener("close", onClose);
    return () => dlg.removeEventListener("close", onClose);
  }, []);

  return (
    <section
      id="work"
      data-surface="dark"
      className="surface-dark py-16 sm:py-20 px-4 sm:px-6 scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto">
        <p className="afb-label mb-3">Client work</p>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-white leading-[1.08]">
            Websites I’ve built
          </h2>
          <a
            href={BUSINESS.googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] font-bold text-white hover:underline underline-offset-4"
          >
            <Star
              className="w-4 h-4 shrink-0"
              style={{ color: "var(--afb-star-dark)", fill: "var(--afb-star-dark)" }}
              aria-hidden="true"
            />
            <span>Read reviews on Google</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-9">
          {realClients.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between min-w-0 rounded-[14px] border border-white/15 bg-white/[0.04] p-4"
            >
              <div>
                <div className="aspect-[16/10] rounded-[10px] overflow-hidden bg-[#203752] border border-white/15 afb-lift">
                  {/* Unmodified real project screenshot — crisp object-cover object-top */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image}
                    alt={`${project.title} website screenshot`}
                    width={640}
                    height={400}
                    loading="lazy"
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-dark mt-3.5">
                  {project.category}
                </p>
                <h3 className="font-heading text-lg font-bold text-white mt-1 leading-snug">
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                  >
                    <span>{project.title}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </h3>
                <p className="text-xs sm:text-sm text-supporting mt-1.5 leading-relaxed line-clamp-3">
                  {project.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {project.technologies.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-white/10 text-white/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-4 pt-3 border-t border-white/15 text-xs sm:text-sm">
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="font-bold text-white underline underline-offset-4 hover:text-accent-dark min-h-[44px] inline-flex items-center"
                >
                  Case study
                </Link>
                <button
                  type="button"
                  onClick={(e) => openPreview(project, e.currentTarget)}
                  className="font-semibold text-supporting hover:text-white underline underline-offset-4 min-h-[44px] inline-flex items-center cursor-pointer"
                >
                  View project
                </button>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-supporting hover:text-white inline-flex items-center gap-1 min-h-[44px]"
                  >
                    <span>Live site</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8 flex justify-start">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 min-h-[44px] font-bold text-white hover:text-accent-dark hover:underline underline-offset-4"
          >
            <span>Explore all client work</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Native dialog for real screenshot preview */}
      <dialog
        ref={dialogRef}
        aria-labelledby="project-preview-heading"
        className="afb-dialog w-[min(94vw,560px)]"
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            const r = dialogRef.current.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            ) {
              closePreview();
            }
          }
        }}
      >
        {previewProject && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-cobalt">
                  {previewProject.category}
                </p>
                <h3
                  id="project-preview-heading"
                  className="font-heading text-2xl font-bold text-ink"
                >
                  {previewProject.title}
                </h3>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closePreview}
                className="min-h-[44px] px-4 rounded-full border border-control-border text-sm font-bold text-ink hover:bg-band cursor-pointer shrink-0"
              >
                Close
              </button>
            </div>

            <div className="rounded-[10px] overflow-hidden border border-line bg-[#0B1831]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewProject.image}
                alt={`${previewProject.title} full screenshot`}
                width={960}
                height={600}
                className="w-full h-auto object-contain block"
              />
            </div>

            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {previewProject.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-line">
              <Link
                href={`/portfolio/${previewProject.slug}`}
                onClick={closePreview}
                className="btn-primary !min-h-[44px] !text-sm"
              >
                <span>Open {previewProject.title} case study</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              {previewProject.liveUrl && (
                <a
                  href={previewProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary !min-h-[44px] !text-sm"
                >
                  <span>Visit live website</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={closePreview}
                className="text-sm font-semibold text-muted hover:text-ink underline underline-offset-4 min-h-[44px] px-2 cursor-pointer"
              >
                Close preview
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

export function HomeEmailAgentSection() {
  const { triggerBookingFlow } = useTrade();

  const handleDiscussAgent = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    triggerBookingFlow({ service: "AI Agents", whatsapp: false });
    document.getElementById("booking")?.scrollIntoView({ block: "start" });
  };

  return (
    <section
      id="inbox"
      data-surface="light"
      className="surface-paper py-16 sm:py-20 px-4 sm:px-6 scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div>
          <p className="afb-label mb-3">AI agents &amp; chatbots</p>
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
            Who replies when you’re busy?
          </h2>
          <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-4 max-w-[56ch]">
            I build website chatbots that answer customer questions using your own service details, collect enquiries and pass tricky questions to your team.
          </p>
          <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-3 max-w-[56ch]">
            I build AI agents that read new enquiries, sort them by topic and draft replies in your business’s tone. You decide which routine answers can go out automatically and which need your approval.
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-6">
            <a
              href="#booking"
              onClick={handleDiscussAgent}
              className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4"
            >
              <span>Discuss an email agent</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <Link
              href="/services/ai-chatbots"
              className="inline-flex items-center gap-1.5 min-h-[44px] font-semibold text-ink underline underline-offset-4 hover:text-cobalt"
            >
              <span>Explore website chatbots</span>
            </Link>
            <Link
              href="/services/ai-agents#email-replies"
              className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-muted hover:text-cobalt underline underline-offset-4"
            >
              <span>How email reply review works</span>
            </Link>
          </div>
        </div>

        {/* Labelled fictional inbox example (no fake live feed, no mailbox connection) */}
        <div className="surface-band border border-line rounded-[20px] p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-line">
            <strong className="font-heading text-xl font-bold text-ink">
              Inbox example
            </strong>
            <span className="text-xs font-bold text-cobalt">
              Fictional enquiry
            </span>
          </div>

          <div className="py-4 border-b border-line">
            <span className="block text-xs font-bold text-cobalt">
              Customer · Airport pickup
            </span>
            <p className="text-ink text-base mt-1.5 leading-relaxed">
              “Can you pick up four people from Pearson on Friday? How much is it?”
            </p>
          </div>

          <div className="surface-card p-4 my-4">
            <span className="block text-xs font-bold text-cobalt">
              AI draft · Awaiting review
            </span>
            <p className="text-ink text-base mt-1.5 leading-relaxed">
              “Thanks for reaching out! What time does your flight land, where are you headed and how many bags will you have? Our team can then check availability and quote the ride.”
            </p>
          </div>

          <p className="text-sm text-muted leading-relaxed">
            <strong className="text-ink">Outcome ·</strong> The dispatcher gets the draft. No price or booking is confirmed.
          </p>
        </div>
      </div>
    </section>
  );
}

const MISSED_RANGES = [
  { label: "1 to 2", min: 1, max: 2 },
  { label: "3 to 5", min: 3, max: 5 },
  { label: "6 to 10", min: 6, max: 10 },
  { label: "11 to 15", min: 11, max: 15 },
] as const;

const JOB_VALUES = [200, 400, 800, 1200] as const;

const BOOKING_SHARES = [
  { label: "1 in 5", divisor: 5 },
  { label: "1 in 4", divisor: 4 },
  { label: "1 in 3", divisor: 3 },
  { label: "1 in 2", divisor: 2 },
] as const;

export function HomeMissedCallCalculator() {
  const { selectedTrade, triggerBookingFlow } = useTrade();

  const [missedIdx, setMissedIdx] = useState<number>(1); // 3 to 5
  const [jobValueIdx, setJobValueIdx] = useState<number>(1); // CA$400
  const [shareIdx, setShareIdx] = useState<number>(1); // 1 in 4
  const [manuallyEditedJob, setManuallyEditedJob] = useState<boolean>(false);
  const [showEmailForm, setShowEmailForm] = useState<boolean>(false);
  const [emailInput, setEmailInput] = useState<string>("");
  const [emailOptIn, setEmailOptIn] = useState<boolean>(false);
  const [emailNotice, setEmailNotice] = useState<string>("");

  // Sync editable job-value preset when visitor deliberately selects a trade (unless manually edited)
  useEffect(() => {
    if (!selectedTrade || manuallyEditedJob) return;
    const matched = DEMO_TRADES.find((t) => t.id === selectedTrade.toLowerCase());
    if (matched) {
      const idx = JOB_VALUES.indexOf(matched.defaultJobValue as (typeof JOB_VALUES)[number]);
      if (idx >= 0) setJobValueIdx(idx);
    }
  }, [selectedTrade, manuallyEditedJob]);

  const range = MISSED_RANGES[missedIdx];
  const jobValue = JOB_VALUES[jobValueIdx];
  const share = BOOKING_SHARES[shareIdx];

  const unit = (jobValue * 4) / share.divisor;
  const low = Math.round(range.min * unit);
  const high = Math.round(range.max * unit);
  const formattedRange = `CA$${low.toLocaleString("en-CA")} to $${high.toLocaleString("en-CA")}`;

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackEvent("book_call_click", { location: "calculator", service: "AI Front Desk" });
    triggerBookingFlow({ service: "AI Front Desk", whatsapp: false });
    document.getElementById("booking")?.scrollIntoView({ block: "start" });
  };

  const handleEmailEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
      setEmailNotice("Enter an email address like name@example.com.");
      return;
    }
    setEmailNotice(
      `Local preview only • Estimate (${formattedRange}) would be emailed to ${emailInput.trim()} after Phase 1A approval. No email was sent.`
    );
  };

  return (
    <section
      id="calculator"
      data-surface="light"
      className="surface-paper py-16 sm:py-20 px-4 sm:px-6 border-t border-line scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
        <div>
          <p className="afb-label mb-3">Missed-call calculator</p>
          <h2 className="font-heading text-[32px] sm:text-[44px] font-bold text-ink leading-[1.08]">
            What could those calls be worth?
          </h2>
          <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-4 max-w-[54ch]">
            Try your own numbers. These editable examples show a hypothetical job-value range over four weeks.
          </p>
          <p className="text-sm text-muted leading-relaxed mt-3 max-w-[54ch]">
            Home services missed-call figures ranged from{" "}
            <a
              href="https://www.callrail.com/blog/callrail-releases-benchmark-report"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cobalt underline underline-offset-2 font-semibold"
            >
              14% in CallRail’s report
            </a>{" "}
            to{" "}
            <a
              href="https://www.invoca.com/blog/how-many-phone-calls-are-you-missing"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cobalt underline underline-offset-2 font-semibold"
            >
              27% in Invoca’s analysis
            </a>
            .
          </p>

          <Link
            href="/portfolio/royal-twelve-limo"
            className="inline-flex items-center gap-2 min-h-[44px] mt-5 font-bold text-cobalt hover:underline underline-offset-4"
          >
            <span>See the Royal Twelve Limo project</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="surface-card p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="calc-missed" className="text-[15px] font-semibold text-ink">
              Missed calls per week
            </label>
            <select
              id="calc-missed"
              value={missedIdx}
              onChange={(e) => {
                const next = Number(e.target.value);
                setMissedIdx(next);
                trackEvent("calculator_interaction", {
                  missed_range: MISSED_RANGES[next].label,
                  job_value_band: `CA$${JOB_VALUES[jobValueIdx]}`,
                  share_range: BOOKING_SHARES[shareIdx].label,
                });
              }}
              className="min-h-[44px] min-w-[140px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink font-semibold text-[15px]"
            >
              {MISSED_RANGES.map((r, i) => (
                <option key={r.label} value={i}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="calc-job" className="text-[15px] font-semibold text-ink">
              Average job value (editable example)
            </label>
            <select
              id="calc-job"
              value={jobValueIdx}
              onChange={(e) => {
                setManuallyEditedJob(true);
                setJobValueIdx(Number(e.target.value));
              }}
              className="min-h-[44px] min-w-[140px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink font-semibold text-[15px]"
            >
              {JOB_VALUES.map((v, i) => (
                <option key={v} value={i}>
                  CA${v.toLocaleString("en-CA")}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="calc-share" className="text-[15px] font-semibold text-ink">
              Share that might book
            </label>
            <select
              id="calc-share"
              value={shareIdx}
              onChange={(e) => setShareIdx(Number(e.target.value))}
              className="min-h-[44px] min-w-[140px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink font-semibold text-[15px]"
            >
              {BOOKING_SHARES.map((s, i) => (
                <option key={s.label} value={i}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-line">
            <strong
              key={formattedRange}
              role="status"
              aria-atomic="true"
              className="block font-heading text-[30px] sm:text-[38px] font-bold text-cobalt leading-tight tracking-[-0.03em] afb-swap"
            >
              {formattedRange}
            </strong>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Estimate only — not a guarantee. Four-week hypothetical example ({range.label} calls × CA${jobValue.toLocaleString("en-CA")} × {share.label} × 4 weeks).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a href="#booking" onClick={handleBookClick} className="btn-primary">
              <span>Book a free call</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => {
                setShowEmailForm((prev) => !prev);
                setEmailNotice("");
              }}
              aria-expanded={showEmailForm}
              className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt text-[15px] hover:underline underline-offset-4 cursor-pointer"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Email me a copy of this estimate</span>
            </button>
          </div>

          {showEmailForm && (
            <form
              onSubmit={handleEmailEstimate}
              className="p-4 rounded-[10px] bg-band border border-line space-y-3 afb-swap"
              noValidate
            >
              <label htmlFor="calc-email" className="block text-sm font-bold text-ink">
                Email address for your copy (local preview)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="calc-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@example.com"
                  className="flex-1 min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                />
                <button type="submit" className="btn-primary !min-h-[44px] !px-4 !text-sm">
                  Preview send
                </button>
              </div>
              <label className="flex items-start gap-2 text-xs text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailOptIn}
                  onChange={(e) => setEmailOptIn(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#1B54D4]"
                />
                <span>Optional: also send practical missed-call tips. Unsubscribe anytime.</span>
              </label>
              {emailNotice && (
                <p role="status" className="text-xs font-semibold text-cobalt">
                  {emailNotice}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
