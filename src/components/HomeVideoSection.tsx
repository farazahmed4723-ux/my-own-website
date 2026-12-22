"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import {
  COMPARISON_PAIRS,
  VERIFIED_GALLERY_CLIPS,
  type ClipRecord,
} from "@/data/video-clips";

function PlayTriangle() {
  return (
    <span
      aria-hidden="true"
      className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-white text-[#123B99] grid place-items-center shadow-md group-hover:bg-[#1B54D4] group-hover:text-white transition-colors"
    >
      <svg width="18" height="18" viewBox="0 0 20 20">
        <path d="M5 2 18 10 5 18Z" fill="currentColor" />
      </svg>
    </span>
  );
}

interface HomeVideoSectionProps {
  showServicePageLink?: boolean;
}

/**
 * Video portfolio section for both the homepage (#edits) and /video-editing.
 * Reuses real local /videos/ and /images/videos/ assets with original poster colours.
 * No autoplay, hover video, or simultaneous sound. Native modal dialog loads only
 * the selected MP4 on deliberate Play click.
 */
export default function HomeVideoSection({
  showServicePageLink = true,
}: HomeVideoSectionProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { triggerBookingFlow } = useTrade();

  const [pairIndex, setPairIndex] = useState<number>(0);
  const [activeClip, setActiveClip] = useState<ClipRecord | null>(null);
  const [clipError, setClipError] = useState<boolean>(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  const activePair = COMPARISON_PAIRS[pairIndex];

  const openClip = (clip: ClipRecord, triggerEl: HTMLButtonElement | null) => {
    openerRef.current = triggerEl;
    setClipError(false);
    setActiveClip(clip);
    const dlg = dialogRef.current;
    if (dlg && !dlg.open) {
      dlg.showModal();
    }
    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
  };

  const closeDialog = () => {
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.removeAttribute("src");
      vid.load();
    }
    const dlg = dialogRef.current;
    if (dlg && dlg.open) {
      dlg.close();
    }
    setActiveClip(null);
    openerRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    const onNativeClose = () => {
      const vid = videoRef.current;
      if (vid) {
        vid.pause();
        vid.removeAttribute("src");
        vid.load();
      }
      setActiveClip(null);
      openerRef.current?.focus({ preventScroll: true });
    };
    const onVisibility = () => {
      if (document.hidden && videoRef.current) {
        videoRef.current.pause();
      }
    };
    dlg.addEventListener("close", onNativeClose);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      dlg.removeEventListener("close", onNativeClose);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const handleDiscussVideo = (sampleTitle?: string) => {
    if (pathname === "/") {
      triggerBookingFlow({
        service: "Video Editing",
        sampleRef: sampleTitle,
        whatsapp: false,
      });
      document.getElementById("booking")?.scrollIntoView({ block: "start" });
      return;
    }
    const params = new URLSearchParams({ service: "Video Editing" });
    if (sampleTitle) params.set("sample", sampleTitle);
    router.push(`/contact?${params.toString()}`);
  };

  return (
    <section
      id="edits"
      data-surface="light"
      className="surface-band py-16 sm:py-20 px-4 sm:px-6 border-y border-line scroll-mt-24"
    >
      <div className="max-w-[1200px] mx-auto">
        <p className="afb-label mb-3">Video editing / Toronto &amp; GTA</p>
        <h2 className="font-heading text-[30px] sm:text-[42px] font-bold text-ink leading-[1.08] max-w-[24ch]">
          From phone footage to a finished reel
        </h2>
        <p className="text-muted text-base sm:text-lg mt-3 max-w-[64ch]">
          I edit Instagram Reels, TikToks and YouTube Shorts. Compare the original recording with my edit, then pick a style for your own video.
        </p>

        {/* Comparison Switcher */}
        <div
          className="flex flex-wrap gap-2 mt-6 mb-5"
          role="group"
          aria-label="Choose a comparison"
        >
          {COMPARISON_PAIRS.map((pair, idx) => {
            const pressed = idx === pairIndex;
            return (
              <button
                key={pair.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setPairIndex(idx)}
                className={`min-h-[44px] px-4 py-2 rounded-full text-sm sm:text-[15px] font-semibold border cursor-pointer transition-colors ${
                  pressed
                    ? "bg-cobalt text-[var(--afb-on-action)] border-cobalt"
                    : "bg-paper text-ink border-control-border hover:border-cobalt"
                }`}
              >
                {pair.label}
              </button>
            );
          })}
        </div>

        {/* Comparison Pair Card */}
        <div
          key={activePair.id}
          className="surface-card p-5 sm:p-8 grid grid-cols-1 md:grid-cols-[1fr_210px_210px] lg:grid-cols-[1fr_230px_230px] gap-6 items-start afb-swap"
        >
          <div className="max-w-[440px]">
            <h3 className="font-heading text-2xl sm:text-[30px] font-bold text-ink leading-tight">
              {activePair.title}
            </h3>
            <p className="text-muted text-base mt-3 leading-relaxed">
              {activePair.explanation}
            </p>
            <p className="text-sm text-muted mt-3">{activePair.note}</p>
            <div className="flex flex-wrap items-center gap-4 mt-5">
              <button
                type="button"
                onClick={() => handleDiscussVideo(activePair.title)}
                className="inline-flex items-center gap-2 min-h-[44px] font-bold text-cobalt hover:underline underline-offset-4 cursor-pointer"
              >
                <span>Discuss a video edit</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              {showServicePageLink && (
                <Link
                  href="/video-editing"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-ink underline underline-offset-4 hover:text-cobalt"
                >
                  See all video editing services
                </Link>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:contents gap-3">
            {[activePair.before, activePair.after].map((clip) => (
              <button
                key={clip.id}
                type="button"
                onClick={(e) => openClip(clip, e.currentTarget)}
                aria-label={`Play ${clip.subtitle} · ${clip.technique} · ${clip.duration}`}
                className="group block text-left w-full min-w-0 rounded-xl cursor-pointer"
              >
                <span className="relative block aspect-[9/16] rounded-[13px] overflow-hidden bg-[#0B1831]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={clip.posterUrl}
                    alt={`${clip.title} poster frame`}
                    width={720}
                    height={1280}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                  <PlayTriangle />
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#07172F]/90 text-white text-xs font-semibold tabular-nums">
                    {clip.duration}
                  </span>
                </span>
                <span className="block text-xs font-bold text-cobalt mt-3">
                  {clip.technique}
                </span>
                <strong className="block font-heading text-base sm:text-lg font-bold text-ink leading-snug mt-0.5">
                  {clip.subtitle}
                </strong>
              </button>
            ))}
          </div>
        </div>

        {/* Five finished edits wall (5 across wide / 3 tablet / 2 phone / 1 narrow) */}
        <div className="flex flex-wrap items-baseline justify-between gap-2 mt-12 mb-5">
          <h3 className="font-heading text-2xl sm:text-[28px] font-bold text-ink">
            Five edits to explore
          </h3>
          <p className="text-sm text-muted">
            Select any sample to play with native controls and sound.
          </p>
        </div>

        <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
          {VERIFIED_GALLERY_CLIPS.map((clip) => (
            <button
              key={clip.id}
              type="button"
              onClick={(e) => openClip(clip, e.currentTarget)}
              aria-label={`Play ${clip.title} · ${clip.technique} · ${clip.duration}`}
              className="group block text-left w-full min-w-0 rounded-xl cursor-pointer afb-lift"
            >
              <span className="relative block aspect-[9/16] rounded-[13px] overflow-hidden bg-[#0B1831]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={clip.posterUrl}
                  alt={`${clip.title} — ${clip.technique}`}
                  width={720}
                  height={1280}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-contain"
                />
                <PlayTriangle />
                <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#07172F]/90 text-white text-xs font-semibold tabular-nums">
                  {clip.duration}
                </span>
              </span>
              <span className="block text-xs font-bold text-cobalt mt-3 leading-snug">
                {clip.technique}
              </span>
              <strong className="block font-heading text-base font-bold text-ink leading-snug mt-0.5">
                {clip.title}
              </strong>
            </button>
          ))}
        </div>
      </div>

      {/* Native modal video player dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby="video-dialog-heading"
        className="afb-dialog w-[min(94vw,480px)]"
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            const r = dialogRef.current.getBoundingClientRect();
            if (
              e.clientX < r.left ||
              e.clientX > r.right ||
              e.clientY < r.top ||
              e.clientY > r.bottom
            ) {
              closeDialog();
            }
          }
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 id="video-dialog-heading" className="font-heading text-lg font-bold text-ink">
            {activeClip?.title || "Video sample"}
          </h3>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeDialog}
            aria-label="Close video"
            className="min-h-[44px] px-4 rounded-full border border-control-border text-sm font-bold text-ink hover:bg-band cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>

        <video
          ref={videoRef}
          key={activeClip?.videoUrl || "empty"}
          src={activeClip?.videoUrl}
          poster={activeClip?.posterUrl}
          controls
          playsInline
          preload="none"
          onError={() => setClipError(true)}
          className="w-full h-[min(60dvh,600px)] object-contain bg-[#070D18] rounded-[10px] my-3"
        />

        {activeClip && (
          <div className="space-y-3">
            <p className="text-sm text-muted leading-relaxed">
              {activeClip.description} ({activeClip.duration})
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  const title = activeClip.title;
                  closeDialog();
                  handleDiscussVideo(title);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-cobalt underline underline-offset-4 cursor-pointer"
              >
                <span>Request a style like this</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <a
                href={activeClip.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-muted underline underline-offset-2"
              >
                Open direct MP4
              </a>
            </div>
          </div>
        )}

        {clipError && (
          <p role="status" className="text-sm font-semibold text-[var(--afb-error)] mt-2">
            Video unavailable right now. Use the direct MP4 link above or check your connection.
          </p>
        )}
      </dialog>
    </section>
  );
}
