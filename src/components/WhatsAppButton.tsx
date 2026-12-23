"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { trackEvent } from "@/lib/analytics";

interface WhatsAppButtonProps {
  location: "hero" | "sticky" | "footer" | "chat" | "contact" | "service" | "cta";
  tradeOverride?: string;
  needOverride?: string;
  variant?: "default" | "on-dark" | "compact";
  label?: string;
  className?: string;
}

/**
 * Qualified-gate WhatsApp button.
 * Never exposes a phone number or opens wa.me before owner review.
 * Routes visitors into the two-step review flow with WhatsApp mode selected.
 */
export default function WhatsAppButton({
  location,
  tradeOverride,
  needOverride,
  variant = "default",
  label = "Chat on WhatsApp",
  className = "",
}: WhatsAppButtonProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { selectedTrade, triggerBookingFlow } = useTrade();

  const handleClick = () => {
    const trade = tradeOverride || selectedTrade || undefined;
    trackEvent("whatsapp_access_request", {
      location,
      trade,
      service: needOverride,
    });
    if (pathname === "/") {
      triggerBookingFlow({
        service: needOverride,
        trade,
        whatsapp: true,
      });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
      return;
    }

    const params = new URLSearchParams();
    params.set("channel", "whatsapp");
    if (trade) params.set("trade", trade);
    if (needOverride) params.set("service", needOverride);
    router.push(`/contact?${params.toString()}`);
  };

  if (variant === "on-dark") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`btn-secondary-on-dark ${className}`}
      >
        <MessageCircle className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        className={`btn-secondary !min-h-[44px] !px-3.5 !text-sm ${className}`}
      >
        <MessageCircle className="w-4 h-4 shrink-0 text-cobalt" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`btn-secondary ${className}`}
    >
      <MessageCircle className="w-[18px] h-[18px] shrink-0 text-cobalt" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
