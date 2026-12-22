"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight, Pause, Play, PhoneMissed, Sparkles } from "lucide-react";

type ShowcaseTab = "websites" | "agents" | "video";

const TABS: { id: ShowcaseTab; label: string; shortLabel: string }[] = [
  { id: "websites", label: "Websites", shortLabel: "Websites" },
  { id: "agents", label: "AI Agents", shortLabel: "AI Agents" },
  { id: "video", label: "Video Editing", shortLabel: "Video" },
];

const CLIENT_WEBSITES = [
  {
    id: "elite",
    name: "Elite Class Limo",
    domain: "eliteclasslimo.ca",
    url: "https://eliteclasslimo.ca/",
    image: "/images/showcase/site-elite.webp",
    fallback: "/images/elite-class-limo-website.webp",
    tag: "GTA Chauffeur Website",
  },
  {
    id: "royal",
    name: "Royal Twelve Limo",
    domain: "royaltwelvelimo.com",
    url: "https://royaltwelvelimo.com/",
    image: "/images/showcase/site-royal.webp",
    fallback: "/images/royal-twelve-limo-website.webp",
    tag: "Airport Quotes & AI Concierge",
  },
  {
    id: "tabreed",
    name: "Tabreed HVAC Riyadh",
    domain: "tabreed-riyadh",
    url: "https://xn-----dtdablc2brf0dwhzar8c3afaf.com/",
    image: "/images/showcase/site-tabreed.webp",
    fallback: "/images/tabreed-riyadh.webp",
    tag: "HVAC Service Platform",
  },
  {
    id: "stn",
    name: "STN Trucking Ltd.",
    domain: "infostntrucking.ca",
    url: "https://infostntrucking.ca/",
    image: "/images/showcase/site-stn.webp",
    fallback: "/images/stn-trucking.webp",
    tag: "Commercial Fleet & Quotes",
  },
] as const;

interface AgentScenario {
  id: string;
  badge: string;
  eventLine: string;
  messages: { role: "ai" | "customer"; text: string }[];
  outcome: string;
}

const AGENT_SCENARIOS: AgentScenario[] = [
  {
    id: "missed-call",
    badge: "Missed customer call",
    eventLine: "Missed customer call · Auto text-back",
    messages: [
      { role: "ai", text: "Hi! Sorry we missed your call. How can we help?" },
      { role: "customer", text: "I need a plumber today." },
      { role: "ai", text: "Of course! What is your postal code?" },
    ],
    outcome: "Lead qualified · Callback sent to plumber",
  },
  {
    id: "lead-qual",
    badge: "Lead qualification",
    eventLine: "Website enquiry · Airport quote",
    messages: [
      { role: "customer", text: "Pickup for 4 from Pearson on Friday?" },
      { role: "ai", text: "Happy to help! What time does your flight land and how many bags?" },
      { role: "customer", text: "6:30 PM, Terminal 1, 4 suitcases." },
    ],
    outcome: "Draft queued for dispatcher review",
  },
  {
    id: "appt-support",
    badge: "Appointment booking",
    eventLine: "After-hours chat · Customer support",
    messages: [
      { role: "customer", text: "Do you have a furnace tech in Etobicoke tomorrow?" },
      { role: "ai", text: "Yes, we serve Etobicoke! Share your name and issue to request a morning slot." },
      { role: "customer", text: "No heat — please call Sam at 9 AM." },
    ],
    outcome: "Slot request logged for team confirmation",
  },
];

interface VideoShowcaseItem {
  id: string;
  title: string;
  technique: string;
  mode: "split" | "single";
  beforeSrc?: string;
  beforePoster?: string;
  afterSrc: string;
  afterPoster: string;
  href: string;
}

/**
 * Compressed 7-second preview clips (0.28–0.61 MB each) for lightweight hero auto-rotation.
 * Full-length original MP4s remain untouched on /video-editing#edits for user-initiated playback.
 * Never downloads multiple multi-MB videos simultaneously in the hero.
 */
