"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Lightweight, progressive-enhancement scroll-reveal & pop-up observer.
 * - Runs only when prefers-reduced-motion: no-preference.
 * - Never hides above-the-fold content or portrait/skyline.
 * - Reveals each below-the-fold section's label, heading, intro text, and content block
 *   once on scroll with subtle stagger, then unobserves.
 * - Works cleanly across client-side route transitions.
 */
export default function ScrollMotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    if (!motionQuery.matches || !("IntersectionObserver" in window)) return;

    const main = document.getElementById("main-content");
    if (!main) return;

    const sections = Array.from(main.querySelectorAll<HTMLElement>("section"));
    const targets: HTMLElement[] = [];

    sections.forEach((sec, secIdx) => {
      // Never delay the very first hero section above the fold
      if (secIdx === 0) return;

      const rect = sec.getBoundingClientRect();
      // Skip anything already well inside the viewport on initial load / hash jump
      if (rect.top < window.innerHeight * 0.85) return;

      const label = sec.querySelector<HTMLElement>(".afb-label, .eyebrow");
      const heading = sec.querySelector<HTMLElement>("h2");
      const intro = heading?.nextElementSibling?.matches("p")
        ? (heading.nextElementSibling as HTMLElement)
        : sec.querySelector<HTMLElement>("p:not(.afb-label):not(.eyebrow)");
      const primaryBlock = sec.querySelector<HTMLElement>(
        ".surface-card, .grid, ol, table, #callform"
      );

      const group = [
        { el: label, delay: 0 },
        { el: heading, delay: 75 },
        { el: intro, delay: 140 },
        { el: primaryBlock, delay: 190 },
      ];

      const seenInSection = new Set<HTMLElement>();
      group.forEach(({ el, delay }) => {
        if (!el || seenInSection.has(el)) return;
        // Never animate portrait or skyline
        if (el.querySelector('img[src*="faraz-hero-portrait"]')) return;
        seenInSection.add(el);
        el.style.setProperty("--afb-delay", `${delay}ms`);
        el.dataset.reveal = "pending";
        targets.push(el);
      });
    });

    if (targets.length === 0) return;

    const revealAll = () => {
      targets.forEach((el) => {
        el.dataset.reveal = "visible";
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.dataset.reveal = "visible";
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -12px 0px" }
    );

    targets.forEach((el) => io.observe(el));

    // Safety net: reveal any remaining items if the user reaches near the bottom
    const onScrollSafety = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        revealAll();
        io.disconnect();
        window.removeEventListener("scroll", onScrollSafety);
      }
    };
    window.addEventListener("scroll", onScrollSafety, { passive: true });

    const onMotionChange = () => {
      if (!motionQuery.matches) {
        revealAll();
        io.disconnect();
      }
    };
    if (motionQuery.addEventListener) {
      motionQuery.addEventListener("change", onMotionChange);
    }

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScrollSafety);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener("change", onMotionChange);
      }
      // Ensure nothing stays pending on unmount
      revealAll();
    };
  }, [pathname]);

  return null;
}
