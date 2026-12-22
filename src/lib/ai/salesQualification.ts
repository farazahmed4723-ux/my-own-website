import { ChatMessage } from "./types";

export type VisitorIntentTier =
  | "general_visitor"
  | "information_seeker"
  | "potential_buyer"
  | "high_intent_buyer";

export type LeadPriority = "low" | "medium" | "high" | "urgent";

export interface SalesQualificationState {
  intentTier: VisitorIntentTier;
  leadPriority: LeadPriority;
  shouldOfferCapture: boolean;
  customerName: string | null;
  businessName: string | null;
  industry: string | null;
  location: string | null;
  requiredServices: string[];
  projectRequirements: string;
  budget: string | null;
  timeline: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  preferredContact: "email" | "phone" | null;
  conversationSummary: string;
  recommendedNextAction: string;
  missingFields: string[];
  detectedLanguage: "urdu" | "roman_urdu" | "english";
}

export function detectConversationLanguage(text: string): "urdu" | "roman_urdu" | "english" {
  if (/[\u0600-\u06FF]/.test(text)) return "urdu";
  const lower = text.toLowerCase();
  const romanMarkers = [
    "salam",
    "assalam",
    "aoa",
    "kya",
    "kia",
    "hai",
    "hain",
    "kitna",
    "kharcha",
    "qeemat",
    "paisay",
    "banwani",
    "banwana",
    "banwa",
    "chahiye",
    "chahie",
    "kaise",
    "kese",
    "kaam",
    "mujhe",
    "mjhe",
    "mera",
    "meri",
    "humara",
    "hamara",
    "aap",
    "krna",
    "karna",
    "btao",
    "batao",
    "bataiye",
    "rabta",
    "waqt",
    "jaldi",
  ];
  const matches = romanMarkers.filter((m) => new RegExp(`\\b${m}\\b`, "i").test(lower)).length;
  return matches >= 1 ? "roman_urdu" : "english";
}

function extractServices(text: string): string[] {
  const q = text.toLowerCase();
  const found: string[] = [];
  if (/video|reel|tiktok|shorts|caption|vfx|b-roll|ویڈیو|ایڈیٹنگ/.test(q)) {
    found.push("Video Editing");
  }
  if (/front desk|miss(?:ed)?\s+(?:\w+\s+)?call|text[- ]?back|receptionist|answering|مسڈ کال/.test(q)) {
    found.push("AI Front Desk");
  }
  if (/chatbot|chat bot|website chat|چیٹ بوٹ/.test(q)) {
    found.push("AI Chatbots");
  }
  if (/ai agent|email agent|inbox|ai assistant|follow[- ]?up agent/.test(q)) {
    found.push("AI Agents");
  }
  if (/automation|workflow|crm|zapier|n8n/.test(q)) {
    found.push("AI Automation");
  }
  if (/website|web design|wordpress|shopify|woocommerce|limo website|web portal|site|banwani|ویب سائٹ/.test(q)) {
    found.push("Website Development");
  }
  return Array.from(new Set(found));
}

function extractIndustry(text: string): string | null {
  const q = text.toLowerCase();
  if (/plumb/.test(q)) return "Plumbing";
  if (/hvac|furnace|air conditioning|heating|cooling|\bac\b/.test(q)) return "HVAC";
  if (/roof/.test(q)) return "Roofing";
  if (/electr/.test(q)) return "Electrical";
  if (/limo|chauffeur|black car|limousine/.test(q)) return "Limo & Chauffeur";
  if (/dental|dentist|clinic/.test(q)) return "Dental & Clinics";
  if (/landscap|lawn/.test(q)) return "Landscaping";
  if (/restaurant|catering|cafe|bakery/.test(q)) return "Restaurants";
  if (/creator|youtube|tiktok|personal brand|influencer|coach/.test(q)) {
    return "Creator / personal brand";
  }
  if (/trucking|logistics|freight|fleet/.test(q)) return "Another trade";
  return null;
}

function extractLocation(text: string): string | null {
  const cities = [
    "Toronto",
    "Mississauga",
    "Brampton",
    "Markham",
    "Vaughan",
    "Oakville",
    "Burlington",
    "Richmond Hill",
    "Scarborough",
    "Etobicoke",
    "North York",
    "Hamilton",
    "Milton",
    "Pickering",
    "Ajax",
    "Whitby",
    "Oshawa",
    "Ottawa",
    "Montreal",
    "Vancouver",
    "Calgary",
    "Riyadh",
    "Dubai",
    "London",
    "Ontario",
    "GTA",
  ];
  for (const city of cities) {
    if (new RegExp(`\\b${city}\\b`, "i").test(text)) {
      return city;
    }
  }
  return null;
}

