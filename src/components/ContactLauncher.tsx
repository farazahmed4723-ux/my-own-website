"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { trackEvent } from "@/lib/analytics";
import { BOT_CONFIG, INITIAL_SUGGESTIONS } from "@/lib/ai/config";
import type { ChatAction } from "@/lib/ai/types";
import ChatMessageContent from "@/components/ChatMessageContent";

interface QualificationMeta {
  intentTier: string;
  leadPriority: string;
  shouldOfferCapture: boolean;
  customerName: string | null;
  businessName: string | null;
  industry: string | null;
  location: string | null;
  requiredServices: string[];
  budget: string | null;
  timeline: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  preferredContact: "email" | "phone" | null;
}

const BRIEF_SERVICE_OPTIONS = [
  "Website Development",
  "AI Agents",
  "AI Chatbots",
  "AI Front Desk",
  "Video Editing",
  "AI Automation",
  "Not sure yet",
];

const BRIEF_TIMELINE_OPTIONS = [
  "This month",
  "In 1–3 months",
  "Later or still deciding",
];

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  actions?: ChatAction[];
}

const WELCOME_MESSAGE: UiMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I’m AI by Faraz Assistant (an AI assistant — not Faraz personally). Ask me in English, Urdu (اردو), or Roman Urdu about websites, AI agents, video editing, or real client work, and I can help qualify your project for a free discovery call.",
  actions: INITIAL_SUGGESTIONS,
};

function createIsolatedSessionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `afb-${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
  }
  return `afb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Floating bottom-right "AI by Faraz Assistant" launcher & streaming chat drawer.
 * - Reuses the existing single launcher (zero duplicate widgets).
 * - Never auto-opens.
 * - Clears the hero portrait panel & Faraz Ahmed nameplate on mobile/tablet and shorter desktops.
 * - Integrates directly with the qualified booking gate (#booking / /contact) with zero public phone/wa.me links.
 */
export default function ContactLauncher() {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const {
    isChatOpen,
    setIsChatOpen,
    isFormFocused,
    selectedTrade,
    triggerBookingFlow,
  } = useTrade();

  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState<string>("");
  const [streaming, setStreaming] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [suggestedService, setSuggestedService] = useState<string | null>(null);
  const [suggestedTrade, setSuggestedTrade] = useState<string | null>(null);
  const [avoidFounderOverlap, setAvoidFounderOverlap] = useState<boolean>(false);

  // Sales qualification brief capture state (optional, never forced)
  const [qualMeta, setQualMeta] = useState<QualificationMeta | null>(null);
  const [showBriefForm, setShowBriefForm] = useState<boolean>(false);
  const [briefName, setBriefName] = useState<string>("");
  const [briefBusiness, setBriefBusiness] = useState<string>("");
  const [briefIndustry, setBriefIndustry] = useState<string>("");
  const [briefLocation, setBriefLocation] = useState<string>("");
  const [briefService, setBriefService] = useState<string>("Website Development");
  const [briefBudget, setBriefBudget] = useState<string>("");
  const [briefTimeline, setBriefTimeline] = useState<string>("In 1–3 months");
  const [briefContactType, setBriefContactType] = useState<"email" | "phone">("email");
  const [briefContactValue, setBriefContactValue] = useState<string>("");
  const [briefConsent, setBriefConsent] = useState<boolean>(false);
  const [briefHoneypot, setBriefHoneypot] = useState<string>("");
  const [briefSubmitting, setBriefSubmitting] = useState<boolean>(false);
  const [briefError, setBriefError] = useState<string>("");
  const [briefSubmittedRef, setBriefSubmittedRef] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [keyboardOffset, setKeyboardOffset] = useState<number>(0);
  const [viewportPanelHeight, setViewportPanelHeight] = useState<number | null>(null);

  const wrapRef = useRef<HTMLElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sessionIdRef = useRef<string>("");
  const openedTrackedRef = useRef<boolean>(false);
  const inFlightRef = useRef<boolean>(false);

  // Per-tab isolated visitor session ID
  useEffect(() => {
    if (!sessionIdRef.current) {
      try {
        const existing = sessionStorage.getItem("afb_chat_session_id");
        if (existing) {
          sessionIdRef.current = existing;
        } else {
          const fresh = createIsolatedSessionId();
          sessionIdRef.current = fresh;
          sessionStorage.setItem("afb_chat_session_id", fresh);
        }
      } catch {
        sessionIdRef.current = createIsolatedSessionId();
      }
    }
  }, []);

  // Keep mobile chat drawer & input visible above soft keyboard (iPhone Safari / Android)
  useEffect(() => {
    if (!isChatOpen || typeof window === "undefined" || !window.visualViewport) {
      setKeyboardOffset(0);
      setViewportPanelHeight(null);
      return;
    }

    const vv = window.visualViewport;
    const syncViewport = () => {
      const kbHeight = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setKeyboardOffset(kbHeight);
      if (kbHeight > 80) {
        setViewportPanelHeight(Math.max(260, Math.min(540, Math.round(vv.height - 20))));
      } else {
        setViewportPanelHeight(null);
      }
    };

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);
    return () => {
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
    };
  }, [isChatOpen]);

  // Keep floating button clear of hero portrait panel & founder nameplate
  useEffect(() => {
    if (pathname !== "/") {
      setAvoidFounderOverlap(false);
      return;
    }

    let rafId = 0;
    const checkOverlap = () => {
      rafId = 0;
      const caption = document.getElementById("hero-founder-caption");
      const panel = document.getElementById("hero-portrait-panel");
      if (!caption && !panel) {
        setAvoidFounderOverlap(false);
        return;
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fabW = vw >= 640 ? 156 : 64;
      const fabBottomPad = vw >= 1024 ? 20 : 64;
      const fabTop = vh - fabBottomPad - 64;
      const fabBottom = vh - fabBottomPad + 12;
      const fabLeft = vw - fabW - 24;

      const collides = (el: HTMLElement | null, padY = 24) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return (
          rect.width > 0 &&
          rect.height > 0 &&
          rect.right >= fabLeft - 16 &&
          rect.left <= vw &&
          rect.bottom >= fabTop - padY &&
          rect.top <= fabBottom + padY
        );
      };

      setAvoidFounderOverlap(collides(caption, 28) || (vw < 1024 && collides(panel, 12)));
    };

    const scheduleCheck = () => {
      if (!rafId) rafId = window.requestAnimationFrame(checkOverlap);
    };

    checkOverlap();
    window.addEventListener("scroll", scheduleCheck, { passive: true });
    window.addEventListener("resize", scheduleCheck, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCheck);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, [pathname]);

  const closePanel = useCallback(
    (restoreFocus = false) => {
      setIsChatOpen(false);
      if (restoreFocus) {
        requestAnimationFrame(() =>
          openBtnRef.current?.focus({ preventScroll: true })
        );
      }
    },
    [setIsChatOpen]
  );

  // Focus, Escape, and outside-click handling when drawer is open
  useEffect(() => {
    if (!isChatOpen) return;
    if (!openedTrackedRef.current) {
      openedTrackedRef.current = true;
      trackEvent("chat_open", { page: pathname });
    }
    requestAnimationFrame(() =>
      inputRef.current?.focus({ preventScroll: true })
    );

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        closePanel(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isChatOpen, closePanel, pathname]);

  // Smooth auto-scroll on new messages
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, streaming]);

  const handOffToQualifiedBooking = (service?: string | null, trade?: string | null) => {
    const finalService = service || suggestedService || undefined;
    const finalTrade = trade || suggestedTrade || selectedTrade || undefined;
    trackEvent("chat_booking", {
      service: finalService || "not_specified",
      trade: finalTrade || "other",
    });
    closePanel(false);
    if (pathname === "/") {
      triggerBookingFlow({
        service: finalService,
        trade: finalTrade,
        whatsapp: false,
      });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
      return;
    }
    const params = new URLSearchParams();
    if (finalService) params.set("service", finalService);
    if (finalTrade) params.set("trade", finalTrade);
    const qs = params.toString();
    router.push(qs ? `/contact?${qs}` : "/contact");
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, BOT_CONFIG.maxInputLength);
    if (!trimmed || streaming || inFlightRef.current) return;

    inFlightRef.current = true;
    setErrorMsg("");
    setLastFailedPrompt(null);
    setInput("");

    // Snapshot clean prior conversation history BEFORE appending the new turn
    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && m.content.trim().length > 0 && !m.id.startsWith("err-"))
      .slice(-34)
      .map((m) => ({ role: m.role, content: m.content }));

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const nextHistory = [...messages, userMsg];

    setMessages([
      ...nextHistory,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setStreaming(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 28_000);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          sessionId: sessionIdRef.current,
          trade: suggestedTrade || selectedTrade || undefined,
          need: suggestedService || undefined,
        }),
      });

      if (!res.ok || !res.body) {
        let errText =
          "I couldn't reach the assistant right now. Please tap Retry or send your enquiry via /contact.";
        try {
          const j = (await res.json()) as { error?: string };
          if (j.error && res.status === 400) errText = j.error;
          else if (res.status === 429 && j.error) errText = j.error;
        } catch {
          // ignore parse error — keep friendly fallback
        }
        setErrorMsg(errText);
        setLastFailedPrompt(trimmed);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  id: `err-${Date.now()}`,
                  content:
                    "I could not respond right now. You can tap Retry below or submit your project details directly at /contact for Faraz to review.",
                }
              : m
          )
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const clean = line.trim();
          if (!clean.startsWith("data:")) continue;
          const payload = clean.replace(/^data:\s*/, "").trim();
          if (payload === "[DONE]") break;

          try {
            const parsed = JSON.parse(payload) as {
              type?: string;
              text?: string;
              actions?: ChatAction[];
              suggestedService?: string | null;
              suggestedTrade?: string | null;
              qualification?: QualificationMeta;
            };
            if (parsed.type === "delta" && parsed.text) {
              accumulated += parsed.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, content: accumulated } : m
                )
              );
            } else if (parsed.type === "meta") {
              if (parsed.suggestedService) {
                setSuggestedService(parsed.suggestedService);
                setBriefService(parsed.suggestedService);
              }
              if (parsed.suggestedTrade) {
                setSuggestedTrade(parsed.suggestedTrade);
                setBriefIndustry((prev) => prev || parsed.suggestedTrade || "");
              }
              if (parsed.qualification) {
                const qm = parsed.qualification;
                setQualMeta(qm);
                if (qm.customerName) setBriefName((prev) => prev || qm.customerName || "");
                if (qm.businessName) setBriefBusiness((prev) => prev || qm.businessName || "");
                if (qm.industry) setBriefIndustry((prev) => prev || qm.industry || "");
                if (qm.location) setBriefLocation((prev) => prev || qm.location || "");
                if (qm.budget) setBriefBudget((prev) => prev || qm.budget || "");
                if (qm.timeline) setBriefTimeline(qm.timeline);
                if (qm.contactEmail) {
                  setBriefContactType("email");
                  setBriefContactValue((prev) => prev || qm.contactEmail || "");
                } else if (qm.contactPhone) {
                  setBriefContactType("phone");
                  setBriefContactValue((prev) => prev || qm.contactPhone || "");
                }
              }
              if (Array.isArray(parsed.actions)) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, actions: parsed.actions } : m
                  )
                );
              }
            }
          } catch {
            // partial JSON line
          }
        }
      }

      if (!accumulated.trim()) {
        setLastFailedPrompt(trimmed);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  id: `err-${Date.now()}`,
                  content:
                    "No reply was received. Please tap Retry or share your project details at /contact.",
                }
              : m
          )
        );
      }
    } catch {
      setErrorMsg("Connection timed out or was interrupted. Please tap Retry.");
      setLastFailedPrompt(trimmed);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                id: `err-${Date.now()}`,
                content:
                  "Connection interrupted. You can tap Retry below or book a free discovery call at /contact.",
              }
            : m
        )
      );
    } finally {
      window.clearTimeout(timeoutId);
      inFlightRef.current = false;
      setStreaming(false);
    }
  };

  const handleActionClick = (action: ChatAction) => {
    if (action.preset) {
      void sendMessage(action.preset);
      return;
    }
    if (action.type === "contact" || action.url?.startsWith("/contact")) {
      handOffToQualifiedBooking();
      return;
    }
    if (action.url) {
      closePanel(false);
      router.push(action.url);
    }
  };

  const handleSubmitBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (briefSubmitting) return;
    setBriefError("");
    setBriefSubmitting(true);
    try {
      const apiMessages = messages
        .filter((m) => m.id !== "welcome")
        .slice(-16)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat/qualify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: briefName,
          businessName: briefBusiness,
          industry: briefIndustry || suggestedTrade || selectedTrade || "Other",
          location: briefLocation,
          services: [briefService],
          budget: briefBudget,
          timeline: briefTimeline,
          contactType: briefContactType,
          contactValue: briefContactValue,
          consentGiven: briefConsent,
          websiteHoneypot: briefHoneypot,
          sessionId: sessionIdRef.current,
          sourcePage: pathname,
          messages: apiMessages,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        referenceCode?: string;
        requiresBrowserWeb3Forms?: boolean;
        web3formsPayload?: Record<string, string | boolean>;
      };
      if (!res.ok || !data.success || !data.referenceCode) {
        setBriefError(data.error || "Could not submit your brief right now.");
        return;
      }

      if (data.requiresBrowserWeb3Forms && data.web3formsPayload) {
        try {
          const w3fRes = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(data.web3formsPayload),
          });
          const w3fJson = (await w3fRes.json().catch(() => ({}))) as {
            success?: boolean;
          };
          if (!w3fRes.ok || w3fJson.success !== true) {
            setBriefError(
              "Your brief was recorded safely, but email confirmation failed. Please retry or use /contact."
            );
            return;
          }
        } catch {
          setBriefError(
            "Network error confirming email delivery. Please retry or email aiguidebyfaraz@gmail.com."
          );
          return;
        }
      }
      setBriefSubmittedRef(data.referenceCode);
      setShowBriefForm(false);
      trackEvent("qualified_chat_lead", {
        service: briefService,
        trade: briefIndustry || suggestedTrade || "other",
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `brief-ok-${Date.now()}`,
          role: "assistant",
          content: `Your project brief has been saved securely for Faraz's personal review (Reference: ${data.referenceCode}). Faraz will review your scope and follow up directly — no price or appointment is committed until Faraz confirms in writing.`,
        },
      ]);
    } catch {
      setBriefError("Network error submitting your brief. Please try /contact.");
    } finally {
      setBriefSubmitting(false);
    }
  };

  const resetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setSuggestedService(null);
    setSuggestedTrade(null);
    setQualMeta(null);
    setShowBriefForm(false);
    setBriefSubmittedRef(null);
    setBriefError("");
    setErrorMsg("");
    sessionIdRef.current = `afb-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 8)}`;
  };

  // Hide on admin console or while typing in page forms or overlapping hero portrait/nameplate
  if (pathname.startsWith("/admin")) return null;
  if (isFormFocused && !isChatOpen) return null;
  if (!isChatOpen && avoidFounderOverlap) return null;

  return (
    <aside
      ref={wrapRef}
      aria-label="AI by Faraz Assistant"
      data-clarity-mask="true"
      className="fixed right-3 sm:right-4 bottom-16 lg:bottom-5 z-40 flex flex-col items-end"
      style={keyboardOffset > 80 ? { bottom: `${keyboardOffset + 10}px` } : undefined}
    >
      {isChatOpen && (
        <div
          id="ai-assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-label="AI by Faraz Assistant"
          className="mb-3 w-[min(390px,calc(100vw-24px))] h-[min(560px,calc(100dvh-115px))] flex flex-col surface-card border border-line shadow-2xl overflow-hidden afb-arrive"
          style={viewportPanelHeight ? { height: `${viewportPanelHeight}px`, marginBottom: "6px" } : undefined}
        >
          {/* Header */}
          <div className="px-4 py-3 surface-band border-b border-line flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BOT_CONFIG.avatarUrl}
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                className="w-8 h-8 rounded-full object-contain shrink-0 block"
              />
              <div className="min-w-0">
                <h2 className="font-heading text-[15px] font-bold text-ink leading-tight truncate">
                  {BOT_CONFIG.name}
                </h2>
                <p className="text-[11px] text-muted leading-tight truncate">
                  {BOT_CONFIG.tagline}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={resetChat}
                aria-label="Reset conversation"
                title="Reset conversation"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full text-muted hover:text-cobalt hover:bg-paper cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => closePanel(true)}
                aria-label="Close AI by Faraz Assistant"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-paper text-ink hover:text-cobalt cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-3 surface-paper"
            aria-live="polite"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  dir="auto"
                  className={`max-w-[88%] rounded-[12px] px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "text-white"
                      : "bg-band text-ink border border-line/70"
                  }`}
                  style={
                    msg.role === "user"
                      ? { backgroundColor: "var(--afb-visitor-bg, #1D50D2)" }
                      : undefined
                  }
                >
                  {msg.content ? (
                    msg.role === "assistant" ? (
                      <ChatMessageContent
                        text={msg.content}
                        onNavigate={() => closePanel(false)}
                      />
                    ) : (
                      msg.content
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 py-1 text-cobalt">
                      <span className="afb-dot" />
                      <span className="afb-dot [animation-delay:140ms]" />
                      <span className="afb-dot [animation-delay:280ms]" />
                    </span>
                  )}
                </div>

                {msg.role === "assistant" && msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[95%]">
                    {msg.actions.map((act, i) => (
                      <button
                        key={`${msg.id}-act-${i}`}
                        type="button"
                        disabled={streaming}
                        onClick={() => handleActionClick(act)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-[8px] text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-50 ${
                          act.type === "contact"
                            ? "bg-cobalt text-[var(--afb-on-action)] border-cobalt hover:opacity-90"
                            : "bg-paper text-ink border-control-border hover:border-cobalt hover:text-cobalt"
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {qualMeta?.shouldOfferCapture && !showBriefForm && !briefSubmittedRef && (
              <div className="p-2.5 rounded-[10px] border border-cobalt/35 bg-band/80 flex items-center justify-between gap-2">
                <div className="text-[12px] text-ink leading-snug">
                  <strong>Ready for Faraz to review?</strong>
                  <span className="block text-[11px] text-muted">
                    Share your brief directly (owner approval required before booking)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBriefForm(true)}
                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-[8px] bg-cobalt text-[var(--afb-on-action)] text-xs font-bold shrink-0 cursor-pointer hover:opacity-90"
                >
                  <ClipboardList className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Send brief to Faraz</span>
                </button>
              </div>
            )}

            {briefSubmittedRef && (
              <div className="p-2.5 rounded-[10px] border border-cobalt/40 bg-band/80 text-xs text-ink flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                <span>
                  Brief saved (<strong>{briefSubmittedRef}</strong>) · Pending Faraz&apos;s review
                </span>
              </div>
            )}

            {showBriefForm && !briefSubmittedRef && (
              <form
                onSubmit={handleSubmitBrief}
                className="p-3 rounded-[10px] border border-cobalt/40 bg-band space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-ink text-[12.5px]">
                    Send qualified brief to Faraz
                  </strong>
                  <button
                    type="button"
                    onClick={() => setShowBriefForm(false)}
                    className="text-muted hover:text-ink cursor-pointer"
                    aria-label="Close brief form"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={briefHoneypot}
                  onChange={(e) => setBriefHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    required
                    minLength={2}
                    placeholder="Your name *"
                    value={briefName}
                    onChange={(e) => setBriefName(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Business name"
                    value={briefBusiness}
                    onChange={(e) => setBriefBusiness(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    placeholder="Industry / Trade"
                    value={briefIndustry}
                    onChange={(e) => setBriefIndustry(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  />
                  <input
                    type="text"
                    placeholder="City / Location"
                    value={briefLocation}
                    onChange={(e) => setBriefLocation(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    value={briefService}
                    onChange={(e) => setBriefService(e.target.value)}
                    aria-label="Required service"
                    className="px-2 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  >
                    {BRIEF_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <select
                    value={briefTimeline}
                    onChange={(e) => setBriefTimeline(e.target.value)}
                    aria-label="Expected timeline"
                    className="px-2 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  >
                    {BRIEF_TIMELINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  placeholder="Optional budget range (if willing to share)"
                  value={briefBudget}
                  onChange={(e) => setBriefBudget(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                />

                <div className="flex gap-1.5">
                  <select
                    value={briefContactType}
                    onChange={(e) => setBriefContactType(e.target.value as "email" | "phone")}
                    aria-label="Preferred contact type"
                    className="px-2 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs shrink-0"
                  >
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                  </select>
                  <input
                    type={briefContactType === "email" ? "email" : "tel"}
                    required
                    placeholder={
                      briefContactType === "email"
                        ? "name@business.com *"
                        : "(416) 555-0199 *"
                    }
                    value={briefContactValue}
                    onChange={(e) => setBriefContactValue(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-[7px] border border-control-border bg-paper text-ink text-xs"
                  />
                </div>

                <label className="flex items-start gap-2 text-[11px] text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={briefConsent}
                    onChange={(e) => setBriefConsent(e.target.checked)}
                    className="mt-0.5 accent-[var(--afb-cobalt)]"
                  />
                  <span>
                    I consent to Faraz reviewing this brief and contacting me about this project.
                  </span>
                </label>

                {briefError && (
                  <p role="alert" className="text-[11px] font-semibold text-[var(--afb-error)]">
                    {briefError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={briefSubmitting}
                  className="w-full min-h-[36px] rounded-[8px] bg-cobalt text-[var(--afb-on-action)] text-xs font-bold cursor-pointer hover:opacity-90 disabled:opacity-50"
                >
                  {briefSubmitting ? "Saving brief..." : "Submit brief for Faraz's review"}
                </button>
              </form>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-[9px] border border-[var(--afb-error)]/40 bg-band/70 flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-semibold text-[var(--afb-error)]">{errorMsg}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    disabled={streaming}
                    onClick={() => void sendMessage(lastFailedPrompt)}
                    className="px-2.5 py-1 rounded-[7px] bg-cobalt text-[var(--afb-on-action)] font-bold shrink-0 cursor-pointer hover:opacity-90 disabled:opacity-50"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Input + Qualified Booking Gate Footer */}
          <div className="p-3 surface-band border-t border-line space-y-2 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2"
            >
              <label htmlFor="ai-assistant-input" className="sr-only">
                Ask AI by Faraz Assistant
              </label>
              <input
                ref={inputRef}
                id="ai-assistant-input"
                type="text"
                dir="auto"
                maxLength={BOT_CONFIG.maxInputLength}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask in English, Urdu, or Roman Urdu..."
                disabled={streaming}
                className="flex-1 min-h-[42px] px-3 py-2 rounded-[10px] border border-control-border bg-paper text-ink text-sm placeholder:text-muted/80"
              />
              <button
                type="submit"
                disabled={streaming || !input.trim()}
                aria-label="Send message"
                className="inline-flex items-center justify-center w-[42px] h-[42px] rounded-[10px] bg-cobalt text-[var(--afb-on-action)] hover:opacity-90 disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>

            <div className="flex items-center justify-between gap-2 text-[11px] text-muted">
              <span>AI assistant · Quotes confirmed in writing</span>
              <button
                type="button"
                onClick={() => handOffToQualifiedBooking()}
                className="inline-flex items-center gap-1 font-bold text-cobalt hover:underline underline-offset-2 cursor-pointer shrink-0"
              >
                <span>Book a free call</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Launcher Button (never auto-opens, matches approved cobalt/navy tokens) */}
      <button
        ref={openBtnRef}
        type="button"
        onClick={() => setIsChatOpen(!isChatOpen)}
        aria-expanded={isChatOpen}
        aria-controls="ai-assistant-panel"
        aria-label={
          isChatOpen
            ? "Close AI by Faraz Assistant"
            : "Open AI by Faraz Assistant"
        }
        className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2.5 rounded-full bg-cobalt text-[var(--afb-on-action)] font-bold text-sm shadow-lg border border-white/20 hover:opacity-95 transition-opacity cursor-pointer"
      >
        {isChatOpen ? (
          <X className="w-5 h-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {isChatOpen ? "Close" : "AI Assistant"}
        </span>
      </button>
    </aside>
  );
}
