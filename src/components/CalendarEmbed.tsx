"use client";

import React, { useEffect, useState } from "react";
import { Calendar, ExternalLink } from "lucide-react";
import { BUSINESS } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";

interface CalendarEmbedProps {
  trade?: string;
  need?: string;
  bookingUrlOverride?: string | null;
}

/**
 * Cal.com / Calendly embed shown ONLY after server-verified owner approval.
 * - External link click tracks `booking_link_click` (NEVER fakes `booking_complete`).
 * - Fires `booking_complete` ONLY upon genuine provider postMessage completion callback.
 */
export default function CalendarEmbed({
  trade,
  need,
  bookingUrlOverride,
}: CalendarEmbedProps) {
  const [embedError, setEmbedError] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const baseUrl = (bookingUrlOverride || BUSINESS.bookingUrl || "").trim();

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const origin = String(event.origin || "").toLowerCase();
      const trustedOrigin =
        origin.includes("cal.com") || origin.includes("calendly.com");
      if (!trustedOrigin) return;

      const data = event.data as Record<string, unknown> | null;
      const isCalSuccess =
        data?.originator === "CAL" && data?.type === "bookingSuccessful";
      const isCalendlySuccess = data?.event === "calendly.event_scheduled";

      if ((isCalSuccess || isCalendlySuccess) && !bookingConfirmed) {
        setBookingConfirmed(true);
        trackEvent("booking_complete", {
          trade: trade || "other",
          source: isCalSuccess ? "cal_embed" : "calendly_embed",
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [trade, bookingConfirmed]);

  if (!baseUrl || embedError) {
    return (
      <div className="surface-band border border-line rounded-[14px] p-6 space-y-2">
        <div className="flex items-center gap-2 text-ink font-heading font-bold text-lg">
          <Calendar className="w-5 h-5 text-cobalt shrink-0" aria-hidden="true" />
          <span>Faraz will confirm your call time directly</span>
        </div>
        <p className="text-sm text-muted leading-relaxed">
          Online calendar scheduling (America/Toronto time) is not connected yet. Your request is approved — Faraz will follow up directly with available times, or you can use the approved WhatsApp draft below if available.
        </p>
      </div>
    );
  }

  const separator = baseUrl.includes("?") ? "&" : "?";
  const query = new URLSearchParams();
  if (trade) query.set("trade", trade);
  if (need) query.set("need", need);
  query.set("timezone", "America/Toronto");
  const fullEmbedUrl = `${baseUrl}${separator}${query.toString()}`;

  return (
    <div className="surface-card overflow-hidden">
      <div className="px-5 py-4 border-b border-line flex flex-wrap items-center justify-between gap-2 surface-band">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink">
          <Calendar className="w-4 h-4 text-cobalt" aria-hidden="true" />
          <span>Choose a time (America/Toronto)</span>
        </div>
        <a
          href={fullEmbedUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            trackEvent("booking_link_click", {
              trade: trade || "other",
              source: "external_calendar_link",
            })
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
        >
          <span>Open calendar in new tab</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
      <iframe
        src={fullEmbedUrl}
        title="Book a free discovery call with Faraz Ahmed"
        className="w-full min-h-[600px] border-0"
        loading="lazy"
        onError={() => setEmbedError(true)}
      />
    </div>
  );
}
