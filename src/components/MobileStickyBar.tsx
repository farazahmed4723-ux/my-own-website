"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTrade } from "@/context/TradeContext";
import WhatsAppButton from "@/components/WhatsAppButton";

/**
 * Mobile sticky bottom bar: Book a free call (cobalt) + WhatsApp (qualified gate).
 * Appears only after scrolling past the hero.
 * Hides when the booking form is in view, a field is focused, contact panel is open,
 * or on /contact and /thank-you. Never includes a phone call button.
 */
export default function MobileStickyBar() {
  const pathname = usePathname();
  const { selectedTrade, isChatOpen, isFormFocused, isBookingInView, triggerBookingFlow } =
    useTrade();
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setPastHero(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (
    !pastHero ||
    isChatOpen ||
    isFormFocused ||
    isBookingInView ||
    pathname === "/contact" ||
    pathname === "/thank-you"
  ) {
    return null;
  }

  const bookingHref =
    pathname === "/"
      ? "#booking"
      : selectedTrade
      ? `/contact?trade=${encodeURIComponent(selectedTrade)}`
      : "/contact";

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === "/") {
      e.preventDefault();
      triggerBookingFlow({ whatsapp: false });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
    }
  };

  return (
    <div
      role="region"
      aria-label="Quick booking actions"
      data-surface="light"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-30 surface-paper border-t border-line px-3 py-2 shadow-card-hover"
      style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
    >
      <div className="max-w-lg mx-auto flex items-center gap-2">
        <Link
          href={bookingHref}
          onClick={handleBookClick}
          className="btn-primary flex-1 !min-h-[44px] !px-4 !text-sm"
        >
          Book a free call
        </Link>
        <WhatsAppButton
          location="sticky"
          variant="compact"
          label="WhatsApp"
          className="shrink-0"
        />
      </div>
    </div>
  );
}
