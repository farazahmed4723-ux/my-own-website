"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

/**
 * Fires GA4 `guide_read` once when the visitor scrolls past 75% of a guide.
 */
export default function GuideScrollTracker({ slug }: { slug: string }) {
  const firedRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      if (firedRef.current) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= 0.75) {
        firedRef.current = true;
        trackEvent("guide_read", { guide: slug });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  return null;
}
