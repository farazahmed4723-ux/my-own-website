"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import {
  AppearanceSwitch,
  MobileAppearanceShortcut,
} from "@/components/AppearanceControl";
import { NAVIGATION_INDUSTRIES } from "@/data/industries";
import { useTrade } from "@/context/TradeContext";
import { trackEvent } from "@/lib/analytics";

interface ServiceMenuLink {
  label: string;
  desc: string;
  href: string;
}

interface ServiceMenuGroup {
  heading: string;
  items: ServiceMenuLink[];
}

const SERVICE_GROUPS: ServiceMenuGroup[] = [
  {
    heading: "AI & Automation",
    items: [
      {
        label: "AI Front Desk",
        desc: "Missed-call text-back & 24/7 chat",
        href: "/ai-front-desk",
      },
      {
        label: "AI Agents",
        desc: "Inbox sorting & draft replies",
        href: "/services/ai-agents",
      },
      {
        label: "AI Chatbots",
        desc: "Website answers from your policies",
        href: "/services/ai-chatbots",
      },
      {
        label: "AI Automation",
        desc: "Lead routing, follow-ups & CRM sync",
        href: "/services/ai-automation",
      },
      {
        label: "Email Automation",
        desc: "Reviewed or approved email replies",
        href: "/services/ai-agents#email-replies",
      },
    ],
  },
  {
    heading: "Website Development",
    items: [
      {
        label: "Business Websites",
        desc: "Fast sites built to capture enquiries",
        href: "/services/website-development",
      },
      {
        label: "WordPress Development",
        desc: "Clean editable pages & WooCommerce",
        href: "/services/wordpress-development",
      },
      {
        label: "E-commerce Development",
        desc: "Shopify & online storefronts",
        href: "/services/ecommerce-solutions",
      },
      {
        label: "Limo Website Development",
        desc: "Fleet pages & ride quote flows",
        href: "/services/limo-website-development",
      },
      {
        label: "Custom Software Development",
        desc: "Tailored web tools & client portals",
        href: "/services/custom-software-development",
      },
      {
        label: "Systems Integration",
        desc: "Connect forms, calendars & tools",
        href: "/services/digital-solutions",
      },
    ],
  },
  {
    heading: "Marketing & Content",
    items: [
      {
        label: "SEO & Google Business Profile",
        desc: "Local GTA search visibility",
        href: "/services/seo-performance",
      },
      {
        label: "Video Editing",
        desc: "Reels, TikToks & Shorts from raw clips",
        href: "/video-editing",
      },
    ],
  },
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

  const [openMenu, setOpenMenu] = useState<"services" | "industries" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<"services" | "industries" | null>(null);

  const navRef = useRef<HTMLElement>(null);
  const servicesBtnRef = useRef<HTMLButtonElement>(null);
  const industriesBtnRef = useRef<HTMLButtonElement>(null);
  const mobileBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileAccordion(null);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (openMenu === "services") {
          setOpenMenu(null);
          servicesBtnRef.current?.focus();
        } else if (openMenu === "industries") {
          setOpenMenu(null);
          industriesBtnRef.current?.focus();
        } else if (mobileOpen) {
          setMobileOpen(false);
          mobileBtnRef.current?.focus();
        }
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openMenu, mobileOpen]);

  const handleBookCallAction = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setOpenMenu(null);
    setMobileOpen(false);
    trackEvent("book_call_click", { location: "header" });
    if (pathname === "/") {
      e.preventDefault();
      triggerBookingFlow({ whatsapp: false });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
    }
  };

  const handleWhatsAppAction = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    trackEvent("whatsapp_access_request", { location: "header" });
    if (pathname === "/") {
      triggerBookingFlow({ whatsapp: true });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
      return;
    }
    router.push("/contact?channel=whatsapp");
  };

  const isServicesActive =
    pathname?.startsWith("/services") || pathname === "/video-editing";
  const isIndustriesActive = pathname?.startsWith("/industries");

  return (
    <header
      ref={navRef}
      data-surface="light"
      className="sticky top-0 z-40 surface-paper/95 backdrop-blur-sm border-b border-line"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] lg:h-[76px] flex items-center justify-between gap-3">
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
            width={40}
            height={40}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-contain shrink-0 block"
          />
          <span className="font-heading text-[19px] sm:text-[21px] xl:text-[22px] font-extrabold tracking-[-0.035em] text-ink whitespace-nowrap">
            AI by Faraz
          </span>
        </Link>

        {/* Center Desktop Navigation: AI Front Desk · Services · Industries · Client Work · Guides · About */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-3.5 xl:gap-6 min-w-0"
        >
          <Link
            href="/ai-front-desk"
            className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
              pathname === "/ai-front-desk"
                ? "text-cobalt"
                : "text-ink hover:text-cobalt"
            }`}
          >
            AI Front Desk
          </Link>

          {/* Services Grouped Dropdown */}
          <div className="relative inline-flex items-center">
            <Link
              href="/services"
              onClick={() => setOpenMenu(null)}
              className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
                isServicesActive ? "text-cobalt" : "text-ink hover:text-cobalt"
              }`}
            >
              Services
            </Link>
            <button
              ref={servicesBtnRef}
              type="button"
              onClick={() =>
                setOpenMenu((prev) => (prev === "services" ? null : "services"))
              }
              aria-expanded={openMenu === "services"}
              aria-controls="nav-services-menu"
              aria-label="Toggle Services menu"
              className="inline-flex items-center justify-center w-7 h-9 text-ink/80 hover:text-cobalt cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMenu === "services" ? "rotate-180 text-cobalt" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === "services" && (
              <div
                id="nav-services-menu"
                role="region"
                aria-label="Services menu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2.5 w-[min(92vw,760px)] surface-card shadow-card-hover border border-line rounded-[16px] p-5 z-50 afb-arrive"
              >
                <div className="grid grid-cols-3 gap-5">
                  {SERVICE_GROUPS.map((group) => (
                    <div key={group.heading} className="space-y-2">
                      <p className="px-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-cobalt">
                        {group.heading}
                      </p>
                      <ul className="space-y-0.5">
                        {group.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="block px-2.5 py-2 rounded-[10px] hover:bg-band transition-colors group"
                            >
                              <span className="block text-[13.5px] font-bold text-ink group-hover:text-cobalt leading-snug">
                                {item.label}
                              </span>
                              <span className="block text-[12px] text-muted leading-snug mt-0.5">
                                {item.desc}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3.5 border-t border-line flex items-center justify-between gap-4 px-2.5">
                  <span className="text-xs text-muted">
                    Every project is quoted clearly in writing after a free call.
                  </span>
                  <Link
                    href="/services"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-cobalt hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    <span>View all services</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Industries Dropdown */}
          <div className="relative inline-flex items-center">
            <Link
              href="/#industries"
              onClick={() => setOpenMenu(null)}
              className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
                isIndustriesActive ? "text-cobalt" : "text-ink hover:text-cobalt"
              }`}
            >
              Industries
            </Link>
            <button
              ref={industriesBtnRef}
              type="button"
              onClick={() =>
                setOpenMenu((prev) =>
                  prev === "industries" ? null : "industries"
                )
              }
              aria-expanded={openMenu === "industries"}
              aria-controls="nav-industries-menu"
              aria-label="Toggle Industries menu"
              className="inline-flex items-center justify-center w-7 h-9 text-ink/80 hover:text-cobalt cursor-pointer"
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  openMenu === "industries" ? "rotate-180 text-cobalt" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {openMenu === "industries" && (
              <div
                id="nav-industries-menu"
                role="region"
                aria-label="Industries menu"
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2.5 w-[440px] surface-card shadow-card-hover border border-line rounded-[16px] p-4 z-50 afb-arrive"
              >
                <p className="px-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-cobalt mb-2">
                  Industries served across Toronto &amp; GTA
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {NAVIGATION_INDUSTRIES.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="px-3 py-2.5 rounded-[10px] text-[13.5px] font-semibold text-ink hover:bg-band hover:text-cobalt transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
                <div className="mt-3 pt-3 border-t border-line px-2.5 flex items-center justify-between">
                  <Link
                    href="/#industries"
                    onClick={() => setOpenMenu(null)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cobalt hover:underline underline-offset-4"
                  >
                    <span>Compare solutions by industry</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/portfolio"
            className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
              pathname?.startsWith("/portfolio")
                ? "text-cobalt"
                : "text-ink hover:text-cobalt"
            }`}
          >
            Client Work
          </Link>

          <Link
            href="/guides"
            className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
              pathname?.startsWith("/guides")
                ? "text-cobalt"
                : "text-ink hover:text-cobalt"
            }`}
          >
            Guides
          </Link>

          <Link
            href="/about"
            className={`py-2 text-[14px] xl:text-[15px] font-bold whitespace-nowrap transition-colors ${
              pathname === "/about" ? "text-cobalt" : "text-ink hover:text-cobalt"
            }`}
          >
            About
          </Link>
        </nav>

        {/* Right Actions: Theme Controls + Book a free call Primary CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Compact 1-tap toggle at 1024-1279px so 6 nav items never wrap; full 3-way switch at >=1280px */}
          <div className="hidden lg:block xl:hidden">
            <MobileAppearanceShortcut />
          </div>
          <div className="hidden xl:block">
            <AppearanceSwitch />
          </div>

          {/* Desktop Primary CTA */}
          <Link
            href="/#booking"
            onClick={handleBookCallAction}
            className="hidden lg:inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 xl:px-5 rounded-[11px] bg-cobalt text-[var(--afb-on-action)] font-bold text-[14px] xl:text-[15px] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Book a free call</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Link>

          {/* Mobile / Tablet Controls: Theme shortcut + WhatsApp (approval-gated) + Hamburger */}
          <div className="lg:hidden flex items-center gap-1">
            <MobileAppearanceShortcut />
            <button
              type="button"
              onClick={handleWhatsAppAction}
              aria-label="Request WhatsApp access"
              title="Request WhatsApp access"
              className="inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-band cursor-pointer"
            >
              <WhatsAppGreenIcon className="w-6 h-6" />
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

      {/* Mobile / Tablet Accordion Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-line surface-paper max-h-[calc(100dvh-68px)] overflow-y-auto afb-arrive"
          style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom))" }}
        >
          <nav
            aria-label="Mobile navigation"
            className="max-w-[760px] mx-auto px-4 sm:px-6 py-4 space-y-3"
          >
            {/* Primary CTA at top for easy one-handed reach */}
            <div className="flex flex-col sm:flex-row gap-2 pb-2 border-b border-line">
              <Link
                href="/#booking"
                onClick={handleBookCallAction}
                className="btn-primary flex-1 !min-h-[46px] !text-[15px]"
              >
                <span>Book a free call</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleWhatsAppAction}
                className="btn-secondary !min-h-[46px] !text-[14px] justify-center"
              >
                <WhatsAppGreenIcon className="w-5 h-5 shrink-0" />
                <span>Request WhatsApp</span>
              </button>
            </div>

            {/* Direct Top-Level Links */}
            <div className="space-y-0.5">
              <Link
                href="/ai-front-desk"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between min-h-[46px] px-3 rounded-[10px] text-base font-bold text-ink hover:bg-band hover:text-cobalt"
              >
                <span>AI Front Desk</span>
                <ArrowRight className="w-4 h-4 text-muted" aria-hidden="true" />
              </Link>

              {/* Services Expandable Accordion */}
              <div className="rounded-[10px] border border-line/80 overflow-hidden">
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "services"}
                  aria-controls="mobile-services-panel"
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "services" ? null : "services"
                    )
                  }
                  className="w-full flex items-center justify-between min-h-[48px] px-3 text-base font-bold text-ink hover:bg-band cursor-pointer"
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`w-5 h-5 text-cobalt transition-transform ${
                      mobileAccordion === "services" ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileAccordion === "services" && (
                  <div
                    id="mobile-services-panel"
                    className="px-3 pb-3 pt-1 space-y-4 bg-band/50 border-t border-line"
                  >
                    {SERVICE_GROUPS.map((group) => (
                      <div key={group.heading} className="space-y-1">
                        <p className="px-2 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-cobalt">
                          {group.heading}
                        </p>
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex flex-col justify-center min-h-[44px] px-2 py-1.5 rounded-[8px] hover:bg-paper"
                          >
                            <span className="text-sm font-semibold text-ink">
                              {item.label}
                            </span>
                            <span className="text-xs text-muted">
                              {item.desc}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ))}
                    <Link
                      href="/services"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-sm font-bold text-cobalt"
                    >
                      <span>View all services</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Industries Expandable Accordion */}
              <div className="rounded-[10px] border border-line/80 overflow-hidden mt-1.5">
                <button
                  type="button"
                  aria-expanded={mobileAccordion === "industries"}
                  aria-controls="mobile-industries-panel"
                  onClick={() =>
                    setMobileAccordion((prev) =>
                      prev === "industries" ? null : "industries"
                    )
                  }
                  className="w-full flex items-center justify-between min-h-[48px] px-3 text-base font-bold text-ink hover:bg-band cursor-pointer"
                >
                  <span>Industries</span>
                  <ChevronDown
                    className={`w-5 h-5 text-cobalt transition-transform ${
                      mobileAccordion === "industries" ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {mobileAccordion === "industries" && (
                  <div
                    id="mobile-industries-panel"
                    className="px-3 pb-3 pt-2 bg-band/50 border-t border-line"
                  >
                    <div className="grid grid-cols-2 gap-1">
                      {NAVIGATION_INDUSTRIES.map((item) => (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center min-h-[44px] px-2.5 rounded-[8px] text-sm font-semibold text-ink hover:bg-paper hover:text-cobalt"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/portfolio"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between min-h-[46px] px-3 rounded-[10px] text-base font-bold text-ink hover:bg-band hover:text-cobalt"
              >
                <span>Client Work</span>
              </Link>
              <Link
                href="/guides"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between min-h-[46px] px-3 rounded-[10px] text-base font-bold text-ink hover:bg-band hover:text-cobalt"
              >
                <span>Guides</span>
              </Link>
              <Link
                href="/about"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between min-h-[46px] px-3 rounded-[10px] text-base font-bold text-ink hover:bg-band hover:text-cobalt"
              >
                <span>About</span>
              </Link>
              <Link
                href="/#faq"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between min-h-[46px] px-3 rounded-[10px] text-base font-bold text-ink hover:bg-band hover:text-cobalt"
              >
                <span>FAQ</span>
              </Link>
            </div>

            {/* Theme Selection */}
            <div className="border-t border-line pt-3 px-2 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-muted">
                Day, night or device setting
              </span>
              <AppearanceSwitch onSelect={() => setMobileOpen(false)} />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
