"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { useTrade } from "@/context/TradeContext";
import { IS_PREVIEW_ENV } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";
import HumanVerificationWidget, {
  type HumanVerificationValue,
} from "@/components/HumanVerificationWidget";
import BookingConditionalFields from "@/components/BookingConditionalFields";
import BookingSuccessScreen from "@/components/BookingSuccessScreen";
import {
  classifyEnquiryPurpose,
  createEmptyQuotationDetails,
  hasVideoService,
  hasWebsiteService,
  validateOptionalUrl,
  type EnquiryClassification,
  type QuotationDetails,
} from "@/lib/quotation";

const SERVICE_OPTIONS = [
  { id: "service0", value: "AI Front Desk", desc: "Missed-call text-back & 24/7 chat" },
  { id: "service1", value: "Website Development", desc: "Business site, WordPress, Shopify or limo" },
  { id: "service2", value: "AI Agents", desc: "Email replies & inbox tasks" },
  { id: "service3", value: "AI Chatbots", desc: "Website enquiries" },
  { id: "service4", value: "AI Automation", desc: "Follow-ups, workflows & integrations" },
  { id: "service5", value: "Video Editing", desc: "Reels, TikToks & Shorts" },
  { id: "undecided", value: "Not sure yet", desc: "SEO, custom tools or other services" },
] as const;

const BUSINESS_TYPES = [
  "Plumbing",
  "HVAC",
  "Roofing",
  "Electrical",
  "Limo & Chauffeur",
  "Trucking & Logistics",
  "Dental & Clinics",
  "Landscaping",
  "Restaurants",
  "Creator / personal brand",
  "Another trade",
  "Other",
] as const;

const PURPOSE_OPTIONS = [
  { value: "hire", label: "I’m ready to hire for a project" },
  { value: "quote", label: "I need a quote for a project" },
  { value: "explore", label: "I’m exploring services or examples" },
  { value: "other", label: "Jobs, training or general questions" },
] as const;

const TIMEFRAME_OPTIONS = [
  "This month",
  "In 1–3 months",
  "Later or still deciding",
] as const;

function mapSlugToService(raw?: string): string | null {
  if (!raw) return null;
  const v = raw.toLowerCase().trim();
  if (v.includes("agent") || v.includes("email")) return "AI Agents";
  if (v.includes("video") || v.includes("reel") || v.includes("edit")) return "Video Editing";
  if (v.includes("chatbot") || v.includes("chat")) return "AI Chatbots";
  if (v.includes("front desk") || v.includes("front-desk") || v.includes("missed"))
    return "AI Front Desk";
  if (v.includes("automation")) return "AI Automation";
  if (
    v.includes("website") ||
    v.includes("wordpress") ||
    v.includes("ecommerce") ||
    v.includes("limo") ||
    v.includes("seo") ||
    v.includes("custom") ||
    v.includes("digital")
  ) {
    return "Website Development";
  }
  return null;
}

function mapTradeToOption(raw?: string): string {
  if (!raw) return "";
  const v = raw.toLowerCase().trim();
  if (v.includes("creator")) return "Creator / personal brand";
  if (v.includes("plumb")) return "Plumbing";
  if (v.includes("hvac")) return "HVAC";
  if (v.includes("roof")) return "Roofing";
  if (v.includes("electr")) return "Electrical";
  if (v.includes("limo") || v.includes("chauffeur")) return "Limo & Chauffeur";
  if (v.includes("truck") || v.includes("freight") || v.includes("logistic"))
    return "Trucking & Logistics";
  if (v.includes("dental") || v.includes("clinic")) return "Dental & Clinics";
  if (v.includes("landscap")) return "Landscaping";
  if (v.includes("restaurant")) return "Restaurants";
  if (v.includes("another")) return "Another trade";
  if (v.includes("other")) return "Other";
  return "";
}

function generateDraftIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `draft-${crypto.randomUUID()}`;
  }
  return `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

interface FieldError {
  fieldId: string;
  message: string;
}

interface BookingFormProps {
  defaultTrade?: string;
  defaultNeed?: string;
  defaultService?: string;
  defaultWhatsApp?: boolean;
  defaultSampleRef?: string;
  sourcePage?: string;
}

/**
 * Qualified Contact & Smart Conditional Quotation Gate — Two-step review flow.
 * Preserves all existing verification, Supabase-first persistence, Web3Forms Free Plan
 * Gmail notifications, manual owner review queue, and privacy guarantees.
 */
export default function BookingForm({
  defaultTrade = "",
  defaultNeed = "",
  defaultService = "",
  defaultWhatsApp = false,
  defaultSampleRef = "",
  sourcePage = "/",
}: BookingFormProps) {
  const { selectedTrade, setIsFormFocused, setIsBookingInView, bookingRequest } = useTrade();

  const [step, setStep] = useState<1 | 2>(1);
  const [whatsappMode, setWhatsappMode] = useState<boolean>(defaultWhatsApp);
  const [services, setServices] = useState<string[]>(() => {
    const initial = mapSlugToService(defaultService || defaultNeed);
    return initial ? [initial] : [];
  });
  const [trade, setTrade] = useState<string>(() => mapTradeToOption(defaultTrade));
  const [purpose, setPurpose] = useState<string>("");
  const [timeframe, setTimeframe] = useState<string>("");
  const [sampleRef, setSampleRef] = useState<string>(defaultSampleRef);
  const [quotationDetails, setQuotationDetails] = useState<QuotationDetails>(() =>
    createEmptyQuotationDetails()
  );

  // Step 2 fields (name + optional business/notes + chosen contact)
  const [name, setName] = useState<string>("");
  const [businessName, setBusinessName] = useState<string>("");
  const [projectRequirements, setProjectRequirements] = useState<string>("");
  const [method, setMethod] = useState<"email" | "tel">("email");
  const [contactValue, setContactValue] = useState<string>("");
  const [marketingConsent, setMarketingConsent] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>("");
  const [humanVerification, setHumanVerification] = useState<HumanVerificationValue>({
    mode: "loading",
    ready: false,
    turnstileToken: "",
    challengeToken: "",
    challengeAnswer: "",
  });
  const [verificationResetTick, setVerificationResetTick] = useState<number>(0);

  // Real server-backed verification & pending-review state machine (NO client self-approval)
  const [stage, setStage] = useState<"inputs" | "otp" | "pending">("inputs");
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [referenceCode, setReferenceCode] = useState<string>("");
  const [submittedClassification, setSubmittedClassification] =
    useState<EnquiryClassification>("Quote requested");
  const [otpInput, setOtpInput] = useState<string>("");
  const [sandboxOtpHint, setSandboxOtpHint] = useState<string>("");
  const [serverMessage, setServerMessage] = useState<string>("");
  const [showLearnMore, setShowLearnMore] = useState<boolean>(false);
  const [errors, setErrors] = useState<FieldError[]>([]);

  const leadTrackedRef = useRef<boolean>(false);
  const formStartTrackedRef = useRef<boolean>(false);
  const draftIdempotencyKeyRef = useRef<string>(generateDraftIdempotencyKey());

  const trackFormStartOnce = () => {
    if (formStartTrackedRef.current) return;
    formStartTrackedRef.current = true;
    trackEvent("booking_form_start", { source: sourcePage });
  };

  const formCardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  // Observe whether the booking form is in view so mobile sticky bar hides cleanly
  useEffect(() => {
    const node = formCardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsBookingInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.1 }
    );
    io.observe(node);
    return () => {
      io.disconnect();
      setIsBookingInView(false);
    };
  }, [setIsBookingInView]);

  // Sync URL query parameters (?service=...&trade=...) when arriving from a service or industry page
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const qService = params.get("service") || params.get("need");
    const qTrade = params.get("trade");
    const qChannel = params.get("channel");
    const qSample = params.get("sample");

    if (qService) {
      const mapped = mapSlugToService(qService);
      if (mapped) {
        setServices((prev) => (prev.length === 0 ? [mapped] : prev));
      }
    }
    if (qTrade) {
      const mappedTrade = mapTradeToOption(qTrade);
      if (mappedTrade) {
        setTrade((prev) => prev || mappedTrade);
      }
    }
    if (qChannel === "whatsapp") {
      setWhatsappMode(true);
    }
    if (qSample) {
      setSampleRef((prev) => prev || qSample);
    }
  }, []);

  // Carry deliberate trade choice from the trade selector when visitor hasn't manually changed it
  useEffect(() => {
    if (selectedTrade) {
      const mapped = mapTradeToOption(selectedTrade);
      if (mapped) setTrade(mapped);
    }
  }, [selectedTrade]);

  // Respond to explicit CTA clicks (hero, email agent, video edit, contact launcher, WhatsApp)
  useEffect(() => {
    if (!bookingRequest) return;
    setWhatsappMode(Boolean(bookingRequest.whatsapp));
    if (bookingRequest.services && bookingRequest.services.length > 0) {
      const mapped = bookingRequest.services
        .map((s) => mapSlugToService(s) || s)
        .filter((s) => SERVICE_OPTIONS.some((o) => o.value === s));
      if (mapped.length > 0) {
        setServices((prev) => {
          const next = new Set(prev.filter((x) => x !== "Not sure yet"));
          mapped.forEach((m) => next.add(m));
          return Array.from(next);
        });
      }
    }
    if (bookingRequest.trade) {
      const mappedTrade = mapTradeToOption(bookingRequest.trade);
      if (mappedTrade) setTrade(mappedTrade);
    }
    if (bookingRequest.sampleRef) {
      setSampleRef(bookingRequest.sampleRef);
    }
    setStep(1);
    setStage("inputs");
    setErrors([]);
    setShowLearnMore(false);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  }, [bookingRequest]);

  const toggleService = (val: string) => {
    trackFormStartOnce();
    setErrors([]);
    setServices((prev) => {
      if (val === "Not sure yet") {
        return prev.includes("Not sure yet") ? [] : ["Not sure yet"];
      }
      const withoutUndecided = prev.filter((s) => s !== "Not sure yet");
      return withoutUndecided.includes(val)
        ? withoutUndecided.filter((s) => s !== val)
        : [...withoutUndecided, val];
    });
  };

  const isHiringOrQuote = purpose === "hire" || purpose === "quote";
  const isInfoOnly = purpose === "explore" || purpose === "other";

  const getErrorFor = (fieldId: string) =>
    errors.find((e) => e.fieldId === fieldId)?.message;

  const clearErrorFor = (fieldId: string) =>
    setErrors((prev) => prev.filter((x) => x.fieldId !== fieldId));

  const validateStep1 = (allowInfoProceed = false): FieldError[] => {
    const nextErrors: FieldError[] = [];
    if (services.length === 0) {
      nextErrors.push({
        fieldId: "service0",
        message: "Choose what you need help with, or select “Not sure yet”.",
      });
    }
    if (!trade) {
      nextErrors.push({
        fieldId: "calltrade",
        message: "Choose your business type, or select “Other”.",
      });
    }
    if (!purpose) {
      nextErrors.push({
        fieldId: "purpose",
        message: "Choose what brings you here.",
      });
    }
    if ((isHiringOrQuote || (!allowInfoProceed && !isInfoOnly)) && !timeframe) {
      if (isHiringOrQuote) {
        nextErrors.push({
          fieldId: "scope",
          message: "Choose when you would like to start.",
        });
      }
    }

    // Validate optional URL fields cleanly before advancing
    if (hasWebsiteService(services)) {
      const existingCheck = validateOptionalUrl(
        quotationDetails.website?.existingWebsiteUrl,
        "existing website URL"
      );
      if (!existingCheck.ok) {
        nextErrors.push({
          fieldId: "q-web-existing-url",
          message: existingCheck.error,
        });
      }
      const refCheck = validateOptionalUrl(
        quotationDetails.website?.referenceWebsiteUrl,
        "reference website URL"
      );
      if (!refCheck.ok) {
        nextErrors.push({
          fieldId: "q-web-ref-url",
          message: refCheck.error,
        });
      }
    }

    if (hasVideoService(services)) {
      const vidRefCheck = validateOptionalUrl(
        quotationDetails.video?.referenceVideoUrl,
        "reference video URL"
      );
      if (!vidRefCheck.ok) {
        nextErrors.push({
          fieldId: "q-vid-ref-url",
          message: vidRefCheck.error,
        });
      }
    }

    return nextErrors;
  };

  const handleContinueStep1 = (allowInfoProceed = false) => {
    if (isInfoOnly && !allowInfoProceed) {
      setErrors([]);
      setShowLearnMore(true);
      return;
    }

    const nextErrors = validateStep1(allowInfoProceed);
    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    setErrors([]);
    setShowLearnMore(false);
    setStage("inputs");
    setStep(2);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  };

  const handleBackToStep1 = () => {
    setStep(1);
    setStage("inputs");
    setOtpInput("");
    setSandboxOtpHint("");
    setServerMessage("");
    setErrors([]);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  };

  const handleStartAnotherEnquiry = () => {
    draftIdempotencyKeyRef.current = generateDraftIdempotencyKey();
    leadTrackedRef.current = false;
    setStep(1);
    setStage("inputs");
    setServices([]);
    setTrade(selectedTrade ? mapTradeToOption(selectedTrade) : "");
    setPurpose("");
    setTimeframe("");
    setSampleRef("");
    setQuotationDetails(createEmptyQuotationDetails());
    setName("");
    setBusinessName("");
    setProjectRequirements("");
    setContactValue("");
    setMarketingConsent(false);
    setOtpInput("");
    setReferenceCode("");
    setSandboxOtpHint("");
    setServerMessage("");
    setShowLearnMore(false);
    setErrors([]);
    setVerificationResetTick((n) => n + 1);
    requestAnimationFrame(() => {
      headingRef.current?.focus({ preventScroll: true });
    });
  };

  const dispatchBrowserWeb3Forms = async (
    payload: Record<string, string | boolean>
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      // Use Web3Forms' official FormData submission (CORS simple request — no OPTIONS preflight).
      const formData = new FormData();
      Object.entries(payload).forEach(([key, val]) => {
        if (key === "botcheck") {
          if (val === true) formData.append("botcheck", "true");
          return;
        }
        if (val !== undefined && val !== null) {
          formData.append(key, String(val));
        }
      });

      const w3fRes = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData,
      });
      const w3fJson = (await w3fRes.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      if (!w3fRes.ok || w3fJson.success !== true) {
        return {
          ok: false,
          error:
            "Your enquiry was saved safely in our system, but email confirmation could not be completed right now. Your details are still filled in — please click submit again or email aiguidebyfaraz@gmail.com.",
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        error:
          "Could not confirm email delivery over your connection. Your details are still filled in — please try again shortly.",
      };
    }
  };

  const handleRequestVerification = async () => {
    const nextErrors: FieldError[] = [];
    if (name.trim().length < 2) {
      nextErrors.push({
        fieldId: "callname",
        message: "Enter your name (at least 2 characters).",
      });
    }
    const cleanContact = contactValue.trim();
    if (method === "email") {
      if (!cleanContact || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanContact)) {
        nextErrors.push({
          fieldId: "callreply",
          message: "Enter an email address like name@example.com.",
        });
      }
    } else {
      const digits = cleanContact.replace(/\D/g, "");
      if (!cleanContact || digits.length < 10 || digits.length > 15) {
        nextErrors.push({
          fieldId: "callreply",
          message: "Enter a phone number with area code, like 416-555-0125.",
        });
      }
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    if (!humanVerification.ready) {
      setErrors([
        {
          fieldId: "human-verification",
          message:
            humanVerification.mode === "turnstile"
              ? "Please complete the human verification check below before continuing."
              : "Please solve the quick human verification check below before continuing.",
        },
      ]);
      requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    setErrors([]);
    setSubmitting(true);
    setServerMessage("");

    const effectiveTimeframe = timeframe || "Later or still deciding";
    const classification = classifyEnquiryPurpose(purpose);
    const enrichedQuotationDetails: QuotationDetails = {
      ...quotationDetails,
      enquiryClassification: classification,
    };

    try {
      const res = await fetch("/api/leads/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey: draftIdempotencyKeyRef.current,
          services,
          trade,
          purpose,
          timeframe: effectiveTimeframe,
          sampleRef,
          whatsappMode,
          quotationDetails: enrichedQuotationDetails,
          name: name.trim(),
          businessName: businessName.trim() || undefined,
          projectRequirements: projectRequirements.trim() || undefined,
          contactType: method === "tel" ? "phone" : "email",
          contactValue: cleanContact,
          marketingConsent,
          sourcePage: typeof window !== "undefined" ? window.location.pathname : sourcePage,
          honeypot,
          turnstileToken: humanVerification.turnstileToken,
          challengeToken: humanVerification.challengeToken,
          challengeAnswer: humanVerification.challengeAnswer,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        fieldId?: string;
        error?: string;
        referenceCode?: string;
        enquiryClassification?: EnquiryClassification;
        state?: string;
        sandboxOtpPreview?: string;
        message?: string;
        requiresBrowserWeb3Forms?: boolean;
        web3formsPayload?: Record<string, string | boolean>;
      };

      if (!res.ok || !data.success || !data.referenceCode) {
        const targetField =
          data.fieldId &&
          [
            "callname",
            "callreply",
            "human-verification",
            "verifyRequestAction",
            "q-web-existing-url",
            "q-web-ref-url",
            "q-vid-ref-url",
          ].includes(data.fieldId)
            ? data.fieldId
            : "verifyRequestAction";
        setErrors([
          {
            fieldId: targetField,
            message:
              data.error ||
              "Could not submit your enquiry right now. Your details are still filled in — please try again shortly.",
          },
        ]);
        // Refresh single-use human verification challenge after failed attempt
        setVerificationResetTick((n) => n + 1);
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }

      // Complete official browser-side Web3Forms confirmation when server IP was Cloudflare-gated.
      // STRICT HONESTY: only show confirmation after Web3Forms confirms { success: true }.
      if (data.requiresBrowserWeb3Forms && data.web3formsPayload) {
        const w3fResult = await dispatchBrowserWeb3Forms(data.web3formsPayload);
        if (!w3fResult.ok) {
          setErrors([
            {
              fieldId: "verifyRequestAction",
              message:
                w3fResult.error ||
                "Could not confirm email delivery right now. Please try again shortly.",
            },
          ]);
          setVerificationResetTick((n) => n + 1);
          requestAnimationFrame(() => errorSummaryRef.current?.focus());
          return;
        }
      }

      setReferenceCode(data.referenceCode);
      setSubmittedClassification(data.enquiryClassification || classification);
      setSandboxOtpHint(data.sandboxOtpPreview || "");
      setServerMessage(data.message || "");
      if (data.state === "verified_pending_review" && !leadTrackedRef.current) {
        leadTrackedRef.current = true;
        trackEvent("generate_lead", {
          trade: trade || "other",
          service: services[0] || "not_specified",
          channel: whatsappMode ? "whatsapp_request" : "booking_request",
        });
      }
      setStage(data.state === "verified_pending_review" ? "pending" : "otp");
      requestAnimationFrame(() => {
        headingRef.current?.focus({ preventScroll: true });
      });
    } catch {
      setErrors([
        {
          fieldId: "verifyRequestAction",
          message:
            "Could not reach the server. Your details are preserved — please try again shortly.",
        },
      ]);
      setVerificationResetTick((n) => n + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCode = async () => {
    const cleanCode = otpInput.trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      setErrors([
        {
          fieldId: "otpcode",
          message: "Enter the 6-digit verification code.",
        },
      ]);
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setErrors([]);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceCode,
          code: cleanCode,
        }),
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
        requiresBrowserWeb3Forms?: boolean;
        web3formsPayload?: Record<string, string | boolean>;
      };

      if (!res.ok || !data.success) {
        setErrors([
          {
            fieldId: "otpcode",
            message: data.error || "Verification code was not accepted. Please try again.",
          },
        ]);
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }

      if (data.requiresBrowserWeb3Forms && data.web3formsPayload) {
        const w3fResult = await dispatchBrowserWeb3Forms(data.web3formsPayload);
        if (!w3fResult.ok) {
          setErrors([
            {
              fieldId: "otpcode",
              message:
                w3fResult.error ||
                "Could not confirm email delivery right now. Please try again.",
            },
          ]);
          requestAnimationFrame(() => errorSummaryRef.current?.focus());
          return;
        }
      }

      setServerMessage(data.message || "");
      setStage("pending");
      if (!leadTrackedRef.current) {
        leadTrackedRef.current = true;
        trackEvent("generate_lead", {
          trade: trade || "other",
          service: services[0] || "not_specified",
          channel: whatsappMode ? "whatsapp_request" : "booking_request",
        });
      }
      requestAnimationFrame(() => {
        headingRef.current?.focus({ preventScroll: true });
      });
    } catch {
      setErrors([
        {
          fieldId: "otpcode",
          message: "Could not reach the server to verify your code. Please retry.",
        },
      ]);
    } finally {
      setSubmitting(false);
    }
  };

  const fillSampleData = () => {
    setName("Demo visitor");
    setContactValue(method === "email" ? "demo@example.com" : "+1 416-555-0125");
    setErrors([]);
  };

  const purposeLabel =
    PURPOSE_OPTIONS.find((p) => p.value === purpose)?.label || "";

  const headingText =
    stage === "pending"
      ? "Enquiry received"
      : step === 1
      ? whatsappMode
        ? "Chat on WhatsApp"
        : "Book a free call"
      : whatsappMode
      ? "WhatsApp enquiry"
      : "Contact details";

  const stepProgressLabel =
    stage === "pending" ? "Confirmed" : `Step ${step} of 2`;

  return (
    <div
      ref={formCardRef}
      id="callform"
      data-surface="light"
      data-clarity-mask="true"
      className="surface-card p-5 sm:p-7 text-ink"
      onFocusCapture={(e) => {
        const tag = (e.target as HTMLElement).tagName;
        const type = (e.target as HTMLInputElement).type;
        if (tag === "INPUT" && type !== "checkbox" && type !== "radio") {
          setIsFormFocused(true);
        }
      }}
      onBlurCapture={() => {
        setIsFormFocused(false);
      }}
    >
      {/* Hidden honeypot excluded from keyboard & screen readers */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="company_website_hp">Leave blank</label>
        <input
          id="company_website_hp"
          name="company_website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {/* Form header + Progress Bar */}
      <div className="pb-3.5 mb-4 border-b border-line space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            ref={headingRef}
            tabIndex={-1}
            id="callheading"
            className="font-heading text-2xl font-bold text-ink tracking-[-0.03em] focus:outline-none"
          >
            {headingText}
          </h3>
          <span className="text-sm font-semibold text-muted" id="callprogress">
            {stepProgressLabel}
          </span>
        </div>
        <div
          className="h-1.5 w-full rounded-full bg-band overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-cobalt transition-all duration-300"
            style={{
              width: stage === "pending" ? "100%" : step === 1 ? "50%" : "88%",
            }}
          />
        </div>
      </div>

      {/* Accessible Error Summary (GOV.UK pattern) */}
      {errors.length > 0 && (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          className="mb-4 p-4 rounded-[10px] border-2 border-[var(--afb-error)] bg-band"
        >
          <p className="font-bold text-sm text-[var(--afb-error)] mb-2">
            Please check the following before continuing:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {errors.map((err) => (
              <li key={err.fieldId}>
                <a
                  href={`#${err.fieldId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(err.fieldId)?.focus();
                  }}
                  className="underline font-semibold text-[var(--afb-error)]"
                >
                  {err.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {step === 1 ? (
        <div className="space-y-4">
          <fieldset
            aria-invalid={Boolean(getErrorFor("service0"))}
            aria-describedby={getErrorFor("service0") ? "err-service0" : undefined}
          >
            <legend className="text-base font-bold text-ink">
              Which services do you need?
            </legend>
            <p className="text-sm text-muted mt-0.5">
              Choose one or more. Tailored project questions appear below based on your selection.
            </p>
            {getErrorFor("service0") && (
              <p
                id="err-service0"
                className="text-sm font-semibold text-[var(--afb-error)] mt-1.5"
              >
                {getErrorFor("service0")}
              </p>
            )}

            <div className="grid grid-cols-1 min-[356px]:grid-cols-2 gap-2.5 mt-3">
              {SERVICE_OPTIONS.map((opt) => {
                const checked = services.includes(opt.value);
                const isLast = opt.id === "undecided";
                return (
                  <label
                    key={opt.id}
                    className={`relative flex cursor-pointer min-w-0 ${
                      isLast ? "min-[356px]:col-span-2" : ""
                    }`}
                  >
                    <input
                      id={opt.id}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleService(opt.value)}
                      className="absolute top-3 right-3 w-[18px] h-[18px] accent-[#1B54D4] cursor-pointer z-10"
                    />
                    <span
                      className={`flex-1 min-w-0 min-h-[46px] px-3 py-2.5 rounded-[11px] border transition-colors ${
                        checked
                          ? "bg-band border-cobalt text-cobalt shadow-[inset_0_0_0_1px_var(--afb-blue)]"
                          : "border-control-border text-ink hover:border-cobalt"
                      }`}
                    >
                      <strong className="block text-[15px] leading-snug pr-6">
                        {opt.value}
                      </strong>
                      {opt.desc && (
                        <small className="block text-xs text-muted mt-0.5 leading-snug">
                          {opt.desc}
                        </small>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Smart Conditional Quotation Questions (only shown for selected services, zero duplication) */}
          <BookingConditionalFields
            services={services}
            value={quotationDetails}
            onChange={setQuotationDetails}
            getErrorFor={getErrorFor}
            clearErrorFor={clearErrorFor}
          />

          {sampleRef && (
            <div className="text-xs font-medium text-muted bg-band border border-line rounded-[9px] px-3 py-2 flex items-center justify-between gap-2">
              <span>Sample noted: {sampleRef}</span>
              <button
                type="button"
                onClick={() => setSampleRef("")}
                className="underline text-cobalt font-semibold cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          <div>
            <label htmlFor="calltrade" className="block text-base font-bold text-ink mb-1">
              What’s your business?
            </label>
            {getErrorFor("calltrade") && (
              <p
                id="err-calltrade"
                className="text-sm font-semibold text-[var(--afb-error)] mb-1"
              >
                {getErrorFor("calltrade")}
              </p>
            )}
            <select
              id="calltrade"
              value={trade}
              onChange={(e) => {
                setTrade(e.target.value);
                clearErrorFor("calltrade");
              }}
              aria-invalid={Boolean(getErrorFor("calltrade"))}
              aria-describedby={getErrorFor("calltrade") ? "err-calltrade" : undefined}
              className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
            >
              <option value="">Choose a business type</option>
              {BUSINESS_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="purpose" className="block text-base font-bold text-ink mb-1">
              What brings you here?
            </label>
            {getErrorFor("purpose") && (
              <p
                id="err-purpose"
                className="text-sm font-semibold text-[var(--afb-error)] mb-1"
              >
                {getErrorFor("purpose")}
              </p>
            )}
            <select
              id="purpose"
              value={purpose}
              onChange={(e) => {
                setPurpose(e.target.value);
                setShowLearnMore(false);
                setErrors((prev) =>
                  prev.filter((x) => x.fieldId !== "purpose" && x.fieldId !== "scope")
                );
              }}
              aria-invalid={Boolean(getErrorFor("purpose"))}
              aria-describedby={getErrorFor("purpose") ? "err-purpose" : undefined}
              className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
            >
              <option value="">Choose one</option>
              {PURPOSE_OPTIONS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {isHiringOrQuote && (
            <div className="afb-swap">
              <label htmlFor="scope" className="block text-base font-bold text-ink mb-1">
                When would you like to start?
              </label>
              {getErrorFor("scope") && (
                <p
                  id="err-scope"
                  className="text-sm font-semibold text-[var(--afb-error)] mb-1"
                >
                  {getErrorFor("scope")}
                </p>
              )}
              <select
                id="scope"
                value={timeframe}
                onChange={(e) => {
                  setTimeframe(e.target.value);
                  clearErrorFor("scope");
                }}
                aria-invalid={Boolean(getErrorFor("scope"))}
                aria-describedby={getErrorFor("scope") ? "err-scope" : undefined}
                className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
              >
                <option value="">Choose a timeframe</option>
                {TIMEFRAME_OPTIONS.map((tf) => (
                  <option key={tf} value={tf}>
                    {tf}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted mt-1.5">
                The discovery call is free. Project work is quoted separately in writing.
              </p>
            </div>
          )}

          {showLearnMore && isInfoOnly && (
            <div
              role="status"
              className="p-4 rounded-[10px] bg-band border border-line text-sm text-ink space-y-2.5 afb-swap"
            >
              <p className="font-semibold">
                Browse the examples and answers below, or send a quick general enquiry if you have a specific question.
              </p>
              <div className="flex flex-wrap gap-4 pt-0.5">
                <Link
                  href="/#inbox"
                  className="font-semibold text-cobalt underline underline-offset-4"
                >
                  AI examples
                </Link>
                <Link
                  href="/video-editing"
                  className="font-semibold text-cobalt underline underline-offset-4"
                >
                  Video samples
                </Link>
                <Link
                  href="/#faq"
                  className="font-semibold text-cobalt underline underline-offset-4"
                >
                  FAQs
                </Link>
              </div>
              <div className="pt-1 border-t border-line">
                <button
                  type="button"
                  id="proceedGeneralEnquiry"
                  onClick={() => handleContinueStep1(true)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-bold text-cobalt hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>Still want to message Faraz? Continue to contact details</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            id="nextstep"
            onClick={() => handleContinueStep1(false)}
            className="btn-primary w-full"
          >
            <span>
              {isInfoOnly ? "Show relevant information" : "Continue to contact details"}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      ) : stage === "pending" ? (
        <BookingSuccessScreen
          customerName={name}
          referenceCode={referenceCode}
          classification={submittedClassification}
          services={services}
          trade={trade}
          timeframe={timeframe || "Later or still deciding"}
          quotationDetails={quotationDetails}
          serverMessage={serverMessage}
          onStartAnother={handleStartAnotherEnquiry}
        />
      ) : (
        <div className="space-y-4 afb-swap">
          {/* Editable Summary — preserves all Step 1 answers on Back */}
          <div className="p-4 rounded-[10px] bg-band border border-line">
            <strong className="block text-base text-cobalt">
              {services.join(" + ")}
            </strong>
            <p className="text-sm text-muted mt-0.5">
              {[
                trade,
                quotationDetails.city,
                purposeLabel,
                timeframe || (isInfoOnly ? "General enquiry" : ""),
                quotationDetails.budgetCad,
                sampleRef ? `Sample: ${sampleRef}` : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <button
              type="button"
              id="backstep"
              onClick={handleBackToStep1}
              className="mt-1 inline-flex items-center min-h-[44px] text-sm font-semibold text-cobalt underline underline-offset-4 cursor-pointer"
            >
              Edit services or project details
            </button>
          </div>

          {stage === "inputs" && (
            <div className="space-y-4">
              {IS_PREVIEW_ENV && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted bg-band border border-line rounded-[8px] px-3 py-2">
                  <span>Sandbox preview mode — isolated storage, no real emails/SMS sent.</span>
                  <button
                    type="button"
                    onClick={fillSampleData}
                    className="text-cobalt font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Fill demo details
                  </button>
                </div>
              )}

              <div>
                <label htmlFor="callname" className="block text-base font-bold text-ink mb-1">
                  Your name
                </label>
                {getErrorFor("callname") && (
                  <p
                    id="err-callname"
                    className="text-sm font-semibold text-[var(--afb-error)] mb-1"
                  >
                    {getErrorFor("callname")}
                  </p>
                )}
                <input
                  id="callname"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearErrorFor("callname");
                  }}
                  aria-invalid={Boolean(getErrorFor("callname"))}
                  aria-describedby={getErrorFor("callname") ? "err-callname" : undefined}
                  placeholder="Your full name"
                  className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
                />
              </div>

              <div>
                <label htmlFor="callbusiness" className="block text-sm font-bold text-ink mb-1">
                  Business name <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="callbusiness"
                  type="text"
                  autoComplete="organization"
                  maxLength={100}
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g., Northside Plumbing Ltd."
                  className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
                />
              </div>

              <fieldset>
                <legend className="text-base font-bold text-ink mb-1">
                  How should I reach you?
                </legend>
                <div className="flex flex-wrap gap-5">
                  <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer text-sm font-semibold text-ink">
                    <input
                      type="radio"
                      name="contact_method"
                      value="email"
                      checked={method === "email"}
                      onChange={() => {
                        setMethod("email");
                        setContactValue("");
                        setErrors((prev) =>
                          prev.filter(
                            (x) =>
                              x.fieldId !== "callreply" && x.fieldId !== "verifyRequestAction"
                          )
                        );
                      }}
                      className="w-[18px] h-[18px] accent-[#1B54D4]"
                    />
                    <span>Email</span>
                  </label>
                  <label className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer text-sm font-semibold text-ink">
                    <input
                      type="radio"
                      name="contact_method"
                      value="tel"
                      checked={method === "tel"}
                      onChange={() => {
                        setMethod("tel");
                        setContactValue("");
                        setErrors((prev) =>
                          prev.filter(
                            (x) =>
                              x.fieldId !== "callreply" && x.fieldId !== "verifyRequestAction"
                          )
                        );
                      }}
                      className="w-[18px] h-[18px] accent-[#1B54D4]"
                    />
                    <span>Phone</span>
                  </label>
                </div>
              </fieldset>

              <div>
                <label htmlFor="callreply" className="block text-base font-bold text-ink mb-1">
                  {method === "email" ? "Email address" : "Phone number"}
                </label>
                {getErrorFor("callreply") && (
                  <p
                    id="err-callreply"
                    className="text-sm font-semibold text-[var(--afb-error)] mb-1"
                  >
                    {getErrorFor("callreply")}
                  </p>
                )}
                <input
                  id="callreply"
                  type={method}
                  inputMode={method === "email" ? "email" : "tel"}
                  autoComplete={method === "email" ? "email" : "tel"}
                  value={contactValue}
                  onChange={(e) => {
                    setContactValue(e.target.value);
                    clearErrorFor("callreply");
                  }}
                  aria-invalid={Boolean(getErrorFor("callreply"))}
                  aria-describedby={getErrorFor("callreply") ? "err-callreply" : undefined}
                  placeholder={method === "email" ? "name@example.com" : "416-555-0125"}
                  className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base"
                />
              </div>

              <div>
                <label htmlFor="callnotes" className="block text-sm font-bold text-ink mb-1">
                  Project goals or notes <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea
                  id="callnotes"
                  rows={2}
                  maxLength={800}
                  value={projectRequirements}
                  onChange={(e) => setProjectRequirements(e.target.value)}
                  placeholder="Anything else Faraz should know before preparing your quote or reply."
                  className="w-full px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                />
              </div>

              {/* Separate unchecked marketing consent + privacy link */}
              <div className="pt-1 space-y-2">
                <label className="flex items-start gap-2.5 cursor-pointer text-sm text-muted">
                  <input
                    type="checkbox"
                    checked={marketingConsent}
                    onChange={(e) => setMarketingConsent(e.target.checked)}
                    className="mt-1 w-4 h-4 shrink-0 accent-[#1B54D4]"
                  />
                  <span>
                    Optional: send occasional practical guides and website tips. You can unsubscribe anytime.
                  </span>
                </label>
                <p className="text-xs text-muted">
                  Faraz reviews requests before inviting you to book. No call is scheduled yet. Read our{" "}
                  <Link
                    href="/privacy"
                    className="text-cobalt underline underline-offset-2 font-semibold"
                  >
                    Privacy policy
                  </Link>
                  .
                </p>
              </div>

              {/* Human verification widget directly above submit button */}
              <HumanVerificationWidget
                resetSignal={verificationResetTick}
                errorMessage={getErrorFor("human-verification")}
                onChange={setHumanVerification}
                onClearError={() =>
                  setErrors((prev) =>
                    prev.filter(
                      (x) =>
                        x.fieldId !== "human-verification" &&
                        x.fieldId !== "verifyRequestAction"
                    )
                  )
                }
              />

              {getErrorFor("verifyRequestAction") && (
                <p
                  id="err-verifyRequestAction"
                  role="alert"
                  className="text-sm font-semibold text-[var(--afb-error)] bg-band border border-[var(--afb-error)]/40 rounded-[9px] px-3.5 py-2.5"
                >
                  {getErrorFor("verifyRequestAction")}
                </p>
              )}

              <button
                type="button"
                id="verifyRequestAction"
                disabled={submitting}
                onClick={handleRequestVerification}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Sending your request…</span>
                  </>
                ) : method === "email" ? (
                  "Submit request via email"
                ) : (
                  "Submit request via phone"
                )}
              </button>
            </div>
          )}

          {stage === "otp" && (
            <div className="space-y-4" aria-live="polite">
              <div className="p-4 rounded-[10px] bg-band border border-line text-sm text-ink space-y-1.5">
                <p className="font-bold text-cobalt">
                  Confirm your {method === "tel" ? "phone number" : "email"} · Ref {referenceCode}
                </p>
                <p>
                  {serverMessage ||
                    `Enter the 6-digit single-use code sent to ${contactValue}. Codes expire after 10 minutes.`}
                </p>
                {IS_PREVIEW_ENV && sandboxOtpHint && (
                  <p className="text-xs font-mono text-cobalt pt-1">
                    Sandbox test code (preview only): <strong>{sandboxOtpHint}</strong>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="otpcode" className="block text-base font-bold text-ink mb-1">
                  6-digit verification code
                </label>
                {getErrorFor("otpcode") && (
                  <p
                    id="err-otpcode"
                    className="text-sm font-semibold text-[var(--afb-error)] mb-1"
                  >
                    {getErrorFor("otpcode")}
                  </p>
                )}
                <input
                  id="otpcode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => {
                    setOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6));
                    clearErrorFor("otpcode");
                  }}
                  placeholder="123456"
                  className="w-full min-h-[46px] px-3 py-2.5 rounded-[9px] border border-control-border bg-paper text-ink text-base font-mono tracking-[0.25em]"
                />
              </div>

              <button
                type="button"
                id="confirmOtpAction"
                disabled={submitting}
                onClick={handleVerifyCode}
                className="btn-primary w-full disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Verifying…</span>
                  </>
                ) : (
                  "Verify & submit for Faraz’s review"
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStage("inputs");
                  setOtpInput("");
                  setErrors([]);
                }}
                className="btn-secondary w-full !min-h-[44px] !text-sm"
              >
                Edit contact details
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
