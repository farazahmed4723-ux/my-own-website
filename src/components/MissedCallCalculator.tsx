"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Mail, CheckCircle2 } from "lucide-react";
import { getTradeById } from "@/data/trades";
import { useTrade } from "@/context/TradeContext";
import { trackEvent } from "@/lib/analytics";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

const MISSED_CALL_RANGES = [
  { id: "3-5", label: "3–5 calls", min: 3, max: 5 },
  { id: "6-10", label: "6–10 calls", min: 6, max: 10 },
  { id: "11-20", label: "11–20 calls", min: 11, max: 20 },
  { id: "20+", label: "20–30 calls", min: 20, max: 30 },
];

const CONVERSION_SHARES = [
  { id: "15-25", label: "15–25% (conservative)", min: 0.15, max: 0.25 },
  { id: "20-30", label: "20–30% (typical)", min: 0.2, max: 0.3 },
  { id: "30-40", label: "30–40% (high intent)", min: 0.3, max: 0.4 },
];

const MARKETING_WORDING =
  "Also send me occasional tips for getting more bookings. Unsubscribe anytime.";

interface MissedCallCalculatorProps {
  tradeOverride?: string;
}

/**
 * Lazy-loaded Missed-Call Calculator.
 * Exactly 3 inputs (pills/ranges), zero typing required to view the result.
 * Output shown strictly as an honest range ("Estimate only — not a guarantee").
 */
