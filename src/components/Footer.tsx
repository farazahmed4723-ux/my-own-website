"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Star } from "lucide-react";
import { BUSINESS } from "@/lib/site-config";
import { useTrade } from "@/context/TradeContext";

const FOOTER_SERVICES = [
  { label: "AI Front Desk", href: "/ai-front-desk" },
  { label: "Website development", href: "/services/website-development" },
  { label: "WordPress & WooCommerce", href: "/services/wordpress-development" },
  { label: "AI chatbots", href: "/services/ai-chatbots" },
  { label: "AI agents (Email replies)", href: "/services/ai-agents" },
  { label: "AI automation", href: "/services/ai-automation" },
  { label: "SEO & Google Profile", href: "/services/seo-performance" },
  { label: "E-commerce stores", href: "/services/ecommerce-solutions" },
  { label: "Limo websites", href: "/services/limo-website-development" },
  { label: "Systems integration", href: "/services/digital-solutions" },
  { label: "Custom web tools", href: "/services/custom-software-development" },
  { label: "Video editing", href: "/video-editing" },
];

const FOOTER_INDUSTRIES = [
  { label: "Plumbing", href: "/industries/plumbing" },
  { label: "HVAC", href: "/industries/hvac" },
  { label: "Roofing", href: "/industries/roofing" },
  { label: "Electrical", href: "/industries/electrical" },
  { label: "Limo & Chauffeur", href: "/services/limo-website-development" },
  { label: "Dental & Clinics", href: "/industries/dental-clinics" },
  { label: "Landscaping", href: "/industries/landscaping" },
  { label: "Restaurants", href: "/industries/restaurants" },
  { label: "Every trade", href: "/contact?trade=other" },
];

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
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-14 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/20">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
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
            <p className="text-sm text-supporting leading-relaxed">
              Websites, AI Front Desk, AI agents, and short-form video editing. Built directly in Toronto, Ontario.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-supporting pt-1">
              <a
                href={BUSINESS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-white min-h-[44px] inline-flex items-center"
              >
                LinkedIn
              </a>
              <a
                href={BUSINESS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-white min-h-[44px] inline-flex items-center"
              >
                Instagram
              </a>
              <a
                href={BUSINESS.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-white min-h-[44px] inline-flex items-center"
              >
                YouTube
              </a>
              <a
                href={BUSINESS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 hover:text-white min-h-[44px] inline-flex items-center"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* Column 2: Services */}
          <div>
            <h2 className="font-heading text-sm font-bold text-white mb-4">
              Services
            </h2>
            <ul className="space-y-2 text-sm text-supporting">
              {FOOTER_SERVICES.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Industries */}
          <div>
            <h2 className="font-heading text-sm font-bold text-white mb-4">
              Industries
            </h2>
            <ul className="space-y-2 text-sm text-supporting">
              {FOOTER_INDUSTRIES.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="hover:text-white hover:underline underline-offset-4 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact & Trust (NO printed phone number, NO pre-approval WhatsApp shortcut) */}
          <div className="space-y-4">
            <h2 className="font-heading text-sm font-bold text-white">
              Contact Faraz
            </h2>
            <div className="space-y-1.5 text-sm text-supporting">
              <p className="font-semibold text-white">{BUSINESS.founder}</p>
              <p>{BUSINESS.areaServedShort}</p>
              <p>
                <a
                  href={`mailto:${BUSINESS.email}`}
                  className="underline underline-offset-4 hover:text-white inline-flex items-center min-h-[44px]"
                >
                  {BUSINESS.email}
                </a>
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={handleWhatsAppRequest}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-white underline underline-offset-4 hover:text-accent-dark cursor-pointer"
              >
                <span>Request WhatsApp access</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <p className="text-xs text-supporting">
                WhatsApp opens only after project review.
              </p>
            </div>

            <div className="pt-2 border-t border-white/15">
              <a
                href={BUSINESS.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:underline underline-offset-4 min-h-[44px]"
              >
                <Star
                  className="w-4 h-4 shrink-0"
                  style={{ color: "var(--afb-star-dark)", fill: "var(--afb-star-dark)" }}
                  aria-hidden="true"
                />
                <span>5-star reviews on Google</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Legal & Disclosures */}
        <div className="pt-7 flex flex-col gap-3 text-xs text-supporting">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>© 2026 {BUSINESS.brand}</span>
              <Link href="/privacy" className="hover:text-white underline underline-offset-4">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-white underline underline-offset-4">
                Terms
              </Link>
              <Link href="/guides" className="hover:text-white underline underline-offset-4">
                Guides
              </Link>
              <Link href="/process" className="hover:text-white underline underline-offset-4">
                Process
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("aibyfaraz:open-cookie-preferences"));
                  }
                }}
                className="hover:text-white underline underline-offset-4 cursor-pointer"
              >
                Cookie preferences
              </button>
            </div>
            <span>The chat assistant on this site is an AI, not a person.</span>
            <span>
              Need this site in an accessible format?{" "}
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
