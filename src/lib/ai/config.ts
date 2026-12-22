import { ChatAction } from "./types";
import { BUSINESS } from "@/lib/site-config";

/**
 * AI by Faraz Assistant configuration — strictly NO visible phone numbers or pre-approval wa.me links.
 */
export const BOT_CONFIG = {
  name: "AI by Faraz Assistant",
  tagline: "AI assistant · Not Faraz personally · EN / اردو / Roman Urdu",
  avatarUrl: "/images/ai-by-faraz-logo.webp",
  founderName: BUSINESS.founder,
  agencyName: BUSINESS.brand,
  location: "Toronto, Ontario, Canada",
  email: BUSINESS.email,
  contactUrl: "/contact",
  aiFrontDeskUrl: "/ai-front-desk",
  servicesUrl: "/services",
  portfolioUrl: "/portfolio",
  videoEditingUrl: "/video-editing",
  guidesUrl: "/guides",
  maxInputLength: 600,
  rateLimit: {
    maxRequests: 30,
    windowMs: 5 * 60 * 1000,
  },
};

export const INITIAL_SUGGESTIONS: ChatAction[] = [
  { label: "What services do you offer?", preset: "What services does AI by Faraz offer?" },
  { label: "See real client work", preset: "Can you show me real client portfolio projects?" },
  { label: "Video editing & captions", preset: "Tell me about your short-form video editing and Roman Urdu captions." },
  { label: "How much does it cost?", preset: "How much does a website or AI agent cost?" },
];

export const DIRECT_HANDOVER_ACTIONS: ChatAction[] = [
  { label: "Book a free discovery call", url: BOT_CONFIG.contactUrl, type: "contact" },
  { label: "See client work", url: BOT_CONFIG.portfolioUrl, type: "portfolio" },
];
