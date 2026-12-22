"use client";

import React, { useEffect, useState, useCallback } from "react";

type ThemeChoice = "light" | "dark" | "system";
type EffectiveTone = "light" | "dark";

const STORAGE_KEY = "aibyfaraz.appearance";

function isValidChoice(v: string | null): v is ThemeChoice {
  return v === "light" || v === "dark" || v === "system";
}

function getEffectiveTone(choice: ThemeChoice, mediaDark: boolean): EffectiveTone {
  if (choice === "system") return mediaDark ? "dark" : "light";
  return choice;
}

function paintDocument(savedChoice: ThemeChoice, trialChoice: ThemeChoice | null) {
  if (typeof window === "undefined") return;
  const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const effective = trialChoice || savedChoice;
  const tone = getEffectiveTone(effective, mediaDark);
  const root = document.documentElement;
  root.dataset.theme = tone;
  root.style.colorScheme = tone;
  root.dataset.choice = savedChoice;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", tone === "dark" ? "#0C1422" : "#FFFFFF");
  }
}

export function useAppearance() {
  const [choice, setChoice] = useState<ThemeChoice>("system");
  const [effectiveTone, setEffectiveTone] = useState<EffectiveTone>("light");
  const [trial, setTrial] = useState<ThemeChoice | null>(null);

  const syncFromDom = useCallback(() => {
    if (typeof window === "undefined") return;
    let saved: ThemeChoice = "system";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isValidChoice(stored)) saved = stored;
    } catch {
      const domChoice = document.documentElement.dataset.choice || null;
      if (isValidChoice(domChoice)) saved = domChoice;
    }
    const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setChoice(saved);
    setEffectiveTone(getEffectiveTone(saved, mediaDark));
  }, []);

  useEffect(() => {
    syncFromDom();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onMediaChange = () => {
      const domChoice = document.documentElement.dataset.choice || "system";
      const saved: ThemeChoice = isValidChoice(domChoice) ? domChoice : "system";
      paintDocument(saved, null);
      setEffectiveTone(getEffectiveTone(saved, media.matches));
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next: ThemeChoice = isValidChoice(e.newValue) ? e.newValue : "system";
        setTrial(null);
        setChoice(next);
        paintDocument(next, null);
        setEffectiveTone(getEffectiveTone(next, media.matches));
      }
    };

    const onCustomSync = (e: Event) => {
      const detail = (e as CustomEvent<{ choice: ThemeChoice }>).detail;
      if (detail && isValidChoice(detail.choice)) {
        setChoice(detail.choice);
        setTrial(null);
        setEffectiveTone(getEffectiveTone(detail.choice, media.matches));
      }
    };

    const onCancel = () => {
      setTrial((current) => {
        if (current) {
          const domChoice = document.documentElement.dataset.choice || "system";
          const saved: ThemeChoice = isValidChoice(domChoice) ? domChoice : "system";
          paintDocument(saved, null);
          setEffectiveTone(getEffectiveTone(saved, media.matches));
        }
        return null;
      });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };

    if (media.addEventListener) media.addEventListener("change", onMediaChange);
    else media.addListener(onMediaChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener("aibyfaraz:appearance", onCustomSync);
    window.addEventListener("blur", onCancel);
    window.addEventListener("pageshow", onCancel);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      if (media.removeEventListener) media.removeEventListener("change", onMediaChange);
      else media.removeListener(onMediaChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("aibyfaraz:appearance", onCustomSync);
      window.removeEventListener("blur", onCancel);
      window.removeEventListener("pageshow", onCancel);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [syncFromDom]);

  const previewTone = useCallback(
    (value: ThemeChoice, pointerType: string) => {
      if (
        pointerType !== "mouse" ||
        !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      ) {
        return;
      }
      setTrial(value);
      paintDocument(choice, value);
      const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      setEffectiveTone(getEffectiveTone(value, mediaDark));
    },
    [choice]
  );

  const cancelPreview = useCallback(() => {
    if (!trial) return;
    setTrial(null);
    paintDocument(choice, null);
    const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setEffectiveTone(getEffectiveTone(choice, mediaDark));
  }, [choice, trial]);

  const saveChoice = useCallback((value: ThemeChoice) => {
    setChoice(value);
    setTrial(null);
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Blocked storage — continue in memory
    }
    paintDocument(value, null);
    const mediaDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setEffectiveTone(getEffectiveTone(value, mediaDark));
    window.dispatchEvent(new CustomEvent("aibyfaraz:appearance", { detail: { choice: value } }));
  }, []);

  const toggleDayNight = useCallback(() => {
    const next: ThemeChoice = effectiveTone === "dark" ? "light" : "dark";
    saveChoice(next);
  }, [effectiveTone, saveChoice]);

  return {
    choice,
    effectiveTone,
    previewTone,
    cancelPreview,
    saveChoice,
    toggleDayNight,
  };
}

function SunIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <line x1="8" x2="16" y1="21" y2="21" />
      <line x1="12" x2="12" y1="17" y2="21" />
    </svg>
  );
}

export function AppearanceSwitch({ onSelect }: { onSelect?: () => void }) {
  const { choice, previewTone, cancelPreview, saveChoice } = useAppearance();

  const items: { value: ThemeChoice; label: string; icon: React.ReactNode }[] = [
    { value: "light", label: "Day mode", icon: <SunIcon /> },
    { value: "dark", label: "Night mode", icon: <MoonIcon /> },
    { value: "system", label: "Use device setting", icon: <MonitorIcon /> },
  ];

  return (
    <div className="tone-switch" role="group" aria-label="Appearance">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          data-tone={item.value}
          title={item.label}
          aria-label={item.label}
          aria-pressed={choice === item.value}
          onPointerEnter={(e) => previewTone(item.value, e.pointerType)}
          onPointerLeave={cancelPreview}
          onPointerCancel={cancelPreview}
          onClick={() => {
            saveChoice(item.value);
            onSelect?.();
          }}
        >
          {item.icon}
        </button>
      ))}
    </div>
  );
}

export function MobileAppearanceShortcut() {
  const { effectiveTone, toggleDayNight } = useAppearance();
  const isDark = effectiveTone === "dark";

  return (
    <button
      type="button"
      onClick={toggleDayNight}
      aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
      title={isDark ? "Switch to day mode" : "Switch to night mode"}
      className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-band border border-line text-cobalt cursor-pointer shrink-0"
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
