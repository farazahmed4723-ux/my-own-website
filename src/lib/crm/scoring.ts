import {
  CaslComplianceRecord,
  CrmRecordType,
  CrmSettings,
  DISCOVERY_CITIES,
  ScoreBreakdown,
  ServiceRecommendation,
  SuppressionEntry,
  WebsiteAuditRecord,
} from "./types";

const TARGET_CITIES_LOWER = new Set(
  [...DISCOVERY_CITIES, "greater toronto area", "gta", "ontario", "canada"].map((c) =>
    c.toLowerCase()
  )
);

const CORE_SERVICES = [
  "AI Front Desk",
  "Website Development",
  "AI Agents",
  "AI Chatbots",
  "AI Automation",
  "Video Editing",
  "WordPress Development",
  "E-commerce Development",
  "Limo Website Development",
];

/**
 * Transparent 0–100 lead scoring engine.
 * CRITICAL RULE:
 * - Outbound researched prospects NEVER receive strong purchase intent points
 *   merely because they were discovered via research (purchaseIntent capped at 5).
 * - A high score NEVER automatically authorizes outreach (CASL eligibility is evaluated separately).
 */
export function computeLeadScore(input: {
  recordType: CrmRecordType;
  requestedServices: string[];
  projectRequirements: string;
  city: string;
  industry: string;
  timelineLabel?: string | null;
  budgetLabel?: string | null;
  hasAuditOpportunities?: boolean;
  hasWebsite?: boolean;
  manualAdjustment?: number;
}): ScoreBreakdown {
  const notes: string[] = [];

  // 1. Verified service relevance (max 30)
  let serviceRelevance = 0;
  const matchedCore = input.requestedServices.filter((s) =>
    CORE_SERVICES.some((cs) => cs.toLowerCase() === s.toLowerCase())
  );
  if (matchedCore.length >= 2) {
    serviceRelevance = 30;
    notes.push(`Matches ${matchedCore.length} core AI by Faraz services (+30)`);
  } else if (matchedCore.length === 1) {
    serviceRelevance = 24;
    notes.push(`Matches core service: ${matchedCore[0]} (+24)`);
  } else if (input.requestedServices.length > 0) {
    serviceRelevance = 15;
    notes.push("General service enquiry (+15)");
  } else if (input.hasAuditOpportunities || input.hasWebsite === false) {
    serviceRelevance = 18;
    notes.push("Verified website/digital opportunity observed (+18)");
  }

  // 2. Confirmed project or business need (max 25)
  let confirmedNeed = 0;
  const reqLen = (input.projectRequirements || "").trim().length;
  if (input.recordType === "inbound_lead") {
    if (reqLen >= 40) {
      confirmedNeed = 25;
      notes.push("Detailed inbound project requirements provided (+25)");
    } else if (reqLen >= 10 || matchedCore.length > 0) {
      confirmedNeed = 18;
      notes.push("Inbound service need stated (+18)");
    } else {
      confirmedNeed = 10;
      notes.push("Basic inbound enquiry (+10)");
    }
  } else {
    if (input.hasAuditOpportunities) {
      confirmedNeed = 15;
      notes.push("Observed public website opportunity — unconfirmed by owner (+15)");
    } else if (input.hasWebsite === false) {
      confirmedNeed = 12;
      notes.push("No official website listed in public directory (+12)");
    } else {
      confirmedNeed = 6;
      notes.push("Initial prospect research only — need not yet confirmed (+6)");
    }
  }

  // 3. Demonstrated purchase intent (max 25 — strictly bounded for outbound prospects)
  let purchaseIntent = 0;
  if (input.recordType === "inbound_lead") {
    purchaseIntent = 20;
    if (input.budgetLabel) {
      purchaseIntent = 25;
      notes.push("Inbound buyer with shared budget context (+25)");
    } else {
      notes.push("Direct inbound enquiry submitted voluntarily (+20)");
    }
  } else {
    purchaseIntent = 0;
    notes.push("Researched prospect: zero demonstrated purchase intent until reply (+0)");
  }

  // 4. Relevant target market (max 10)
  const cityLower = (input.city || "").toLowerCase().trim();
  let targetMarket = 4;
  if (
    TARGET_CITIES_LOWER.has(cityLower) ||
    Array.from(TARGET_CITIES_LOWER).some((t) => cityLower.includes(t))
  ) {
    targetMarket = 10;
    notes.push(`Within primary Toronto/GTA/Canada market: ${input.city} (+10)`);
  } else if (cityLower) {
    targetMarket = 5;
    notes.push(`Remote / secondary market: ${input.city} (+5)`);
  }

  // 5. Project timeline and readiness (max 10)
  let timelineReadiness = 0;
  const tl = (input.timelineLabel || "").toLowerCase();
  if (input.recordType === "inbound_lead") {
    if (tl.includes("this month") || tl.includes("asap") || tl.includes("urgent")) {
      timelineReadiness = 10;
      notes.push("Immediate timeline (This month) (+10)");
    } else if (tl.includes("1–3") || tl.includes("1-3")) {
      timelineReadiness = 7;
      notes.push("Near-term timeline (1–3 months) (+7)");
    } else {
      timelineReadiness = 4;
      notes.push("Flexible / exploratory timeline (+4)");
    }
  } else {
    timelineReadiness = 0;
    notes.push("No buyer timeline confirmed yet (+0)");
  }

  const manualAdjustment = Math.max(-50, Math.min(50, Math.round(input.manualAdjustment || 0)));
  if (manualAdjustment !== 0) {
    notes.push(`Manual owner adjustment (${manualAdjustment > 0 ? "+" : ""}${manualAdjustment})`);
  }

  const rawTotal =
    serviceRelevance +
    confirmedNeed +
    purchaseIntent +
    targetMarket +
    timelineReadiness +
    manualAdjustment;
  const total = Math.max(0, Math.min(100, rawTotal));

  const tier: ScoreBreakdown["tier"] =
    total >= 80
      ? "High Priority"
      : total >= 60
      ? "Qualified"
      : total >= 40
      ? "Needs Review"
      : "Low Priority";

  return {
    serviceRelevance,
    confirmedNeed,
    purchaseIntent,
    targetMarket,
    timelineReadiness,
    manualAdjustment,
    total,
    tier,
    notes,
  };
}

