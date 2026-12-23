"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { BUSINESS, IS_PREVIEW_ENV } from "@/lib/site-config";

const CONSENT_KEY = "aibyfaraz_cookie_consent_v1";
type ConsentState = "unknown" | "accepted" | "declined";

const EXCLUDED_CLARITY_PREFIXES = ["/admin", "/login", "/thank-you", "/contact"];

function isValidGaId(id: string): boolean {
  return /^G-[A-Z0-9]{6,16}$/i.test(id);
}

function isValidClarityId(id: string): boolean {
  return /^[a-z0-9]{6,20}$/i.test(id);
}

/**
 * Canada-appropriate consent-gated analytics (GA4 & optional Microsoft Clarity).
 * - Strictly disabled in preview environments (IS_PREVIEW_ENV === true).
 * - Loads GA4/Clarity ONLY after explicit opt-in AND valid configured ID.
 * - Supports consent withdrawal/change at any time via Footer "Cookie preferences".
 * - Excludes admin, login, thank-you, and contact form routes from Clarity session replay.
 */
export default function ConsentAndAnalytics() {
  const pathname = usePathname() || "/";
  const [consent, setConsent] = useState<ConsentState>("unknown");
  const [mounted, setMounted] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (saved === "accepted" || saved === "declined") {
        setConsent(saved);
      }
    } catch {
      // Storage blocked — keep usable in memory
    }

    const onOpenPrefs = () => setPanelOpen(true);
    window.addEventListener("aibyfaraz:open-cookie-preferences", onOpenPrefs);
    return () => {
      window.removeEventListener("aibyfaraz:open-cookie-preferences", onOpenPrefs);
    };
  }, []);

  const choose = (choice: "accepted" | "declined") => {
    setConsent(choice);
    setPanelOpen(false);
    try {
      localStorage.setItem(CONSENT_KEY, choice);
      localStorage.setItem(`${CONSENT_KEY}_at`, new Date().toISOString());
    } catch {
      // Storage blocked
    }
    if (choice === "declined" && typeof window !== "undefined") {
      // Immediately revoke GA4/Clarity collection for the current session
      const w = window as unknown as Record<string, unknown>;
      if (BUSINESS.gaMeasurementId) {
        w[`ga-disable-${BUSINESS.gaMeasurementId}`] = true;
      }
      if (typeof w.clarity === "function") {
        try {
          (w.clarity as (cmd: string, val: boolean) => void)("consent", false);
        } catch {
          // Ignore
        }
      }
    }
  };

  const allowAnalytics = !IS_PREVIEW_ENV && consent === "accepted";
  const allowGa = allowAnalytics && isValidGaId(BUSINESS.gaMeasurementId);
  const isClarityExcludedRoute = EXCLUDED_CLARITY_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const allowClarity =
    allowAnalytics && isValidClarityId(BUSINESS.clarityId) && !isClarityExcludedRoute;

  const showBanner = mounted && ((consent === "unknown" && !IS_PREVIEW_ENV) || panelOpen);

  return (
    <>
      {allowGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${BUSINESS.gaMeasurementId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics-ga4" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${BUSINESS.gaMeasurementId}', {
                anonymize_ip: true,
                allow_google_signals: false,
                allow_ad_personalization_signals: false,
                page_location: window.location.origin + window.location.pathname
              });
            `}
          </Script>
        </>
      )}

      {allowClarity && (
        <Script id="microsoft-clarity" strategy="lazyOnload">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${BUSINESS.clarityId}");
            window.clarity && window.clarity("consent", true);
          `}
        </Script>
      )}

      {showBanner && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Cookie and analytics preferences"
          className="fixed bottom-3 lg:bottom-4 left-3 right-3 sm:left-4 sm:right-auto sm:max-w-md z-50 surface-card p-3.5 sm:p-4 shadow-card-hover text-xs sm:text-sm text-ink border border-line"
        >
          <p className="leading-snug mb-3 text-ink">
            {IS_PREVIEW_ENV
              ? "Preview mode: external analytics trackers are disabled."
              : "We use basic analytics cookies to see which pages help visitors most. No names, emails, phone numbers, or form messages are sent to analytics."}{" "}
            <Link href="/privacy" className="text-cobalt underline underline-offset-2 font-semibold">
              Privacy policy
            </Link>
            .
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="btn-primary !min-h-[44px] !px-4 !text-sm"
            >
              Accept analytics
            </button>
            <button
              type="button"
              onClick={() => choose("declined")}
              className="btn-secondary !min-h-[44px] !px-4 !text-sm"
            >
              Decline / withdraw
            </button>
          </div>
        </div>
      )}
    </>
  );
}
