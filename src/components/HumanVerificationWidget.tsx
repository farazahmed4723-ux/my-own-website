"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          action?: string;
          theme?: "light" | "dark" | "auto";
          size?: "normal" | "compact" | "flexible";
          retry?: "auto" | "never";
          "refresh-expired"?: "auto" | "manual" | "never";
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

export interface HumanVerificationValue {
  mode: "loading" | "turnstile" | "signed_challenge" | "error";
  ready: boolean;
  turnstileToken: string;
  challengeToken: string;
  challengeAnswer: string;
}

interface HumanVerificationWidgetProps {
  resetSignal: number;
  errorMessage?: string;
  onChange: (value: HumanVerificationValue) => void;
  onClearError?: () => void;
}

const TURNSTILE_SCRIPT_ID = "cf-turnstile-api-script";

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (window.turnstile) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Turnstile script failed")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.id = TURNSTILE_SCRIPT_ID;
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Turnstile script failed"));
    document.head.appendChild(script);
  });
}

/**
 * Accessible Step 2 Human Verification Widget.
 * - Renders Cloudflare Turnstile when configured on the server.
 * - Otherwise renders a crisp server-signed, single-use human verification challenge
 *   that works reliably on iPhone Safari, Android Chrome, and Desktop.
 * - Matches existing website Day & Night blue tokens with zero visual clutter.
 */