const VIDEO_SHOWCASES: VideoShowcaseItem[] = [
  {
    id: "canada-split",
    title: "Canada vs Pakistan",
    technique: "Raw frame vs Edited · Dynamic cuts",
    mode: "split",
    beforePoster: "/images/videos/thumb-canada-raw.webp",
    afterSrc: "/videos/preview-canada.mp4",
    afterPoster: "/images/videos/cover-canada-reel.webp",
    href: "/video-editing#edits",
  },
  {
    id: "canada-3d",
    title: "Canada vs Pakistan in 3D",
    technique: "Text behind the speaker · 3D depth",
    mode: "single",
    afterSrc: "/videos/preview-master.mp4",
    afterPoster: "/images/videos/cover-canada-reel.webp",
    href: "/video-editing#edits",
  },
  {
    id: "asal-split",
    title: "Asal Kamyabi",
    technique: "Raw frame vs Edited · Captions & VFX",
    mode: "split",
    beforePoster: "/images/videos/thumb-asal-raw.webp",
    afterSrc: "/videos/preview-asal.mp4",
    afterPoster: "/images/videos/thumb-after-cash.webp",
    href: "/video-editing#edits",
  },
  {
    id: "vfx-mask",
    title: "Cash Effect Breakdown",
    technique: "Masking & VFX · Subject separation",
    mode: "single",
    afterSrc: "/videos/preview-vfx.mp4",
    afterPoster: "/images/videos/thumb-vfx.webp",
    href: "/video-editing#edits",
  },
  {
    id: "motion-broll",
    title: "Animated B-roll",
    technique: "Motion graphics · Custom cutaways",
    mode: "single",
    afterSrc: "/videos/preview-motion.mp4",
    afterPoster: "/images/videos/thumb-motion.webp",
    href: "/video-editing#edits",
  },
  {
    id: "asal-full",
    title: "Asal Kamyabi Kya Hai?",
    technique: "Roman Urdu captions · Cinematic cuts",
    mode: "single",
    afterSrc: "/videos/preview-asal.mp4",
    afterPoster: "/images/videos/thumb-asal.webp",
    href: "/video-editing#edits",
  },
];

// Phase timings (ms)
const SITE_STEP_MS = 4000; // 4s per website x 4 = 16s
const AGENT_PHASE_MS = 7200; // ~7.2s per AI Agent demo
const VIDEO_STEP_MS = 6000; // 6s x 2 highlights = 12s per Video Editing phase

