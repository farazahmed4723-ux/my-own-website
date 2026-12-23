"use client";

import React from "react";
import { Star, ExternalLink } from "lucide-react";
import { BUSINESS, REAL_REVIEW_EXCERPTS } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";

interface ReviewExcerptsBlockProps {
  variant?: "on-dark" | "compact" | "on-light";
  heading?: string;
}

/**
 * Displays verified Google review excerpts once pasted into REAL_REVIEW_EXCERPTS.
 * Never fabricates review text, reviewer names, or review counts.
 */
export default function ReviewExcerptsBlock({
  variant = "on-light",
  heading,
}: ReviewExcerptsBlockProps) {
  const isDark = variant === "on-dark";
  const hasRealReviews = REAL_REVIEW_EXCERPTS.length > 0;

  const handleGoogleClick = () => {
    trackEvent("review_link_click", { section: variant });
  };

  if (variant === "compact") {
    const first = REAL_REVIEW_EXCERPTS[0];
    return (
      <div className="rounded-card border border-white/20 bg-white/5 p-5 text-left">
        {heading && (
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold mb-2">
            {heading}
          </p>
        )}
        <div className="flex items-center gap-1 text-gold mb-2" aria-label="5 stars on Google">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-gold text-gold" aria-hidden="true" />
          ))}
        </div>
        {first ? (
          <>
            {first.quote ? (
              <p className="text-sm text-white/95 leading-relaxed mb-2">
                &ldquo;{first.quote}&rdquo;
              </p>
            ) : null}
            <p className="text-xs text-white/75">
              — {first.reviewerName}
              {first.businessName ? `, ${first.businessName}` : ""}
            </p>
          </>
        ) : (
          <p className="text-sm text-white/85 leading-relaxed">
            Read verified feedback from real business owners directly on Google.
          </p>
        )}
        <a
          href={BUSINESS.googleProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleGoogleClick}
          className="inline-flex items-center gap-1.5 mt-3 text-sm font-semibold text-white underline underline-offset-4 hover:text-gold"
        >
          <span>Read all reviews on Google</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div>
      {heading && (
        <h3
          className={`font-heading text-xl font-bold mb-4 ${
            isDark ? "text-white" : "text-navy"
          }`}
        >
          {heading}
        </h3>
      )}

      {hasRealReviews ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          {REAL_REVIEW_EXCERPTS.slice(0, 3).map((rev, idx) => (
            <blockquote
              key={idx}
              className={`rounded-card p-6 border ${
                isDark
                  ? "bg-white/5 border-white/15 text-white"
                  : "bg-white border-line text-navy"
              }`}
            >
              <div className="flex items-center gap-1 text-gold mb-3" aria-label="5-star Google review">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-gold text-gold" aria-hidden="true" />
                ))}
              </div>
              {rev.quote ? (
                <p
                  className={`text-sm leading-relaxed mb-4 ${
                    isDark ? "text-white/90" : "text-navy"
                  }`}
                >
                  &ldquo;{rev.quote}&rdquo;
                </p>
              ) : (
                <p
                  className={`text-xs mb-4 ${
                    isDark ? "text-white/70" : "text-muted"
                  }`}
                >
                  Star rating submitted on Google.
                </p>
              )}
              <footer className={`text-xs font-medium ${isDark ? "text-white/70" : "text-muted"}`}>
                {rev.reviewerName}
                {rev.businessName ? ` · ${rev.businessName}` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      ) : (
        <div
          className={`rounded-card p-6 border mb-6 ${
            isDark
              ? "bg-white/5 border-white/15 text-white"
              : "bg-white border-line text-navy"
          }`}
        >
          {/* [PLACEHOLDER: REAL GOOGLE REVIEW EXCERPTS] Add 2-3 verbatim client reviews in src/lib/site-config.ts -> REAL_REVIEW_EXCERPTS */}
          <div className="flex items-center gap-1 text-gold mb-2" aria-label="5-star reviews on Google">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-gold text-gold" aria-hidden="true" />
            ))}
          </div>
          <p className={`text-base font-semibold mb-1 ${isDark ? "text-white" : "text-navy"}`}>
            5-star reviews on Google
          </p>
          <p className={`text-sm max-w-[62ch] ${isDark ? "text-white/80" : "text-muted"}`}>
            All client reviews are published directly on my Google Business Profile so you can read them at the source.
          </p>
        </div>
      )}

      <a
        href={BUSINESS.googleProfileUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleGoogleClick}
        className={`inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4 ${
          isDark
            ? "text-white hover:text-gold"
            : "text-teal hover:text-teal-dark"
        }`}
      >
        <span>Read all reviews on Google</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
}
