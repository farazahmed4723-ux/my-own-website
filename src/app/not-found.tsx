import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="bg-white py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <p className="eyebrow mb-3">404 — Page not found</p>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy leading-tight mb-4">
          We could not find that page
        </h1>
        <p className="text-muted max-w-[60ch] mb-8">
          The link may have moved, or the address may have a typo. Choose where you want to go below, or book a free call directly.
        </p>

        <div className="flex flex-wrap items-center gap-3 mb-12">
          <Link href="/contact" className="btn-primary">
            <span>Book a free call</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link href="/" className="btn-secondary">
            Go to homepage
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-8 border-t border-line">
          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-3">Top services</h2>
            <ul className="space-y-2 text-base">
              <li>
                <Link href="/ai-front-desk" className="text-teal hover:underline font-medium">
                  AI Front Desk (missed-call text-back &amp; chat)
                </Link>
              </li>
              <li>
                <Link href="/services/website-development" className="text-navy hover:text-teal">
                  Website development
                </Link>
              </li>
              <li>
                <Link href="/services/ai-chatbots" className="text-navy hover:text-teal">
                  AI chatbots
                </Link>
              </li>
              <li>
                <Link href="/services/limo-website-development" className="text-navy hover:text-teal">
                  Limo website development
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="text-navy hover:text-teal">
                  Client work
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-navy mb-3">Industries</h2>
            <ul className="space-y-2 text-base">
              <li>
                <Link href="/industries/hvac" className="text-navy hover:text-teal">
                  HVAC companies
                </Link>
              </li>
              <li>
                <Link href="/industries/plumbing" className="text-navy hover:text-teal">
                  Plumbing companies
                </Link>
              </li>
              <li>
                <Link href="/industries/roofing" className="text-navy hover:text-teal">
                  Roofing companies
                </Link>
              </li>
              <li>
                <Link href="/industries/trucking" className="text-navy hover:text-teal">
                  Trucking &amp; logistics companies
                </Link>
              </li>
              <li>
                <Link href="/services/limo-website-development" className="text-navy hover:text-teal">
                  Limo &amp; chauffeur companies
                </Link>
              </li>
              <li>
                <Link href="/contact?trade=other" className="text-teal hover:underline font-medium">
                  Another trade
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