export default function HeroPortfolioShowcase() {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("websites");
  const [siteIdx, setSiteIdx] = useState<number>(0);
  const [agentIdx, setAgentIdx] = useState<number>(0);
  const [agentVisibleSteps, setAgentVisibleSteps] = useState<number>(0); // 0=typing1,1=m1,2=m2,3=typing2,4=m3+outcome
  const [videoIdx, setVideoIdx] = useState<number>(0);
  const [videoCycleBase, setVideoCycleBase] = useState<number>(0);

  const [userPaused, setUserPaused] = useState<boolean>(false);
  const [hoverPaused, setHoverPaused] = useState<boolean>(false);
  const [inView, setInView] = useState<boolean>(true);
  const [tabHidden, setTabHidden] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const videoElsRef = useRef<HTMLVideoElement[]>([]);
  const tabBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [underline, setUnderline] = useState<{ left: number; width: number }>({
    left: 0,
    width: 64,
  });

  const isRunning = !userPaused && !hoverPaused && inView && !tabHidden && !reducedMotion;

  // Measure active tab underline so it glides pixel-accurately at every viewport width
  useEffect(() => {
    const idx = TABS.findIndex((t) => t.id === activeTab);
    const update = () => {
      const btn = tabBtnRefs.current[idx];
      if (!btn) return;
      setUnderline({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [activeTab]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener("change", onChange);
    };
  }, []);

  // Pause when hero leaves viewport or browser tab is hidden
  useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.15 }
    );
    io.observe(node);

    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Sync video playback with running/inView state
  useEffect(() => {
    videoElsRef.current.forEach((v) => {
      if (!v) return;
      if (activeTab === "video" && !userPaused && inView && !tabHidden && !reducedMotion) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [activeTab, videoIdx, userPaused, inView, tabHidden, reducedMotion]);

  // Preload only the NEXT website preview image when Websites tab is active
  useEffect(() => {
    if (activeTab !== "websites") return;
    const nextSite = CLIENT_WEBSITES[(siteIdx + 1) % CLIENT_WEBSITES.length];
    const img = new window.Image();
    img.src = nextSite.image;
  }, [activeTab, siteIdx]);

  // Staggered typing & message reveal inside AI Agents tab
  useEffect(() => {
    if (activeTab !== "agents") return;
    if (reducedMotion) {
      setAgentVisibleSteps(4);
      return;
    }
    setAgentVisibleSteps(0);
    const t1 = window.setTimeout(() => setAgentVisibleSteps(1), 650);
    const t2 = window.setTimeout(() => setAgentVisibleSteps(2), 1900);
    const t3 = window.setTimeout(() => setAgentVisibleSteps(3), 2700);
    const t4 = window.setTimeout(() => setAgentVisibleSteps(4), 3750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [activeTab, agentIdx, reducedMotion]);

  // Master automatic rotation & thin progress bar driver
  const advanceStep = useCallback(() => {
    if (activeTab === "websites") {
      if (siteIdx < CLIENT_WEBSITES.length - 1) {
        setSiteIdx((i) => i + 1);
      } else {
        setSiteIdx(0);
        setActiveTab("agents");
      }
    } else if (activeTab === "agents") {
      setAgentIdx((i) => (i + 1) % AGENT_SCENARIOS.length);
      setVideoIdx(videoCycleBase);
      setActiveTab("video");
    } else {
      // Show 2 distinct video highlights per 12s cycle, then advance base for next cycle
      const secondInCycle = (videoCycleBase + 1) % VIDEO_SHOWCASES.length;
      if (videoIdx === videoCycleBase) {
        setVideoIdx(secondInCycle);
      } else {
        setVideoCycleBase((b) => (b + 2) % VIDEO_SHOWCASES.length);
        setSiteIdx(0);
        setActiveTab("websites");
      }
    }
  }, [activeTab, siteIdx, videoIdx, videoCycleBase]);

  useEffect(() => {
    if (!isRunning) return;
    const stepMs =
      activeTab === "websites"
        ? SITE_STEP_MS
        : activeTab === "agents"
        ? AGENT_PHASE_MS
        : VIDEO_STEP_MS;

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      if (now - start >= stepMs) {
        advanceStep();
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isRunning, activeTab, siteIdx, agentIdx, videoIdx, advanceStep]);

  const handleManualTab = (tab: ShowcaseTab) => {
    setActiveTab(tab);
    setUserPaused(true);
  };

  const currentSite = CLIENT_WEBSITES[siteIdx];
  const currentAgent = AGENT_SCENARIOS[agentIdx];
  const currentVideo = VIDEO_SHOWCASES[videoIdx];

  return (
    <div
      ref={cardRef}
      data-surface="light"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHoverPaused(true);
      }}
      onPointerLeave={() => setHoverPaused(false)}
      className="surface-card rounded-[14px] sm:rounded-[16px] p-1.5 sm:p-2.5 border border-line/90 shadow-[0_14px_34px_-12px_rgba(16,32,68,0.18)] w-full text-ink"
    >
      {/* Single clean tab header with ONE active-tab underline (no double blue line) + Pause/Play */}
      <div className="flex items-center justify-between gap-1 pb-1.5 mb-1.5 sm:mb-2 border-b border-line/70">
        <div
          role="tablist"
          aria-label="Live portfolio showcase"
          className="relative flex items-center justify-between flex-1 min-w-0 pr-0.5"
        >
          {TABS.map((tab, i) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabBtnRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`hero-tab-${tab.id}`}
                aria-selected={selected}
                aria-controls={`hero-panel-${tab.id}`}
                onClick={() => handleManualTab(tab.id)}
                className={`min-h-[28px] sm:min-h-[32px] px-0.5 sm:px-1 text-[9px] sm:text-[10.5px] lg:text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selected ? "text-cobalt" : "text-ink/75 hover:text-cobalt"
                }`}
              >
                <span className="xl:hidden">{tab.shortLabel}</span>
                <span className="hidden xl:inline">{tab.label}</span>
              </button>
            );
          })}
          {/* Single elegant active-tab indicator gliding smoothly on the bottom divider */}
          <span
            aria-hidden="true"
            className="absolute -bottom-[7px] left-0 h-[2px] rounded-full bg-cobalt transition-all duration-300 ease-out"
            style={{
              width: `${underline.width}px`,
              transform: `translateX(${underline.left}px)`,
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          aria-label={userPaused ? "Play automatic showcase" : "Pause automatic showcase"}
          title={userPaused ? "Play automatic showcase" : "Pause automatic showcase"}
          className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-md border border-line bg-band/70 text-ink hover:text-cobalt hover:border-cobalt cursor-pointer shrink-0"
        >
          {userPaused ? (
            <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Fixed-height showcase stage (-10% further refined scale, ZERO layout shift across all 3 phases) */}
      <div className="relative h-[104px] sm:h-[138px] lg:h-[153px] rounded-[9px] sm:rounded-[11px] overflow-hidden bg-[#0B1831] border border-line/60">
        {/* PHASE 1: WEBSITES */}
        {activeTab === "websites" && (
          <div
            role="tabpanel"
            id="hero-panel-websites"
            aria-labelledby="hero-tab-websites"
            key={currentSite.id}
            className="relative w-full h-full afb-showcase-fade"
          >
            {/* Tall real website screenshot scrolling smoothly from hero down */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentSite.image}
              onError={(e) => {
                const target = e.currentTarget;
                if (!target.dataset.fb) {
                  target.dataset.fb = "1";
                  target.src = currentSite.fallback;
                }
              }}
              alt={`${currentSite.name} website screenshot preview`}
              width={720}
              height={1460}
              loading="eager"
              decoding="async"
              className={`w-full h-auto block ${
                isRunning ? "afb-site-scroll" : ""
              }`}
            />

            {/* Clean bottom info strip with verified external site link + 4-site switcher dots */}
            <div className="absolute inset-x-0 bottom-0 bg-[#081329]/90 px-2.5 py-2 flex items-center justify-between gap-2 text-white">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-bold leading-tight truncate">
                  {currentSite.name}
                </p>
                <p className="text-[10px] text-[#C7D6ED] leading-tight truncate">
                  Preview · {currentSite.tag}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-1" aria-label="Select client website">
                  {CLIENT_WEBSITES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSiteIdx(idx);
                      }}
                      aria-label={`Preview ${s.name}`}
                      className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                        idx === siteIdx ? "bg-[#FFFFFF] w-4" : "bg-[#FFFFFF]/45 hover:bg-[#FFFFFF]/75"
                      }`}
                    />
                  ))}
                </div>
                <a
                  href={currentSite.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#FFFFFF] text-[#0B42C6] text-[10px] sm:text-[11px] font-bold hover:bg-[#F0F5FF] whitespace-nowrap"
                >
                  <span>Live</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: AI AGENTS */}
        {activeTab === "agents" && (
          <div
            role="tabpanel"
            id="hero-panel-agents"
            aria-labelledby="hero-tab-agents"
            key={currentAgent.id}
            className="w-full h-full surface-paper p-2 sm:p-3 flex flex-col justify-between afb-showcase-fade"
          >
            <div className="flex items-center justify-between gap-1 pb-1 sm:pb-1.5 border-b border-line">
              <span className="inline-flex items-center gap-1 text-[9.5px] sm:text-[11px] font-bold text-cobalt truncate">
                <PhoneMissed className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{currentAgent.eventLine}</span>
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-muted shrink-0">
                Illustrative
              </span>
            </div>

            <div className="flex-1 flex flex-col justify-center gap-1 sm:gap-1.5 py-1 sm:py-1.5 overflow-hidden">
              {/* Typing indicator before message 1 */}
              {agentVisibleSteps === 0 && (
                <div className="self-start px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-band text-cobalt text-xs font-bold inline-flex items-center gap-1">
                  <span className="afb-dot" />
                  <span className="afb-dot [animation-delay:140ms]" />
                  <span className="afb-dot [animation-delay:280ms]" />
                </div>
              )}

              {agentVisibleSteps >= 1 && (
                <div
                  className={`max-w-[92%] sm:max-w-[88%] px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-[9px] sm:rounded-[10px] text-[10px] sm:text-xs leading-tight sm:leading-snug afb-showcase-fade ${
                    currentAgent.messages[0].role === "ai"
                      ? "self-start bg-band text-ink"
                      : "self-end text-white"
                  }`}
                  style={
                    currentAgent.messages[0].role === "customer"
                      ? { backgroundColor: "var(--afb-visitor-bg)" }
                      : undefined
                  }
                >
                  <strong className="mr-1 text-[9.5px] sm:text-[10px] opacity-80">
                    {currentAgent.messages[0].role === "ai" ? "AI:" : "Customer:"}
                  </strong>
                  {currentAgent.messages[0].text}
                </div>
              )}

              {agentVisibleSteps >= 2 && (
                <div
                  className={`max-w-[90%] sm:max-w-[85%] px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-[9px] sm:rounded-[10px] text-[10px] sm:text-xs leading-tight sm:leading-snug afb-showcase-fade ${
                    currentAgent.messages[1].role === "ai"
                      ? "self-start bg-band text-ink"
                      : "self-end text-white"
                  }`}
                  style={
                    currentAgent.messages[1].role === "customer"
                      ? { backgroundColor: "var(--afb-visitor-bg)" }
                      : undefined
                  }
                >
                  <strong className="mr-1 text-[9.5px] sm:text-[10px] opacity-85">
                    {currentAgent.messages[1].role === "ai" ? "AI:" : "Customer:"}
                  </strong>
                  {currentAgent.messages[1].text}
                </div>
              )}

              {agentVisibleSteps === 3 && (
                <div className="self-start px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl bg-band text-cobalt text-xs font-bold inline-flex items-center gap-1">
                  <span className="afb-dot" />
                  <span className="afb-dot [animation-delay:140ms]" />
                  <span className="afb-dot [animation-delay:280ms]" />
                </div>
              )}

              {agentVisibleSteps >= 4 && (
                <div
                  className={`max-w-[92%] sm:max-w-[88%] px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-[9px] sm:rounded-[10px] text-[10px] sm:text-xs leading-tight sm:leading-snug afb-showcase-fade ${
                    currentAgent.messages[2].role === "ai"
                      ? "self-start bg-band text-ink"
                      : "self-end text-white"
                  }`}
                  style={
                    currentAgent.messages[2].role === "customer"
                      ? { backgroundColor: "var(--afb-visitor-bg)" }
                      : undefined
                  }
                >
                  <strong className="mr-1 text-[9.5px] sm:text-[10px] opacity-80">
                    {currentAgent.messages[2].role === "ai" ? "AI:" : "Customer:"}
                  </strong>
                  {currentAgent.messages[2].text}
                </div>
              )}
            </div>

            <div className="pt-1 sm:pt-1.5 border-t border-line flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-cobalt truncate">
                <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span className="truncate">{currentAgent.outcome}</span>
              </span>
              <div className="flex items-center gap-1 shrink-0" aria-label="Switch AI example">
                {AGENT_SCENARIOS.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setAgentIdx(idx);
                    }}
                    aria-label={`Example: ${sc.badge}`}
                    className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                      idx === agentIdx ? "bg-cobalt w-4" : "bg-line hover:bg-cobalt/60"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PHASE 3: VIDEO EDITING (REAL PROJECT MP4 FILES — LAZY MOUNTED ONLY WHEN ACTIVE) */}
        {activeTab === "video" && (
          <div
            role="tabpanel"
            id="hero-panel-video"
            aria-labelledby="hero-tab-video"
            key={currentVideo.id}
            className="relative w-full h-full bg-[#070D18] afb-showcase-fade"
          >
            {currentVideo.mode === "split" ? (
              <div className="grid grid-cols-2 w-full h-full gap-[2px] bg-[#0B1831]">
                <div className="relative overflow-hidden h-full">
                  {/* Lightweight raw poster frame — avoids downloading two videos simultaneously */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentVideo.beforePoster}
                    alt={`${currentVideo.title} raw phone footage frame`}
                    width={360}
                    height={640}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#07172F]/85 text-white text-[9px] font-bold">
                    Raw
                  </span>
                </div>
                <div className="relative overflow-hidden h-full">
                  <video
                    ref={(el) => {
                      videoElsRef.current = el ? [el] : [];
                    }}
                    src={currentVideo.afterSrc}
                    poster={currentVideo.afterPoster}
                    muted
                    autoPlay={!reducedMotion && !userPaused}
                    playsInline
                    loop
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#0F48E0] text-white text-[9px] font-bold">
                    Edited
                  </span>
                </div>
              </div>
            ) : (
              <video
                ref={(el) => {
                  videoElsRef.current = el ? [el] : [];
                }}
                src={currentVideo.afterSrc}
                poster={currentVideo.afterPoster}
                muted
                autoPlay={!reducedMotion && !userPaused}
                playsInline
                loop
                preload="metadata"
                className="w-full h-full object-cover"
              />
            )}

            {/* Overlay caption + watch full edit link + 6-clip switcher */}
            <div className="absolute inset-x-0 bottom-0 bg-[#081329]/90 px-2.5 py-2 flex items-center justify-between gap-2 text-white">
              <div className="min-w-0">
                <p className="text-[11px] sm:text-xs font-bold leading-tight truncate">
                  {currentVideo.title}
                </p>
                <p className="text-[10px] text-[#C7D6ED] leading-tight truncate">
                  {currentVideo.technique}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="hidden sm:flex items-center gap-1" aria-label="Select video sample">
                  {VIDEO_SHOWCASES.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setVideoIdx(idx);
                      }}
                      aria-label={`Play ${v.title}`}
                      className={`w-1.5 h-1.5 rounded-full cursor-pointer transition-all ${
                        idx === videoIdx ? "bg-[#FFFFFF] w-3.5" : "bg-[#FFFFFF]/45 hover:bg-[#FFFFFF]/75"
                      }`}
                    />
                  ))}
                </div>
                <Link
                  href={currentVideo.href}
                  className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-[#FFFFFF] text-[#0B42C6] text-[10px] sm:text-[11px] font-bold hover:bg-[#F0F5FF] whitespace-nowrap"
                >
                  <span>Full edit</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