export default function MissedCallCalculator({ tradeOverride }: MissedCallCalculatorProps) {
  const { selectedTrade, setIsFormFocused } = useTrade();
  const activeTrade = getTradeById(tradeOverride || selectedTrade || "hvac");

  const [missedIdx, setMissedIdx] = useState(1); // 6–10 calls/week
  const [jobValue, setJobValue] = useState<number>(activeTrade.defaultJobValue);
  const [shareIdx, setShareIdx] = useState(0); // conservative default 15–25%

  const [showEmailCopy, setShowEmailCopy] = useState(false);
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentOk, setSentOk] = useState(false);
  const [emailError, setEmailError] = useState("");

  const startedRef = useRef(false);

  // Update editable default job value when visitor switches trade
  useEffect(() => {
    setJobValue(activeTrade.defaultJobValue);
  }, [activeTrade.id, activeTrade.defaultJobValue]);

  const markStarted = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent("calculator_start", { trade: activeTrade.id });
    }
  };

  const missed = MISSED_CALL_RANGES[missedIdx];
  const share = CONVERSION_SHARES[shareIdx];

  // Monthly estimate (4.3 weeks/month), rounded cleanly to nearest $50
  const round50 = (n: number) => Math.max(50, Math.round(n / 50) * 50);
  const monthlyLow = round50(missed.min * 4.3 * share.min * jobValue);
  const monthlyHigh = round50(missed.max * 4.3 * share.max * jobValue);
  const bookingsLow = Math.max(1, Math.round(missed.min * 4.3 * share.min));
  const bookingsHigh = Math.max(bookingsLow + 1, Math.round(missed.max * 4.3 * share.max));

  const handleInteractionComplete = (nextMissedIdx: number, nextJobVal: number, nextShareIdx: number) => {
    markStarted();
    trackEvent("calculator_complete", {
      trade: activeTrade.id,
      missed_range: MISSED_CALL_RANGES[nextMissedIdx].id,
      job_value_band: nextJobVal,
      share_range: CONVERSION_SHARES[nextShareIdx].id,
    });
  };

  const handleEmailCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "calculator_copy",
          trade: activeTrade.label,
          contactValue: clean,
          marketingConsent,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : "/",
          estimateSummary: `${bookingsLow}–${bookingsHigh} missed jobs/month (estimated $${monthlyLow.toLocaleString()}–$${monthlyHigh.toLocaleString()}/month at $${jobValue} avg job; ${missed.label}/wk, ${share.label})`,
          turnstileToken: IS_PREVIEW_ENV ? "sandbox-turnstile-pass" : "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setEmailError(data.error || "Could not record estimate copy right now. Please try again.");
      } else {
        setSentOk(true);
      }
    } catch {
      setEmailError("Could not reach the server. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="bg-white border border-line rounded-card p-6 sm:p-8"
      onFocusCapture={() => setIsFormFocused(true)}
      onBlurCapture={() => setIsFormFocused(false)}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 3 Simple Inputs */}
        <div className="lg:col-span-7 space-y-6">
          {/* Input 1: Missed calls per week */}
          <fieldset>
            <legend className="text-sm font-semibold text-navy mb-2.5">
              1. Roughly how many calls do you miss per week?
            </legend>
            <div className="flex flex-wrap gap-2">
              {MISSED_CALL_RANGES.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={missedIdx === idx}
                  onClick={() => {
                    setMissedIdx(idx);
                    handleInteractionComplete(idx, jobValue, shareIdx);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-btn text-sm font-medium border transition-colors cursor-pointer ${
                    missedIdx === idx
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-navy border-line hover:bg-band"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Input 2: Average job value (editable range pre-filled per trade) */}
          <fieldset>
            <legend className="text-sm font-semibold text-navy mb-2.5">
              2. Average value of one booked job ({activeTrade.shortLabel} example presets)
            </legend>
            <div className="flex flex-wrap gap-2 mb-3">
              {activeTrade.jobValuePresets.map((val) => (
                <button
                  key={val}
                  type="button"
                  aria-pressed={jobValue === val}
                  onClick={() => {
                    setJobValue(val);
                    handleInteractionComplete(missedIdx, val, shareIdx);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-btn text-sm font-medium border transition-colors cursor-pointer ${
                    jobValue === val
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-navy border-line hover:bg-band"
                  }`}
                >
                  ${val.toLocaleString()}
                </button>
              ))}
            </div>
            <label htmlFor="calc-job-slider" className="sr-only">
              Adjust average job value
            </label>
            <input
              id="calc-job-slider"
              type="range"
              min={100}
              max={10000}
              step={50}
              value={jobValue}
              onChange={(e) => {
                const v = Number(e.target.value);
                setJobValue(v);
                handleInteractionComplete(missedIdx, v, shareIdx);
              }}
              className="w-full accent-teal cursor-pointer"
            />
            <p className="text-xs text-muted mt-1">
              Selected job value: <strong className="text-navy">${jobValue.toLocaleString()}</strong> (editable example range — adjust to match your average ticket).
            </p>
          </fieldset>

          {/* Input 3: Conservative share of missed calls that could have booked */}
          <fieldset>
            <legend className="text-sm font-semibold text-navy mb-2.5">
              3. Share of missed calls that could have become bookings
            </legend>
            <div className="flex flex-wrap gap-2">
              {CONVERSION_SHARES.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={shareIdx === idx}
                  onClick={() => {
                    setShareIdx(idx);
                    handleInteractionComplete(missedIdx, jobValue, idx);
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-btn text-sm font-medium border transition-colors cursor-pointer ${
                    shareIdx === idx
                      ? "bg-navy text-white border-navy"
                      : "bg-white text-navy border-line hover:bg-band"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        {/* Right: Result Box (Always visible without email) */}
        <div className="lg:col-span-5 bg-band border border-line rounded-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-teal">
              Monthly estimate range
            </span>
            <span className="text-xs font-medium text-muted">
              Estimate only — not a guarantee
            </span>
          </div>

          <div>
            <p className="font-heading text-3xl sm:text-4xl font-bold text-navy leading-tight">
              ${monthlyLow.toLocaleString()} – ${monthlyHigh.toLocaleString()}
            </p>
            <p className="text-sm text-muted mt-1">
              Roughly <strong className="text-navy">{bookingsLow}–{bookingsHigh} bookings/month</strong> at risk when calls go to voicemail.
            </p>
          </div>

          <p className="text-xs text-muted leading-relaxed pt-3 border-t border-line">
            Industry context: home-service businesses miss roughly 14–27% of incoming calls ({" "}
            <a
              href="https://www.callrail.com/blog/callrail-releases-benchmark-report"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 text-cobalt"
            >
              CallRail benchmark report
            </a>{" "}
            /{" "}
            <a
              href="https://www.invoca.com/blog/how-many-phone-calls-are-you-missing"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 text-cobalt"
            >
              Invoca call analysis
            </a>
            ). Calculator recovery percentages are editable user assumptions, not guaranteed results.
          </p>

          <div className="space-y-2.5 pt-2">
            <Link
              href={`/contact?trade=${encodeURIComponent(activeTrade.id)}&need=${encodeURIComponent("AI Front Desk")}`}
              onClick={() => trackEvent("book_call_click", { section: "calculator" })}
              className="btn-primary w-full text-sm"
            >
              <span>Book a free call</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>

            {!showEmailCopy && !sentOk && (
              <button
                type="button"
                onClick={() => setShowEmailCopy(true)}
                className="btn-secondary w-full text-sm"
              >
                <Mail className="w-4 h-4 text-teal" aria-hidden="true" />
                <span>Email me a copy of this estimate</span>
              </button>
            )}
          </div>

          {showEmailCopy && !sentOk && (
            <form onSubmit={handleEmailCopy} className="pt-3 border-t border-line space-y-3" noValidate>
              <div>
                <label htmlFor="calc-email" className="block text-xs font-semibold text-navy mb-1">
                  Your email address
                </label>
                <input
                  id="calc-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError("");
                  }}
                  placeholder="you@yourbusiness.ca"
                  className="w-full min-h-[44px] px-3 py-2 rounded-btn border border-line bg-white text-sm text-navy"
                />
                {emailError && <p className="text-xs text-red-700 mt-1">{emailError}</p>}
              </div>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingConsent}
                  onChange={(e) => setMarketingConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-teal shrink-0"
                />
                <span className="text-xs text-muted leading-snug">{MARKETING_WORDING}</span>
              </label>

              <button
                type="submit"
                disabled={sending}
                className="btn-primary w-full text-sm"
              >
                {sending ? "Sending estimate..." : "Send my estimate copy"}
              </button>
            </form>
          )}

          {sentOk && (
            <div className="p-3 rounded-btn bg-teal-soft border border-teal/30 text-xs text-navy flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-teal shrink-0 mt-0.5" aria-hidden="true" />
              <span>Copy recorded and sent. Check your inbox shortly.</span>
            </div>
          )}
        </div>
      </div>

      {/* Proof & Lead Magnet links right after calculator */}
      <div className="mt-6 pt-5 border-t border-line flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-muted">
          Want to plug missed-call leaks yourself or see live builds?
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/missed-call-checklist"
            className="font-semibold text-navy hover:text-teal underline underline-offset-4"
          >
            Free Missed-Call Leak Checklist
          </Link>
          <Link
            href="/portfolio/royal-twelve-limo"
            className="font-semibold text-teal hover:text-teal-dark inline-flex items-center gap-1"
          >
            <span>See a real case study</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