/**
 * Evaluates Canadian Anti-Spam Legislation (CASL) outreach eligibility.
 * - Never assumes a publicly listed business email automatically authorizes marketing messages.
 * - Blocks outreach when suppression/DNC applies, consent basis is missing, or
 *   an approved compliant business mailing address is not configured.
 */
export function evaluateCaslCompliance(input: {
  recordType: CrmRecordType;
  existing?: Partial<CaslComplianceRecord>;
  businessEmail?: string | null;
  websiteUrl?: string | null;
  phone?: string | null;
  suppressionList: SuppressionEntry[];
  settings: CrmSettings;
}): CaslComplianceRecord {
  const blockReasons: string[] = [];

  const emailLower = (input.businessEmail || "").trim().toLowerCase();
  const phoneDigits = (input.phone || "").replace(/\D/g, "");
  let hostLower = "";
  if (input.websiteUrl) {
    try {
      hostLower = new URL(input.websiteUrl).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      hostLower = "";
    }
  }

  const suppressed = input.suppressionList.some((s) => {
    const val = s.normalizedValue.toLowerCase();
    if (s.identifierType === "email" && emailLower && val === emailLower) return true;
    if (s.identifierType === "domain" && hostLower && val === hostLower) return true;
    if (s.identifierType === "phone" && phoneDigits && val.replace(/\D/g, "") === phoneDigits) return true;
    return false;
  });

  const optOut = Boolean(input.existing?.optOut) || suppressed;
  const doNotContact = Boolean(input.existing?.doNotContact) || suppressed;

  const consentStatus: CaslComplianceRecord["consentStatus"] = doNotContact
    ? "withdrawn"
    : input.existing?.consentStatus ||
      (input.recordType === "inbound_lead" ? "implied_inquiry" : "none");

  const consentBasis =
    input.existing?.consentBasis ||
    (input.recordType === "inbound_lead"
      ? "Direct inbound enquiry (CASL 6-month implied inquiry window)"
      : "No commercial electronic message consent recorded");

  const consentSource =
    input.existing?.consentSource ||
    (input.recordType === "inbound_lead" ? "aibyfaraz.com inbound form/chat" : "Public directory research");

  const consentEvidence =
    input.existing?.consentEvidence ||
    (input.recordType === "inbound_lead" ? "Voluntary visitor submission recorded in database" : "");

  const consentDate =
    input.existing?.consentDate ||
    (input.recordType === "inbound_lead" ? new Date().toISOString() : null);

  let consentExpiry = input.existing?.consentExpiry || null;
  if (consentStatus === "implied_inquiry" && consentDate && !consentExpiry) {
    const d = new Date(consentDate);
    if (!Number.isNaN(d.getTime())) {
      d.setMonth(d.getMonth() + 6);
      consentExpiry = d.toISOString();
    }
  }

  const businessRelevance = input.existing?.businessRelevance ?? input.recordType === "inbound_lead";

  if (suppressed) {
    blockReasons.push("Recipient matches internal suppression / do-not-contact list.");
  }
  if (optOut || doNotContact) {
    blockReasons.push("Recipient opted out or marked Do Not Contact.");
  }
  if (consentStatus === "none" || consentStatus === "withdrawn") {
    blockReasons.push(
      "CASL consent not established — verify express consent or conspicuous-publication B2B relevance before contacting."
    );
  }
  if (consentStatus === "implied_conspicuous" && !businessRelevance) {
    blockReasons.push(
      "Conspicuous-publication B2B exception requires documented business-role relevance and zero no-solicitation notice."
    );
  }
  if (consentExpiry && new Date(consentExpiry).getTime() < Date.now()) {
    blockReasons.push("Recorded implied consent window has expired.");
  }
  if (!input.settings.compliantBusinessMailingAddress.trim()) {
    blockReasons.push(
      "Compliant business mailing address missing in CRM Settings (required by CASL for commercial electronic messages; never use a private residential address)."
    );
  }
  if (!emailLower) {
    blockReasons.push("No verified business email recorded (never guess email addresses).");
  }

  return {
    consentStatus,
    consentBasis,
    consentSource,
    consentEvidence,
    consentDate,
    consentExpiry,
    businessRelevance,
    optOut,
    doNotContact,
    outreachEligible: blockReasons.length === 0,
    blockReasons,
  };
}

