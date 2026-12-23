export const PIPELINE_STAGES = [
  "New Enquiry",
  "Researched Prospect",
  "Needs Review",
  "Qualified",
  "Contacted",
  "Replied",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
  "Do Not Contact",
] as const;

export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export type CrmRecordType = "inbound_lead" | "outbound_prospect";

export const DISCOVERY_INDUSTRIES = [
  "HVAC companies",
  "Plumbing companies",
  "Roofing companies",
  "Electrical contractors",
  "Limousine companies",
  "Trucking companies",
  "Landscaping businesses",
  "Restaurants",
  "Dental clinics",
  "Construction companies",
  "Cleaning companies",
  "Auto repair businesses",
  "Real estate businesses",
] as const;

export const DISCOVERY_CITIES = [
  "Toronto",
  "Etobicoke",
  "Mississauga",
  "Brampton",
  "Vaughan",
  "Markham",
  "Richmond Hill",
  "Oakville",
  "Scarborough",
  "North York",
] as const;

export const DRAFT_TYPES = [
  { id: "personalized_email", label: "Personalized business email" },
  { id: "short_intro_email", label: "Short introductory email" },
  { id: "linkedin_message", label: "LinkedIn message draft" },
  { id: "website_improvement_proposal", label: "Website improvement proposal" },
  { id: "follow_up_email", label: "Follow-up email" },
  { id: "meeting_intro", label: "Customized meeting introduction" },
] as const;

export type DraftType = (typeof DRAFT_TYPES)[number]["id"];

export interface ScoreBreakdown {
  serviceRelevance: number; // max 30
  confirmedNeed: number; // max 25
  purchaseIntent: number; // max 25 (strictly capped for outbound_prospect)
  targetMarket: number; // max 10
  timelineReadiness: number; // max 10
  manualAdjustment: number;
  total: number; // clamped 0..100
  tier: "High Priority" | "Qualified" | "Needs Review" | "Low Priority";
  notes: string[];
}

export interface CaslComplianceRecord {
  consentStatus: "express" | "implied_inquiry" | "implied_conspicuous" | "none" | "withdrawn";
  consentBasis: string;
  consentSource: string;
  consentEvidence: string;
  consentDate: string | null;
  consentExpiry: string | null;
  businessRelevance: boolean;
  optOut: boolean;
  doNotContact: boolean;
  outreachEligible: boolean;
  blockReasons: string[];
}

export interface CommunicationEntry {
  id: string;
  at: string;
  channel: "website_form" | "ai_chatbot" | "email_draft" | "meeting" | "proposal" | "note" | "system";
  direction: "inbound" | "internal" | "draft";
  summary: string;
}

export interface StatusHistoryEntry {
  at: string;
  from: string;
  to: string;
  actor: "owner" | "system";
  note?: string;
}

export interface CrmRecord {
  id: string;
  referenceCode: string;
  recordType: CrmRecordType;
  pipelineStage: PipelineStage;
  customerName: string;
  businessName: string;
  businessEmail: string | null;
  phone: string | null;
  industry: string;
  city: string;
  websiteUrl: string | null;
  sourceUrl: string | null;
  enquirySource: string;
  requestedServices: string[];
  projectRequirements: string;
  budgetLabel: string | null;
  timelineLabel: string | null;
  score: ScoreBreakdown;
  casl: CaslComplianceRecord;
  estimatedValueCad: number;
  proposalValueCad: number;
  confirmedValueCad: number;
  depositsReceivedCad: number;
  mrrCad: number;
  actualPaidCad: number;
  ownerNotes: string;
  nextFollowUpAt: string | null;
  meetingScheduledAt: string | null;
  communicationHistory: CommunicationEntry[];
  statusHistory: StatusHistoryEntry[];
  leadGateState?: string | null;
  notificationStatus?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditOpportunity {
  title: string;
  observed: string;
  impact: string;
  confidence: "high" | "medium" | "low";
  evidenceUrl: string;
}

export interface ServiceRecommendation {
  service: string;
  observed: string;
  whyRelevant: string;
  potentialBenefit: string;
  additionalInfoNeeded: string;
}

export interface WebsiteAuditRecord {
  id: string;
  recordId: string | null;
  websiteUrl: string;
  finalUrl: string | null;
  httpStatus: number | null;
  responseTimeMs: number | null;
  observedFacts: {
    hasViewportMeta: boolean;
    title: string;
    titleLength: number;
    metaDescription: string;
    metaDescriptionLength: number;
    hasH1: boolean;
    h1Text: string;
    navLinkCount: number;
    hasContactLink: boolean;
    hasQuoteOrBookingCue: boolean;
    hasVisiblePhone: boolean;
    hasVisibleEmail: boolean;
    hasVisibleChatWidget: boolean;
    hasReviewsMention: boolean;
    hasJsonLd: boolean;
    imagesTotal: number;
    imagesMissingAlt: number;
    checkedNavLinks: { url: string; status: number | null }[];
    brokenPublicNavLinks: string[];
    usesHttps: boolean;
  };
  whatTheyDoWell: string[];
  opportunities: AuditOpportunity[];
  recommendations: ServiceRecommendation[];
  confidenceLevel: "high" | "medium" | "low";
  caveat: string;
  createdAt: string;
}

export interface OutreachDraftRecord {
  id: string;
  recordId: string;
  businessName: string;
  draftType: DraftType;
  subject: string;
  body: string;
  status: "draft" | "approved" | "archived";
  caslEligibleAtCreation: boolean;
  caslBlockReasons: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProposalRecord {
  id: string;
  recordId: string | null;
  proposalCode: string;
  clientName: string;
  businessName: string;
  title: string;
  projectOverview: string;
  identifiedRequirements: string[];
  recommendedSolution: string;
  projectScope: string[];
  deliverables: string[];
  estimatedTimeline: string;
  ownerApprovedPricingCad: number | null;
  pricingNote: string;
  paymentMilestones: string[];
  revisionTerms: string;
  nextSteps: string;
  status: "draft" | "reviewed" | "shared" | "accepted" | "declined";
  createdAt: string;
  updatedAt: string;
}

export interface ReminderRecord {
  id: string;
  recordId: string;
  businessName: string;
  dueAt: string;
  presetLabel: string;
  note: string;
  status: "pending" | "snoozed" | "completed" | "stopped";
  stopReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SuppressionEntry {
  id: string;
  identifierType: "email" | "domain" | "phone";
  normalizedValue: string;
  reason: string;
  recordedAt: string;
}

export interface CrmSettings {
  compliantBusinessMailingAddress: string;
  approvedSenderName: string;
  approvedSenderEmail: string;
  dailyDiscoveryLimit: number;
  dailyAuditLimit: number;
  dailyAiDraftLimit: number;
  defaultOutreachMode: "draft_only";
  updatedAt: string;
}

export interface DiscoveryCandidate {
  businessName: string;
  industry: string;
  city: string;
  officialWebsite: string | null;
  publicContactChannel: string | null;
  websiteAvailability: "has_website" | "no_website_listed";
  sourceUrl: string;
  sourceProvider: "google_places" | "openstreetmap_overpass";
  researchDate: string;
  identifiedOpportunities: string[];
  recommendedService: string;
  qualificationStatus: "Researched Prospect";
}
