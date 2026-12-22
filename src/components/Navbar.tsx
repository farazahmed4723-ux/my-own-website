"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import {
  AppearanceSwitch,
  MobileAppearanceShortcut,
} from "@/components/AppearanceControl";
import { useTrade } from "@/context/TradeContext";

const SERVICE_LINKS = [
  { label: "AI Front Desk", href: "/ai-front-desk" },
  { label: "Website Development", href: "/services/website-development" },
  { label: "WordPress & WooCommerce", href: "/services/wordpress-development" },
  { label: "AI Chatbots", href: "/services/ai-chatbots" },
  { label: "AI Agents (Email replies)", href: "/services/ai-agents" },
  { label: "AI Automation", href: "/services/ai-automation" },
  { label: "SEO & Google Profile", href: "/services/seo-performance" },
  { label: "E-commerce", href: "/services/ecommerce-solutions" },
  { label: "Limo Websites", href: "/services/limo-website-development" },
  { label: "Video Editing", href: "/video-editing" },
  { label: "View all services", href: "/services" },
];

const INDUSTRY_LINKS = [
  { label: "Plumbing", href: "/industries/plumbing" },
  { label: "HVAC", href: "/industries/hvac" },
  { label: "Roofing", href: "/industries/roofing" },
  { label: "Electrical", href: "/industries/electrical" },
  { label: "Limo & Chauffeur", href: "/services/limo-website-development" },
  { label: "Dental & Clinics", href: "/industries/dental-clinics" },
  { label: "Landscaping", href: "/industries/landscaping" },
  { label: "Restaurants", href: "/industries/restaurants" },
  { label: "Your trade isn't listed?", href: "/contact?trade=other" },
];

function WhatsAppGreenIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#25D366"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
      <path
        d="M9.5 8.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.8 2.1.8 2.6.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.5-.3-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.2.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.6-1.5-1.8-.2-.3 0-.4.1-.5.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.3 0-.5-.1-.1-.6-1.4-.8-1.9Z"
        fill="#25D366"
        stroke="none"
      />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { triggerBookingFlow } = useTrade();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (servicesOpen) {
          setServicesOpen(false);
          servicesBtnRef.current?.focus();
        } else if (mobileOpen) {
          setMobileOpen(false);
          mobileBtnRef.current?.focus();
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [servicesOpen, mobileOpen]);

  const handleWhatsAppAction = () => {
    if (pathname === "/") {
      triggerBookingFlow({ whatsapp: true });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
      return;
    }
    router.push("/contact?channel=whatsapp");
  };

  return (
    <header
      ref={navRef}
      data-surface="light"
      className="sticky top-0 z-40 surface-paper border-b border-line"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-[78px] flex items-center justify-between gap-4">
        {/* Left: Original circular AI by Faraz logo + Wordmark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 min-h-[44px] text-ink shrink-0"
          aria-label="AI by Faraz — Home"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ai-by-faraz-logo.webp"
            alt=""
            aria-hidden="true"
            width={42}
            height={42}
            className="w-10 h-10 rounded-full object-contain shrink-0 block"
          />
          <span className="font-heading text-[20px] sm:text-[23px] font-extrabold tracking-[-0.035em] text-ink whitespace-nowrap">
            AI by Faraz
          </span>
        </Link>

        {/* Center Desktop Nav — Clean 4-item bar matching reference (Services · Client work · About · FAQ) */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          <div className="relative inline-flex items-center">
            <Link
              href="/services"
              className={`py-2 text-[16px] font-bold whitespace-nowrap transition-colors ${
                pathname?.startsWith("/services") || pathname === "/video-editing" || pathname === "/ai-front-desk"
                  ? "text-cobalt"
                  : "text-ink hover:text-cobalt"
              }`}
            >
              Services
            </Link>
            <button
              ref={servicesBtnRef}
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              aria-controls="nav-services-menu"
              aria-label="Open Services menu"
              className="inline-flex items-center justify-center w-7 h-9 text-ink/80 hover:text-cobalt cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${servicesOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
            {servicesOpen && (
              <div
                id="nav-services-menu"
                className="absolute left-0 top-full mt-2 w-64 surface-card shadow-card-hover py-2 z-50 afb-arrive"
              >
                {SERVICE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="block px-4 py-2.5 text-sm font-medium text-ink hover:bg-band hover:text-cobalt"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/portfolio"
            className={`py-2 text-[16px] font-bold whitespace-nowrap transition-colors ${
              pathname?.startsWith("/portfolio") ? "text-cobalt" : "text-ink hover:text-cobalt"
            }`}
          >
            Client work
          </Link>

          <Link
            href="/about"
            className={`py-2 text-[16px] font-bold whitespace-nowrap transition-colors ${
              pathname === "/about" ? "text-cobalt" : "text-ink hover:text-cobalt"
            }`}
          >
            About
          </Link>

          <Link
            href="/#faq"
            className="py-2 text-[16px] font-bold whitespace-nowrap text-ink hover:text-cobalt transition-colors"
          >
            FAQ
          </Link>
        </nav>

        {/* Right Actions: Light/Dark switch + Outlined WhatsApp CTA (Desktop) / Compact icons (Mobile) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden lg:block">
            <AppearanceSwitch />
          </div>

          {/* Desktop Outlined WhatsApp Button (matches reference cleanly; routes through qualified gate) */}
          <button
            type="button"
            onClick={handleWhatsAppAction}
            className="hidden lg:inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[12px] border border-control-border bg-paper text-ink font-bold text-[15px] hover:bg-band hover:border-cobalt transition-colors cursor-pointer whitespace-nowrap"
          >
            <WhatsAppGreenIcon className="w-5 h-5 shrink-0" />
            <span>WhatsApp</span>
          </button>

          {/* Mobile Right Icons: 1-tap Theme shortcut + Green WhatsApp icon + Hamburger */}
          <div className="lg:hidden flex items-center gap-1">
            <MobileAppearanceShortcut />
            <button
              type="button"
              onClick={handleWhatsAppAction}
              aria-label="Chat on WhatsApp"
              title="Chat on WhatsApp"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-band cursor-pointer"
            >
              <WhatsAppGreenIcon className="w-7 h-7" />
            </button>
            <button
              ref={mobileBtnRef}
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-controls="mobile-nav-drawer"
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center w-11 h-11 rounded-btn text-ink hover:bg-band cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer (preserves all existing routes + 3-option appearance switch) */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-line surface-paper max-h-[calc(100dvh-68px)] overflow-y-auto afb-arrive"
        >
          <nav
            aria-label="Mobile navigation"
            className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 space-y-5"
          >
            <div className="space-y-1">
              {[
                { label: "AI Front Desk", href: "/ai-front-desk" },
                { label: "Video Editing", href: "/video-editing" },
                { label: "Client work", href: "/portfolio" },
                { label: "About", href: "/about" },
                { label: "Guides", href: "/guides" },
                { label: "FAQ", href: "/#faq" },
                { label: "Book a free call", href: "/contact" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block py-2.5 px-3 rounded-btn text-base font-semibold text-ink hover:bg-band hover:text-cobalt"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="border-t border-line pt-4">
              <p className="px-3 text-xs font-bold uppercase tracking-[0.14em] text-cobalt mb-2">
                Services
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {SERVICE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="py-2.5 px-3 rounded-btn text-sm font-medium text-ink hover:bg-band hover:text-cobalt"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-line pt-4">
              <p className="px-3 text-xs font-bold uppercase tracking-[0.14em] text-cobalt mb-2">
                Industries
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                {INDUSTRY_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="py-2.5 px-3 rounded-btn text-sm font-medium text-ink hover:bg-band hover:text-cobalt"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="border-t border-line pt-4 px-3">
              <p className="text-sm font-semibold text-muted mb-2">
                Day, night or device setting
              </p>
              <AppearanceSwitch onSelect={() => setMobileOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