/**
 * Generates grounded, non-speculative service recommendations from verified website observations.
 */
export function buildServiceRecommendations(input: {
  industry: string;
  hasWebsite: boolean;
  audit?: Pick<WebsiteAuditRecord, "observedFacts">;
}): ServiceRecommendation[] {
  const recs: ServiceRecommendation[] = [];
  const ind = (input.industry || "").toLowerCase();

  if (!input.hasWebsite) {
    recs.push({
      service: "Website Development",
      observed: "No official business website was listed in the public directory entry.",
      whyRelevant:
        "Local buyers searching in Toronto and the GTA typically review a business website before requesting a quote.",
      potentialBenefit:
        "Provides a clear mobile-first home for services, service areas, and structured quote requests.",
      additionalInfoNeeded:
        "Confirm whether the business already has a website under another name or prefers a new site.",
    });
    return recs;
  }

  const f = input.audit?.observedFacts;
  if (!f) {
    recs.push({
      service: "Website Review & Discovery Call",
      observed: "Public website URL recorded; automated public audit has not been run yet.",
      whyRelevant: "Running a public website review clarifies mobile UX and enquiry-flow gaps first.",
      potentialBenefit: "Ensures any recommendation is grounded in actual verified observations.",
      additionalInfoNeeded: "Run Analyze Business Website before preparing outreach.",
    });
    return recs;
  }

  if (!f.hasViewportMeta || !f.usesHttps) {
    recs.push({
      service: "Website Redesign",
      observed: !f.hasViewportMeta
        ? "Public homepage HTML is missing a standard mobile viewport meta tag."
        : "Public website did not serve over HTTPS.",
      whyRelevant:
        "Most local service searches happen on smartphones where readable mobile layout and HTTPS trust matter immediately.",
      potentialBenefit:
        "Improves mobile readability, customer confidence, and technical SEO readiness.",
      additionalInfoNeeded: "Confirm which platform currently hosts the site and whether a redesign is planned.",
    });
  }

  if (ind.includes("limo") || ind.includes("chauffeur")) {
    if (!f.hasQuoteOrBookingCue) {
      recs.push({
        service: "Custom Limo Booking Website",
        observed: "No prominent online ride quote or booking request path was detected on the homepage.",
        whyRelevant:
          "Airport, corporate, and wedding travellers frequently request trip quotes outside standard office hours.",
        potentialBenefit:
          "Captures structured pickup, drop-off, passenger, and luggage details online for dispatch review.",
        additionalInfoNeeded: "Confirm whether the operator uses an external booking portal linked elsewhere.",
      });
    }
  } else if (ind.includes("truck") || ind.includes("freight") || ind.includes("logistic")) {
    if (!f.hasQuoteOrBookingCue) {
      recs.push({
        service: "Freight Quote Website",
        observed: "No clear online freight quote request flow was detected on the homepage.",
        whyRelevant:
          "Commercial shippers and brokers want fast equipment verification and structured lane quote submission.",
        potentialBenefit:
          "Organizes pickup/drop-off lane details and keeps driver recruitment separate from shipper quotes.",
        additionalInfoNeeded: "Confirm primary corridors, fleet types, and how dispatch currently receives quotes.",
      });
    }
  } else if (!f.hasQuoteOrBookingCue) {
    recs.push({
      service: "Website Development",
      observed: "No clear online quote or booking request action was detected on the public homepage.",
      whyRelevant:
        "Visitors comparing local contractors often prefer submitting a short enquiry online when they cannot call.",
      potentialBenefit:
        "Turns website visits into structured callback and quote requests cleanly.",
      additionalInfoNeeded: "Confirm whether online requests are handled on a separate subpage.",
    });
  }

  if (f.hasVisiblePhone && !f.hasVisibleChatWidget) {
    recs.push({
      service: "AI Front Desk (Suitability Exploration)",
      observed:
        "Public homepage emphasizes telephone contact and no visible website chat widget was detected on the homepage.",
      whyRelevant:
        "Service teams working on site or driving may benefit from missed-call SMS text-back and 24/7 website enquiry capture.",
      potentialBenefit:
        "Helps acknowledge missed calls quickly and organize after-hours enquiries without replacing human judgement.",
      additionalInfoNeeded:
        "Confirm whether the business already uses an internal receptionist, answering service, or hidden automation tool.",
    });
  }

  if (!f.metaDescription || !f.hasJsonLd || f.imagesMissingAlt > 2) {
    recs.push({
      service: "SEO & Google Business Profile",
      observed: [
        !f.metaDescription ? "missing meta description" : null,
        !f.hasJsonLd ? "no structured JSON-LD detected on homepage" : null,
        f.imagesMissingAlt > 2 ? `${f.imagesMissingAlt} homepage images missing alt text` : null,
      ]
        .filter(Boolean)
        .join("; "),
      whyRelevant:
        "Clean titles, descriptions, structured data, and accessibility basics help search engines understand local services.",
      potentialBenefit: "Strengthens local search clarity without spammy tactics.",
      additionalInfoNeeded: "Confirm current Google Search Console and Google Business Profile setup.",
    });
  }

  if (recs.length === 0) {
    recs.push({
      service: "AI Agents & Email Automation",
      observed:
        "Public homepage already includes HTTPS, mobile viewport, and visible enquiry cues.",
      whyRelevant:
        "Businesses with solid websites often save the most time by sorting incoming email enquiries and drafting replies for review.",
      potentialBenefit: "Reduces repetitive administrative inbox work while keeping owner approval.",
      additionalInfoNeeded: "Confirm current enquiry volume and administrative workflow bottlenecks.",
    });
  }

  return recs;
}
