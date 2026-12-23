"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Star } from "lucide-react";
import { BUSINESS } from "@/lib/site-config";
import { NAVIGATION_INDUSTRIES } from "@/data/industries";
import { useTrade } from "@/context/TradeContext";

const FOOTER_COMPANY = [
  { label: "About Faraz", href: "/about" },
  { label: "Client Work", href: "/portfolio" },
  { label: "Guides", href: "/guides" },
  { label: "Process", href: "/process" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/contact" },
];

const FOOTER_SERVICES = [
  { label: "AI Front Desk", href: "/ai-front-desk" },
  { label: "Website Development", href: "/services/website-development" },
  { label: "AI Agents", href: "/services/ai-agents" },
  { label: "AI Chatbots", href: "/services/ai-chatbots" },
  { label: "AI Automation", href: "/services/ai-automation" },
  { label: "Video Editing", href: "/video-editing" },
  { label: "View All Services", href: "/services" },
];

const FOOTER_INDUSTRIES = NAVIGATION_INDUSTRIES.filter((ind) => ind.id !== "other");

export default function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  const { triggerBookingFlow } = useTrade();

  const handleWhatsAppRequest = () => {
    if (pathname === "/") {
      triggerBookingFlow({ whatsapp: true });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
    } else {
      router.push("/contact?channel=whatsapp");
    }
  };

  return (
    <footer
      data-surface="dark"
      className="surface-dark border-t border-white/15 pb-24 lg:pb-12"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14 pb-8">
        {/* Top Brand Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-white/15">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/ai-by-faraz-logo.webp"
                alt=""
                aria-hidden="true"
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-contain shrink-0 block"
              />
              <span className="font-heading text-xl font-extrabold tracking-[-0.03em] text-white">
                AI by Faraz
              </span>
            </Link>
            <span className="hidden sm:inline-block text-white/30" aria-hidden="true">|</span>
            <p className="hidden sm:block text-sm text-supporting">
              AI Front Desk, Websites, AI Agents &amp; Video Editing · Toronto, Ontario
            </p>
          </div>

          <a
            href={BUSINESS.googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-white hover:underline underline-offset-4 self-start md:self-auto"
          >
            <Star
              className="w-4 h-4 shrink-0"
              style={{ color: "var(--afb-star-dark)", fill: "var(--afb-star-dark)" }}
              aria-hidden="true"
            />
            <span>Google Business Profile</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {/* 5 Logical Footer Groups: COMPANY · SERVICES · INDUSTRIES · CONNECT · LEGAL */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-8 py-10 border-b border-white/15">
          {/* 1. COMPANY */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white/95 mb-4">
              Company
            </h2>
            <ul className="space-y-1.5 text-sm text-supporting">
              {FOOTER_COMPANY.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. SERVICES */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white/95 mb-4">
              Services
            </h2>
            <ul className="space-y-1.5 text-sm text-supporting">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. INDUSTRIES */}
          <div>
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white/95 mb-4">
              Industries
            </h2>
            <ul className="space-y-1.5 text-sm text-supporting">
              {FOOTER_INDUSTRIES.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {item.shortLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. CONNECT (NO printed phone number, NO pre-approval WhatsApp shortcut) */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-1">
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white/95 mb-4">
              Connect
            </h2>
            <ul className="space-y-1.5 text-sm text-supporting">
              <li>
                <a
                  href={BUSINESS.googleProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  <span>Google Business Profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  <span>Instagram</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  <span>YouTube</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  <span>TikTok</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="inline-flex items-center min-h-[34px] text-white/95 hover:text-white underline underline-offset-4 break-all"
                >
                  {BUSINESS.email}
                </a>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={handleWhatsAppRequest}
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-white underline underline-offset-4 hover:text-accent-dark cursor-pointer text-left"
                >
                  <span>Request WhatsApp Access</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <p className="text-xs text-supporting">
                  Opens only after enquiry review.
                </p>
              </li>
            </ul>
          </div>

          {/* 5. LEGAL */}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="font-heading text-xs font-bold uppercase tracking-[0.14em] text-white/95 mb-4">
              Legal
            </h2>
            <ul className="space-y-1.5 text-sm text-supporting">
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex items-center min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex items-center min-h-[34px] hover:text-white hover:underline underline-offset-4 transition-colors"
                >
                  Terms
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("aibyfaraz:open-cookie-preferences"));
                    }
                  }}
                  className="inline-flex items-center min-h-[44px] hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer text-left"
                >
                  Cookie Preferences
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Transparency Bar */}
        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-supporting">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>© 2026 {BUSINESS.brand} · {BUSINESS.founder}</span>
            <span>{BUSINESS.areaServedShort}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>The chat assistant on this site is an AI, not a person.</span>
            <span>
              Accessible format?{" "}
              <Link href="/contact" className="underline underline-offset-4 hover:text-white">
                Contact us
              </Link>
              .
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
