"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileCheck2, CheckCircle2, ArrowRight } from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

const MARKETING_WORDING =
  "Also send me occasional tips for getting more bookings. Unsubscribe anytime.";

const CHECKLIST_PREVIEW = [
  "Test calling your own business number after 7 p.m. — count how many seconds pass before a caller gets a response.",
  "Check whether your website shows a clear booking action on the first phone screen (390px) without pinching or scrolling.",
  "Confirm every website lead is saved to a sheet or CRM before email alerts go out.",
  "Set up automatic missed-call text-back from your own business number when you are on a job.",
  "Send a polite Google review link within 24 hours of every finished job (no incentives, no pressure).",
];

interface LeadMagnetBoxProps {
  sourcePage?: string;
}

/**
 * Lead Magnet Capture: "Missed-Call Leak Checklist — for GTA contractors".
 * Separate UNCHECKED CASL marketing consent checkbox; records lead first in /api/contact.
 * [PLACEHOLDER: PDF FILE] Drop final branded 1-page PDF at public/downloads/missed-call-leak-checklist.pdf
 * and link it here once prepared by Faraz.
 */
export default function LeadMagnetBox({ sourcePage = "/guides" }: LeadMagnetBoxProps) {
  const { setIsFormFocused } = useTrade();
  const [email, setEmail] = useState("");
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "lead_magnet",
          trade: "GTA Contractor",
          contactValue: clean,
          marketingConsent,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : sourcePage,
          honeypot,
          turnstileToken: IS_PREVIEW_ENV ? "sandbox-turnstile-pass" : "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not unlock the checklist right now. Please try again.");
      } else {
        setUnlocked(true);
      }
    } catch {
      setError("Could not reach the server. Please try again shortly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="bg-band border border-line rounded-card p-6 sm:p-8"
      onFocusCapture={() => setIsFormFocused(true)}
      onBlurCapture={() => setIsFormFocused(false)}
    >
      <div className="flex items-start gap-3 mb-4">
        <FileCheck2 className="w-6 h-6 text-teal shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="eyebrow mb-1">Free one-page checklist</p>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
            Missed-Call Leak Checklist — for GTA contractors
          </h2>
          <p className="text-sm sm:text-base text-muted mt-1 max-w-[60ch]">
            A quick 5-minute audit to spot where phone calls and website quote requests are slipping away — no fluff, built for busy trade owners.
          </p>
        </div>
      </div>

      {!unlocked ? (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-xl" noValidate>
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="lm-hp">Leave blank</label>
            <input
              id="lm-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="flex-1">
              <label htmlFor="lm-email" className="sr-only">
                Email address for checklist
              </label>
              <input
                id="lm-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="you@yourbusiness.ca"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-btn border border-line bg-white text-base text-navy placeholder:text-muted/70"
              />
            </div>
            <button type="submit" disabled={sending} className="btn-primary shrink-0">
              <span>{sending ? "Sending..." : "Get the checklist"}</span>
              {!sending && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>

          {error && <p className="text-sm text-red-700">{error}</p>}

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={marketingConsent}
              onChange={(e) => setMarketingConsent(e.target.checked)}
              className="mt-1 w-4 h-4 accent-teal shrink-0"
            />
            <span className="text-xs sm:text-sm text-muted leading-snug">
              {MARKETING_WORDING}
            </span>
          </label>

          <p className="text-xs text-muted">
            Your email is used only to send the checklist unless you tick the optional tips box above.{" "}
            <Link href="/privacy" className="text-teal underline underline-offset-2">
              Privacy policy
            </Link>
            .
          </p>
        </form>
      ) : (
        <div className="bg-white border border-teal/30 rounded-card p-5 space-y-4">
          <div className="flex items-start gap-2.5 text-navy">
            <CheckCircle2 className="w-5 h-5 text-teal shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-base">
                Checklist unlocked — your request has been recorded.
              </p>
              <p className="text-sm text-muted mt-0.5">
                You can review or print the 5 core audit points right below (the formatted 1-page PDF attachment will be emailed once Faraz uploads the final PDF file).
              </p>
            </div>
          </div>

          <ol className="list-decimal pl-5 space-y-2 text-sm text-navy">
            {CHECKLIST_PREVIEW.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/contact?need=AI%20Front%20Desk" className="btn-primary text-sm">
              <span>Book a free call to plug these leaks</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