function extractName(text: string): string | null {
  const patterns = [
    /(?:my name is|i am|i'm|this is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
    /(?:mera naam|naam)\s+([A-Za-z]+(?:\s+[A-Za-z]+)?)/i,
  ];
  const stopWords = new Set([
    "looking",
    "interested",
    "running",
    "owner",
    "calling",
    "based",
    "from",
    "here",
    "trying",
    "asking",
    "not",
    "ready",
    "sure",
    "happy",
    "building",
    "a",
    "an",
    "the",
    "plumbing",
    "hvac",
    "dental",
  ]);
  for (const pat of patterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidate = match[1].trim();
      const firstWord = candidate.split(/\s+/)[0].toLowerCase();
      if (!stopWords.has(firstWord) && candidate.length >= 2 && candidate.length <= 50) {
        return candidate
          .split(/\s+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
      }
    }
  }
  return null;
}

function extractBusinessName(text: string): string | null {
  const patterns = [
    /(?:company|business|shop|clinic|brand|agency)\s+(?:is|called|named)\s+([A-Za-z0-9&'\- ]{2,50}?)(?:[.,;!\n]|$|\s+(?:in|from|and|we|based))/i,
    /(?:i run|we run|i own|we own|founder of|owner of)\s+(?:a\s+|an\s+)?([A-Z][A-Za-z0-9&'\- ]{2,45}?)(?:[.,;!\n]|$|\s+(?:in|from|and|we|based))/,
  ];
  for (const pat of patterns) {
    const match = text.match(pat);
    if (match && match[1]) {
      const candidate = match[1].trim();
      if (
        candidate.length >= 3 &&
        !/^(hvac company|plumbing company|dental clinic|small business|business|limo company|roofing company)$/i.test(
          candidate
        )
      ) {
        return candidate;
      }
    }
  }
  return null;
}

function extractBudget(text: string): string | null {
  const match = text.match(
    /(?:budget(?:\s+is|\s+around|\s+of)?\s*:?\s*)?((?:CAD|USD|CA\$|\$)\s?\d[\d,]*(?:\s*(?:-|to)\s*(?:CAD|USD|CA\$|\$)?\s?\d[\d,]*)?(?:\s*k)?|\d+\s?k\s*(?:cad|usd|dollars?)?)/i
  );
  if (match && match[1]) {
    return match[1].trim().slice(0, 40);
  }
  return null;
}

function extractTimeline(text: string): string | null {
  const q = text.toLowerCase();
  if (/asap|urgent|this week|right away|immediately|this month|within\s+(?:1|2|3|4)\s+weeks|jaldi|foran|isi mahine/.test(q)) {
    return "This month";
  }
  if (/next month|1[-–]3 months|couple months|in a month|soon|2 months|3 months/.test(q)) {
    return "In 1–3 months";
  }
  if (/later|just exploring|next year|no rush|still deciding|planning ahead/.test(q)) {
    return "Later or still deciding";
  }
  return null;
}

/**
 * Analyzes full multi-turn conversation to classify intent, priority, extracted sales fields,
 * and recommended next action without interrogating casual visitors.
 */
export function analyzeSalesQualification(
  messages: ChatMessage[],
  fallbackTrade?: string,
  fallbackService?: string
): SalesQualificationState {
  const userMessages = messages.filter((m) => m.role === "user").map((m) => m.content.trim());
  const fullUserText = userMessages.join("\n");
  const lastUserText = userMessages[userMessages.length - 1] || "";

  const detectedLanguage = detectConversationLanguage(lastUserText || fullUserText);
  const requiredServices = extractServices(fullUserText);
  if (fallbackService && fallbackService !== "Not specified" && !requiredServices.includes(fallbackService)) {
    requiredServices.push(fallbackService);
  }

  const industry =
    extractIndustry(fullUserText) ||
    (fallbackTrade && fallbackTrade !== "Not specified" ? fallbackTrade : null);
  const location = extractLocation(fullUserText);
  const customerName = extractName(fullUserText);
  const businessName = extractBusinessName(fullUserText);
  const budget = extractBudget(fullUserText);
  const timeline = extractTimeline(fullUserText);

  const emailMatch = fullUserText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = fullUserText.match(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  const contactEmail = emailMatch ? emailMatch[0].toLowerCase() : null;
  const contactPhone = phoneMatch ? phoneMatch[0].trim() : null;
  const preferredContact = contactEmail ? "email" : contactPhone ? "phone" : null;

  const lower = fullUserText.toLowerCase();

  // Intent classification scoring
  const hasHighIntentSignal =
    /\b(book|schedule|hire|ready to start|want to proceed|let's start|send (?:me )?a quote|need a quote|need this built|looking to hire|call me|reach out|contact me|get started|start this month|proposal|banwani hai|banwana hai|shuru karna|call book)\b/i.test(
      lower
    ) ||
    Boolean(contactEmail || contactPhone) ||
    Boolean(budget && requiredServices.length > 0);

  const hasBuyerSignal =
    /\b(cost|price|pricing|quote|budget|timeline|how long|my business|my company|our website|our clinic|we need|i need|i run|we miss calls|kitna|kharcha|qeemat|chahiye|apne business)\b/i.test(
      lower
    ) ||
    Boolean(industry && requiredServices.length > 0) ||
    userMessages.length >= 3;

  const hasInfoSignal =
    /\b(service|portfolio|example|case study|work|how does|what do you|process|guide|checklist|video|reel|chatbot|ai agent|front desk|limo|wordpress|shopify)\b/i.test(
      lower
    );

  let intentTier: VisitorIntentTier = "general_visitor";
  if (hasHighIntentSignal) intentTier = "high_intent_buyer";
  else if (hasBuyerSignal) intentTier = "potential_buyer";
  else if (hasInfoSignal) intentTier = "information_seeker";

  // Lead priority scoring
  let leadPriority: LeadPriority = "low";
  if (
    intentTier === "high_intent_buyer" &&
    (timeline === "This month" || Boolean(contactEmail || contactPhone) || Boolean(budget))
  ) {
    leadPriority = "urgent";
  } else if (intentTier === "high_intent_buyer") {
    leadPriority = "high";
  } else if (intentTier === "potential_buyer") {
    leadPriority = "medium";
  }

  const missingFields: string[] = [];
  if (!customerName) missingFields.push("name");
  if (!industry && !businessName) missingFields.push("business or industry");
  if (!location) missingFields.push("location");
  if (requiredServices.length === 0) missingFields.push("required service");
  if (!timeline) missingFields.push("expected timeline");
  if (!contactEmail && !contactPhone) missingFields.push("preferred email or phone");

  const trimmedRequirements = userMessages
    .slice(-3)
    .join(" | ")
    .replace(/\s+/g, " ")
    .slice(0, 320);

  const summaryParts = [
    customerName ? `Prospect: ${customerName}` : "Prospect: Unnamed visitor",
    businessName ? `Business: ${businessName}` : null,
    industry ? `Industry: ${industry}` : null,
    location ? `Location: ${location}` : null,
    requiredServices.length ? `Services: ${requiredServices.join(", ")}` : null,
    budget ? `Shared budget: ${budget}` : null,
    timeline ? `Timeline: ${timeline}` : null,
    `Intent: ${intentTier.replace(/_/g, " ")}`,
    trimmedRequirements ? `Notes: ${trimmedRequirements}` : null,
  ].filter(Boolean);

  const conversationSummary = summaryParts.join(" · ");

  let recommendedNextAction = "Continue answering visitor questions helpfully; no owner action yet.";
  if (intentTier === "high_intent_buyer") {
    recommendedNextAction =
      contactEmail || contactPhone
        ? `High-intent lead (${leadPriority.toUpperCase()}): review brief in /admin/chatbot, approve qualified access, and schedule discovery call for ${requiredServices.join(" + ") || "requested scope"}.`
        : `High-intent buyer: confirm preferred email/phone with consent and route to /admin/chatbot approval queue.`;
  } else if (intentTier === "potential_buyer") {
    recommendedNextAction = `Potential buyer exploring ${requiredServices.join(" + ") || "services"}: offer relevant proof and invite to share brief for a written quote.`;
  }

  const shouldOfferCapture =
    intentTier === "high_intent_buyer" ||
    (intentTier === "potential_buyer" && (requiredServices.length > 0 || Boolean(industry)));

  return {
    intentTier,
    leadPriority,
    shouldOfferCapture,
    customerName,
    businessName,
    industry,
    location,
    requiredServices,
    projectRequirements: trimmedRequirements,
    budget,
    timeline,
    contactEmail,
    contactPhone,
    preferredContact,
    conversationSummary,
    recommendedNextAction,
    missingFields,
    detectedLanguage,
  };
}
