"use client";

import React, { useState } from "react";
import { ArrowUpRight, CheckCircle2, Star } from "lucide-react";
import { BUSINESS, REAL_REVIEW_EXCERPTS, type RealReviewExcerpt } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";

function GoogleGMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.61H1.27a12 12 0 0 0 0 10.78l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.94 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.61l4.01 3.09C6.23 6.86 8.88 4.75 12 4.75Z"
      />
    </svg>
  );
}

function ReviewCard({ review }: { review: RealReviewExcerpt }) {
  const [expanded, setExpanded] = useState(false);
  const text = (review.quote || "").trim();
  const isLong = text.length > 190;
  const visibleText = isLong && !expanded ? `${text.slice(0, 185).trim()}…` : text;
  const clampedRating = Math.max(1, Math.min(5, Math.round(review.rating)));

  return (
    <article className="surface-card p-6 flex flex-col justify-between gap-4 min-w-[280px] sm:min-w-0 snap-start">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5"
            aria-label={`${clampedRating} out of 5 stars on Google`}
          >
            {Array.from({ length: clampedRating }).map((_, idx) => (
              <Star
                key={idx}
                className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                aria-hidden="true"
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
            <GoogleGMark />
            <span>Google</span>
          </span>
        </div>

        {text ? (
          <div className="space-y-1.5">
            <p className="text-[15px] text-ink leading-relaxed">
              &ldquo;{visibleText}&rdquo;
            </p>
            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="text-xs font-bold text-cobalt hover:underline underline-offset-4 cursor-pointer"
              >
                {expanded ? "Show less" : "Read full review"}
              </button>
            )}
          </div>
        ) : (
          <p className="text-xs font-medium text-muted">
            Star rating submitted on Google without written comment.
          </p>
        )}
      </div>

      <footer className="pt-3 border-t border-line flex items-center justify-between gap-2 text-xs">
        <div>
          <p className="font-heading text-sm font-bold text-ink">{review.reviewerName}</p>
          {(review.businessName || review.dateLabel) && (
            <p className="text-muted">
              {[review.businessName, review.dateLabel].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        {review.sourceUrl && (
          <a
            href={review.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline underline-offset-4 shrink-0"
          >
            <span>Source</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </footer>
    </article>
  );
}

/**
 * Homepage Real Google Customer Reviews Section (#reviews).
 * Strictly truthful: displays individual review cards ONLY once verified verbatim
 * reviews are populated in REAL_REVIEW_EXCERPTS; never invents review quotes,
 * dates, or unverified aggregate ratings.
 */
export default function GoogleReviewsSection() {
  const verifiedReviews = REAL_REVIEW_EXCERPTS;
  const hasVerifiedReviews = verifiedReviews.length > 0;

  const handleGoogleClick = () => {
    trackEvent("review_link_click", { section: "homepage_reviews" });
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      data-surface="light"
      className="surface-band py-14 sm:py-18 px-4 sm:px-6 lg:px-8 border-y border-line scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-[620px]">
            <p className="afb-label mb-2.5">Client reviews</p>
            <h2
              id="reviews-heading"
              className="font-heading text-[28px] sm:text-[38px] lg:text-[42px] font-bold text-ink leading-[1.1] tracking-[-0.02em]"
            >
              What clients say about working with me
            </h2>
            <p className="text-muted text-base sm:text-[17px] leading-relaxed mt-2.5">
              Real feedback from businesses and clients I have worked with.
            </p>
          </div>

          <a
            href={BUSINESS.googleProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleGoogleClick}
            className="btn-secondary !min-h-[46px] !px-5 !text-sm sm:!text-[15px] self-start md:self-auto shrink-0"
          >
            <GoogleGMark />
            <span>Read all reviews on Google</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>
        </div>

        {hasVerifiedReviews ? (
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible pb-2 md:pb-0 snap-x snap-mandatory">
            {verifiedReviews.map((review, idx) => (
              <ReviewCard key={`${review.reviewerName}-${idx}`} review={review} />
            ))}
          </div>
        ) : (
          <div className="surface-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-[660px]">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-cobalt">
                <GoogleGMark />
                <span>Verified at the source on Google</span>
              </div>
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-ink leading-snug">
                Read genuine client feedback directly on Google
              </h3>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Instead of publishing unverified or edited quotes, you can read client reviews directly on Google and inspect live client websites right below to judge the work yourself.
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                  <span>Direct founder communication</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                  <span>Live verifiable client builds</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
                  <span>Written quotes before starting</span>
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <a
                href={BUSINESS.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleGoogleClick}
                className="btn-primary !min-h-[48px] !px-5 !text-sm sm:!text-[15px]"
              >
                <span>Read all reviews on Google</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
