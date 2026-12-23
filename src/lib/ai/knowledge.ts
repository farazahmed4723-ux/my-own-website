import { KnowledgeChunk } from "./types";
import { BUSINESS } from "@/lib/site-config";
import { servicesData, serviceLocalContent } from "@/data/services";
import { INDUSTRIES_DATA } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { VERIFIED_GALLERY_CLIPS, COMPARISON_PAIRS } from "@/data/video-clips";
import { PUBLISHED_GUIDES } from "@/data/guides";

/**
 * Authoritative Knowledge Base for "AI by Faraz Assistant".
 * Dynamically compiled from real website data files (services, industries, portfolio,
 * video samples, guides, verified business info, and approved policies).
 * - ZERO invented prices, reviews, metrics, results, or guarantees.
 * - ZERO public phone numbers or pre-approval wa.me links.
 * - Multilingual retrieval keywords (English, Roman Urdu, Urdu).
 */
function buildVerifiedKnowledgeBase(): KnowledgeChunk[] {
  const chunks: KnowledgeChunk[] = [
    {
      id: "bio_founder",
      title: "About Faraz Ahmed & AI by Faraz",
      category: "bio",
      priority: 10,
      keywords: [
        "who",
        "about",
        "faraz",
        "founder",
        "experience",
        "toronto",
        "gta",
        "mississauga",
        "agency",
        "one person",
        "location",
        "contact",
        "email",
        "linkedin",
        "kon",
        "kaun",
        "kahan",
        "rabta",
        "کون",
        "کہاں",
        "رابطہ",
      ],
      content: [
        `${BUSINESS.founder} is the founder of ${BUSINESS.brand} (${BUSINESS.website}), based in Toronto, Ontario, serving the Greater Toronto Area (including Mississauga, Brampton, Vaughan, Markham, Oakville) and clients worldwide.`,
        `- Core 3 Services: Business Websites, AI Agents (including AI Chatbots, AI Front Desk & Workflow Automation), and Short-Form Video Editing.`,
        `- Experience: 2+ years building websites, AI systems, and short-form video edits.`,
        `- Direct founder access: One-person studio — you speak directly with Faraz from discovery call to launch and support (no account managers or hand-offs).`,
        `- Reviews: Verified Google reviews live on Faraz's Google Business Profile (never invent star counts or quote unverified review text).`,
        `- Contact: Book a free discovery call through the qualified booking gate at /contact (or homepage #booking) or email ${BUSINESS.email}. Phone numbers are not published openly.`,
        `- Official links: About (/about), LinkedIn (${BUSINESS.linkedin}), Instagram (${BUSINESS.instagram}), YouTube (${BUSINESS.youtube}), TikTok (${BUSINESS.tiktok}).`,
      ].join("\n"),
    },
    {
      id: "pricing_and_process",
      title: "Pricing Policy, Timelines & Project Process",
      category: "pricing",
      priority: 10,
      keywords: [
        "price",
        "cost",
        "how much",
        "quote",
        "rate",
        "package",
        "budget",
        "timeline",
        "how long",
        "process",
        "steps",
        "contract",
        "kitna",
        "kharcha",
        "qeemat",
        "paisay",
        "waqt",
        "din",
        "قیمت",
        "خرچہ",
        "کتنا",
        "پیسے",
      ],
      content: [
        `Approved Pricing Policy:`,
        `- No public price list, no starting rates, and no hidden fees. NEVER quote dollar figures or ranges.`,
        `- Every project is quoted individually in writing after a short free discovery call.`,
        `- Price depends on the number of pages, custom forms/features, AI/CRM integrations, or video length and editing complexity.`,
        `- Contract and cancellation terms are confirmed clearly in writing in each project proposal before work starts.`,
        `Process (/process):`,
        `1. Free discovery call (via qualified booking gate at /contact)`,
        `2. Clear written proposal with exact scope, cost, and realistic timeline`,
        `3. Build with a private preview link to review before launch`,
        `4. Launch, live testing, and post-launch support`,
        `Typical Timelines: focused small business website 1–2 weeks; AI chatbot or AI Front Desk setup 1–2 weeks; larger custom builds or stores 2–4 weeks.`,
      ].join("\n"),
    },
    {
      id: "offer_ai_front_desk",
      title: "AI Front Desk & Missed-Call Text-Back (/ai-front-desk)",
      category: "service",
      priority: 10,
      keywords: [
        "ai front desk",
        "front desk",
        "missed call",
        "text back",
        "sms",
        "receptionist",
        "answering service",
        "after hours",
        "voice",
        "review request",
        "guarantee",
        "cal",
        "call",
        "مسڈ کال",
      ],
      content: [
        `AI Front Desk (/ai-front-desk) — built for GTA home-service trades, limo companies, and local service businesses:`,
        `1. Missed-call SMS text-back from your own business number when you cannot answer.`,
        `2. 24/7 AI website chat grounded strictly in your real services, areas, and policies that qualifies leads and escalates sensitive topics to you.`,
        `3. Neutral post-job Google review request workflow (sent after completed jobs, no positive-only review gating or incentives).`,
        `- Important scope clarity: AI Front Desk is automated SMS text-back and website chat — NOT a live 24/7 voice call-answering agent.`,
        `- Guarantee policy: Never promise guarantees automatically. Any optional 60-day / 5-booking terms apply only where explicitly included in an executed written proposal (/terms).`,
      ].join("\n"),
    },
    {
      id: "service_limo",
      title: "Limo & Chauffeur Website Development (/services/limo-website-development)",
      category: "service",
      priority: 9,
      keywords: [
        "limo",
        "limousine",
        "chauffeur",
        "airport",
        "pearson",
        "fleet",
        "black car",
        "booking website",
        "limo website",
      ],
      content: [
        `Limo Website Development (/services/limo-website-development) — B2B website development for limousine, black-car, and chauffeur companies (NOT passenger limo rental):`,
        `- Online quote & ride request flows (pickup, drop-off, date, passengers, luggage, vehicle choice).`,
        `- Fleet pages with real vehicle capacity details, airport/corporate/wedding service pages, mobile-first speed, and optional AI concierge / missed-call text-back.`,
        `- Real GTA limo client proof: Elite Class Limo (/portfolio/elite-class-limo -> https://eliteclasslimo.ca/) and Royal Twelve Limo (/portfolio/royal-twelve-limo -> https://royaltwelvelimo.com/).`,
      ].join("\n"),
    },
    {
      id: "service_video_editing",
      title: "Short-Form Video Editing — Reels, TikTok & Shorts (/video-editing)",
      category: "video_editing",
      priority: 10,
      keywords: [
        "video",
        "editing",
        "editor",
        "reel",
        "reels",
        "tiktok",
        "shorts",
        "youtube",
        "caption",
        "captions",
        "subtitles",
        "roman urdu",
        "urdu",
        "vfx",
        "masking",
        "motion graphics",
        "b-roll",
        "raw",
        "before after",
        "ویڈیو",
        "ایڈیٹنگ",
        "کیپشن",
      ],
      content: [
        `Short-Form Video Editing (/video-editing) — Instagram Reels, TikTok, and YouTube Shorts:`,
        `- Turns raw phone footage into engaging vertical edits with tighter pacing, pause removal, voice cleanup, timed English / Roman Urdu / Urdu captions, 3D text behind the speaker, subject masking & VFX, and animated B-roll.`,
        `- Verified Before/After comparisons on /video-editing#edits: ${COMPARISON_PAIRS.map((p) => `${p.title} (${p.before.duration} raw vs ${p.after.duration} edit)`).join("; ")}.`,
        `- Verified edited portfolio clips on /video-editing#edits: ${VERIFIED_GALLERY_CLIPS.map((c) => `${c.title} (${c.duration} — ${c.technique})`).join("; ")}.`,
        `- Share raw footage via Google Drive or Dropbox link; every edit package is quoted in writing based on clip length, volume, and style.`,
      ].join("\n"),
    },
    {
      id: "portfolio_all",
      title: "Verified Real Client Portfolio Projects (/portfolio)",
      category: "portfolio",
      priority: 10,
      keywords: [
        "portfolio",
        "work",
        "project",
        "projects",
        "client",
        "clients",
        "example",
        "examples",
        "case study",
        "proof",
        "elite class",
        "royal twelve",
        "stn",
        "trucking",
        "tabreed",
        "riyadh",
        "kaam",
        "namoona",
        "کام",
        "پروجیکٹ",
      ],
      content: [
        `Verified real client websites (/portfolio) — describe ONLY verified scope, NEVER invent traffic, revenue, or conversion percentages:`,
        ...portfolioProjects
          .filter((p) => p.isRealClient)
          .map(
            (p, idx) =>
              `${idx + 1}. ${p.title} (${p.category}) — ${p.projectType}: ${p.description} | Case study: /portfolio/${p.slug}${p.liveUrl ? ` | Live site: ${p.liveUrl}` : ""}`
          ),
      ].join("\n"),
    },
    {
      id: "guides_and_checklist",
      title: "Owner Guides & Missed-Call Checklist (/guides)",
      category: "faq",
      priority: 7,
      keywords: [
        "guide",
        "guides",
        "blog",
        "article",
        "checklist",
        "missed call checklist",
        "compare",
        "vs",
        "diy",
        "agency",
        "answering service",
      ],
      content: [
        `Published Owner Guides (/guides):`,
        ...PUBLISHED_GUIDES.map(
          (g) => `- ${g.title} (/guides/${g.slug}): ${g.answerFirst}`
        ),
        `- Free Missed-Call Leak Checklist (/missed-call-checklist): 5-minute audit for GTA contractors to spot where phone calls and website enquiries drop off.`,
      ].join("\n"),
    },
    {
      id: "policies_privacy_security",
      title: "Approved Policies — Privacy, Contact Gate, Dental & Honesty",
      category: "policy",
      priority: 8,
      keywords: [
        "privacy",
        "terms",
        "policy",
        "data",
        "spam",
        "casl",
        "whatsapp",
        "phone",
        "number",
        "dental",
        "medical",
        "hipaa",
        "phipa",
        "ai",
        "human",
      ],
      content: [
        `Approved Policies (/privacy, /terms):`,
        `- AI Transparency: Always disclose you are AI by Faraz Assistant, not Faraz Ahmed personally.`,
        `- Qualified Contact Gate: Faraz's phone number is not published openly. Visitors verify their email or phone via a 6-digit single-use code on /contact (or homepage #booking); Faraz reviews requests before sending an approved booking or WhatsApp draft link.`,
        `- Dental & Clinics Policy: Never provide medical/clinical advice, never collect patient symptoms or health data, and never claim HIPAA/PHIPA certification or fake dental case studies.`,
        `- Privacy & CASL: Lead details are never sold. Optional marketing tips require a separate unchecked opt-in box and can be unsubscribed anytime.`,
      ].join("\n"),
    },
  ];

  // Add each distinct service page dynamically from src/data/services.ts
  for (const svc of servicesData) {
    if (svc.slug === "video-editing") continue;
    const local = serviceLocalContent[svc.slug];
    const faqText = local?.faqs
      ? local.faqs.map((f) => `Q: ${f.question} A: ${f.answer}`).join(" | ")
      : "";
    chunks.push({
      id: `service_${svc.slug}`,
      title: `${svc.title} (/services/${svc.slug})`,
      category: "service",
      priority: 8,
      keywords: [
        svc.slug.replace(/-/g, " "),
        svc.badge.toLowerCase(),
        svc.title.toLowerCase(),
        ...svc.technologies.map((t) => t.toLowerCase()),
        ...(svc.slug === "ai-agents" ? ["email", "email automation", "inbox", "draft", "reply", "replies"] : []),
        ...(svc.slug === "ai-automation" ? ["business automation", "email automation", "workflow", "crm", "zapier", "n8n"] : []),
        ...(svc.slug === "ai-chatbots" ? ["chatbot", "chat bot", "website chat", "چیٹ بوٹ"] : []),
        ...(svc.slug === "website-development" ? ["website", "web", "site", "banwani", "ویب سائٹ"] : []),
        ...(svc.slug === "wordpress-development" ? ["wordpress", "woocommerce", "wp"] : []),
        ...(svc.slug === "ecommerce-solutions" ? ["shopify", "ecommerce", "e-commerce", "online store", "store"] : []),
        ...(svc.slug === "seo-performance" ? ["seo", "google business profile", "gbp", "local seo", "google maps", "ranking"] : []),
      ],
      content: [
        `${svc.title} (URL: /services/${svc.slug}): ${svc.fullDescription}`,
        `Key deliverables: ${svc.features.slice(0, 4).join("; ")}.`,
        `Pricing factors (quoted in writing, no public prices): ${svc.priceDependsOn}`,
        `Tools used where helpful: ${svc.technologies.join(", ")}.`,
        faqText ? `FAQs: ${faqText}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  // Add all 7 trade/industry pages dynamically from src/data/industries.ts
  for (const ind of INDUSTRIES_DATA) {
    chunks.push({
      id: `industry_${ind.slug}`,
      title: `Industry: ${ind.name} (/industries/${ind.slug})`,
      category: "service",
      priority: 7,
      keywords: [
        ind.slug,
        ind.name.toLowerCase(),
        ind.tradeId,
        ...ind.keywords.map((k) => k.toLowerCase()),
      ],
      content: [
        `${ind.h1} (URL: /industries/${ind.slug}): ${ind.openingAnswer}`,
        `Included workflow: ${ind.included.slice(0, 3).join("; ")}.`,
        ind.faqs.length
          ? `FAQs: ${ind.faqs.slice(0, 2).map((f) => `Q: ${f.question} A: ${f.answer}`).join(" | ")}`
          : "",
        ind.slug === "dental-clinics"
          ? `Important guardrail: Scheduling and general reception enquiries only — never collect clinical symptoms/patient health information and do not claim healthcare compliance certification or fake dental case studies.`
          : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  }

  return chunks;
}

export const KNOWLEDGE_BASE: KnowledgeChunk[] = buildVerifiedKnowledgeBase();

export function retrieveKnowledgeContext(
  query: string,
  topK = 5
): {
  contextText: string;
  matchedIds: string[];
} {
  const q = query.toLowerCase();
  const tokens = q
    .split(/[\s,?.!:/\-–—]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = KNOWLEDGE_BASE.map((chunk) => {
    let score = (chunk.priority ?? 5) * 0.25;
    for (const kw of chunk.keywords) {
      if (q.includes(kw)) {
        score += kw.includes(" ") ? 5 : 3.5;
      } else {
        for (const tok of tokens) {
          if (kw === tok) score += 2.5;
        }
      }
    }
    return { chunk, score };
  }).sort((a, b) => b.score - a.score);

  const selected = scored.slice(0, topK).map((s) => s.chunk);
  return {
    contextText: selected.map((c) => `### ${c.title}\n${c.content}`).join("\n\n"),
    matchedIds: selected.map((c) => c.id),
  };
}