export default function HumanVerificationWidget({
  resetSignal,
  errorMessage,
  onChange,
  onClearError,
}: HumanVerificationWidgetProps) {
  const [mode, setMode] = useState<"loading" | "turnstile" | "signed_challenge" | "error">(
    "loading"
  );
  const [siteKey, setSiteKey] = useState<string>("");
  const [turnstileToken, setTurnstileToken] = useState<string>("");
  const [turnstileStatus, setTurnstileStatus] = useState<string>("");
  const [challengeToken, setChallengeToken] = useState<string>("");
  const [prompt, setPrompt] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [loadError, setLoadError] = useState<string>("");

  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const fetchChallenge = useCallback(async () => {
    setMode("loading");
    setLoadError("");
    setTurnstileToken("");
    setTurnstileStatus("");
    setAnswer("");

    try {
      const res = await fetch("/api/leads/challenge", {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = (await res.json()) as {
        success?: boolean;
        mode?: "turnstile" | "signed_challenge";
        siteKey?: string;
        challengeToken?: string;
        prompt?: string;
        error?: string;
      };

      if (!res.ok || !data.success || !data.mode) {
        setMode("error");
        setLoadError(data.error || "Could not load human verification. Please refresh.");
        onChangeRef.current({
          mode: "error",
          ready: false,
          turnstileToken: "",
          challengeToken: "",
          challengeAnswer: "",
        });
        return;
      }

      if (data.mode === "turnstile" && data.siteKey) {
        setSiteKey(data.siteKey);
        setMode("turnstile");
        onChangeRef.current({
          mode: "turnstile",
          ready: false,
          turnstileToken: "",
          challengeToken: "",
          challengeAnswer: "",
        });
      } else {
        setChallengeToken(data.challengeToken || "");
        setPrompt(data.prompt || "");
        setMode("signed_challenge");
        onChangeRef.current({
          mode: "signed_challenge",
          ready: false,
          turnstileToken: "",
          challengeToken: data.challengeToken || "",
          challengeAnswer: "",
        });
      }
    } catch {
      setMode("error");
      setLoadError("Could not connect to verification service. Tap retry below.");
      onChangeRef.current({
        mode: "error",
        ready: false,
        turnstileToken: "",
        challengeToken: "",
        challengeAnswer: "",
      });
    }
  }, []);

  // Load fresh challenge on mount and whenever parent triggers a reset
  useEffect(() => {
    void fetchChallenge();
  }, [fetchChallenge, resetSignal]);

  // Render explicit Cloudflare Turnstile widget when in turnstile mode
  useEffect(() => {
    if (mode !== "turnstile" || !siteKey) return;
    let cancelled = false;

    const mountWidget = async () => {
      try {
        await loadTurnstileScript();
        if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;

        if (turnstileWidgetIdRef.current) {
          try {
            window.turnstile.remove(turnstileWidgetIdRef.current);
          } catch {
            // ignore
          }
          turnstileWidgetIdRef.current = null;
        }

        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        const widgetId = window.turnstile.render(turnstileContainerRef.current, {
          sitekey: siteKey,
          action: "lead_request",
          theme: isDark ? "dark" : "light",
          size: "flexible",
          retry: "auto",
          "refresh-expired": "auto",
          callback: (token: string) => {
            if (cancelled) return;
            setTurnstileToken(token);
            setTurnstileStatus("Verified");
            onClearError?.();
            onChangeRef.current({
              mode: "turnstile",
              ready: Boolean(token),
              turnstileToken: token,
              challengeToken: "",
              challengeAnswer: "",
            });
          },
          "expired-callback": () => {
            if (cancelled) return;
            setTurnstileToken("");
            setTurnstileStatus("Verification expired — please check again.");
            onChangeRef.current({
              mode: "turnstile",
              ready: false,
              turnstileToken: "",
              challengeToken: "",
              challengeAnswer: "",
            });
          },
          "error-callback": () => {
            if (cancelled) return;
            setTurnstileToken("");
            setTurnstileStatus(
              "Verification widget could not load. Please disable content blockers or tap Retry."
            );
            onChangeRef.current({
              mode: "turnstile",
              ready: false,
              turnstileToken: "",
              challengeToken: "",
              challengeAnswer: "",
            });
          },
        });
        turnstileWidgetIdRef.current = widgetId;
      } catch {
        if (!cancelled) {
          setTurnstileStatus(
            "Verification widget was blocked by browser settings. Please retry or email aiguidebyfaraz@gmail.com."
          );
        }
      }
    };

    void mountWidget();

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // ignore
        }
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [mode, siteKey, onClearError]);

  const handleAnswerChange = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, 3);
    setAnswer(clean);
    if (clean.length > 0) onClearError?.();
    onChangeRef.current({
      mode: "signed_challenge",
      ready: /^\d{1,3}$/.test(clean) && Boolean(challengeToken),
      turnstileToken: "",
      challengeToken,
      challengeAnswer: clean,
    });
  };

  const hasError = Boolean(errorMessage || loadError);

  return (
    <div
      id="human-verification"
      tabIndex={-1}
      className={`rounded-[11px] border p-3.5 sm:p-4 space-y-2.5 transition-colors ${
        hasError ? "border-[var(--afb-error)] bg-band/70" : "border-line bg-band/50"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-[18px] h-[18px] text-cobalt shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold text-ink">Human verification</span>
        </div>
        {(mode === "signed_challenge" || mode === "error" || turnstileStatus) && (
          <button
            type="button"
            onClick={() => {
              onClearError?.();
              void fetchChallenge();
            }}
            className="inline-flex items-center gap-1 min-h-[34px] px-2 text-xs font-semibold text-cobalt hover:underline underline-offset-2 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{mode === "signed_challenge" ? "New question" : "Retry"}</span>
          </button>
        )}
      </div>

      {errorMessage && (
        <p
          id="err-human-verification"
          role="alert"
          className="text-sm font-semibold text-[var(--afb-error)]"
        >
          {errorMessage}
        </p>
      )}

      {mode === "loading" && (
        <p className="text-xs text-muted py-1">Loading human verification check…</p>
      )}

      {mode === "error" && (
        <p role="alert" className="text-xs font-semibold text-[var(--afb-error)]">
          {loadError}
        </p>
      )}

      {mode === "turnstile" && (
        <div className="space-y-1.5">
          <div ref={turnstileContainerRef} className="min-h-[65px] w-full overflow-hidden" />
          {turnstileToken ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Human verification complete</span>
            </p>
          ) : turnstileStatus ? (
            <p className="text-xs text-muted">{turnstileStatus}</p>
          ) : null}
        </div>
      )}

      {mode === "signed_challenge" && (
        <div className="space-y-2">
          <label
            htmlFor="human-verification-answer"
            className="block text-sm font-semibold text-ink"
          >
            Quick spam check: <span className="text-cobalt">{prompt}</span>
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="human-verification-answer"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={3}
              value={answer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? "err-human-verification" : undefined}
              placeholder="Enter answer"
              className="w-full max-w-[180px] min-h-[46px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-base font-semibold"
            />
            {answer.length > 0 && (
              <span className="text-xs font-semibold text-muted">
                Ready to verify
              </span>
            )}
          </div>
          <p className="text-xs text-muted">
            Required once to block automated spam bots on email and SMS requests.
          </p>
        </div>
      )}
    </div>
  );
}
