export interface GuideTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
}

export interface GuideArticle {
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  publishedDate: string;
  updatedDate: string;
  readTime: string;
  category: string;
  answerFirst: string;
  sections: GuideSection[];
  checklistHeading: string;
  checklistItems: string[];
  relatedService: { label: string; href: string };
  relatedCaseStudy: { label: string; href: string };
}

export const PUBLISHED_GUIDES: GuideArticle[] = [
  {
    slug: "small-business-website-cost-toronto",
    title: "How much does a small business website cost in Toronto?",
    seoTitle: "Small Business Website Cost in Toronto",
    seoDescription:
      "What actually determines the cost of a small business website in Toronto — DIY vs solo developer vs agency, scope drivers, and questions to ask before signing.",
    keywords: [
      "small business website cost Toronto",
      "website quote Toronto",
      "web design Toronto small business",
    ],
    publishedDate: "2026-12-20",
    updatedDate: "2026-12-20",
    readTime: "4 min read",
    category: "Websites",
    answerFirst:
      "A small business website in Toronto does not have one flat price because two sites that look similar on the surface can involve completely different work underneath. What moves a quote up or down is straightforward: how many pages you need, whether you need custom booking or quote forms, which external tools must connect (CRM, calendar, AI chat), and whether your photos and wording are already ready.",
    sections: [
      {
        heading: "Why serious builders quote in writing instead of posting fixed packages",
        paragraphs: [
          "A plumber who needs five clear service pages and a quick quote form has very different requirements from a limousine company needing a fleet showcase, airport pages, and after-hours quote capture — or a clinic connecting an intake calendar and local SEO cleanup.",
          "Fixed public packages usually hide extras in the fine print: mobile speed fixes, form routing, domain migration, or Google Search Console setup end up billed separately later. A clear written proposal after a 15-minute call puts every deliverable, timeline, and ongoing cost on one page before you spend anything.",
        ],
      },
      {
        heading: "What actually drives a website quote in Toronto",
        paragraphs: [
          "When you compare quotes from a DIY builder, a solo Toronto developer, or a larger agency, look closely at five scope drivers:",
        ],
        table: {
          caption: "Five factors that shape a business website quote",
          headers: ["Factor", "Simpler scope", "Larger scope"],
          rows: [
            [
              "Number of pages",
              "Focused 4–6 page site (home, core services, work, about, contact)",
              "Dedicated pages per trade, service area, fleet vehicle, or product line",
            ],
            [
              "Booking & quote flow",
              "Simple contact form delivered to email and a sheet",
              "Multi-step qualified gate, calendar booking, CRM sync, and instant text alerts",
            ],
            [
              "Copy & photography",
              "You already have real job photos and clear service notes",
              "Copy written from scratch plus restructuring an existing site without losing Google URLs",
            ],
            [
              "Integrations",
              "Standalone website with basic analytics",
              "AI website assistant, missed-call text-back, WooCommerce/Shopify checkout",
            ],
            [
              "Who builds it",
              "Direct with a solo developer (no account-manager overhead)",
              "Multi-layer agency billing for project managers and retainers",
            ],
          ],
        },
      },
      {
        heading: "Typical timelines to expect",
        paragraphs: [
          "For most Toronto small businesses, a focused landing page or core service website takes roughly 1 to 2 weeks once your goals and real photos are confirmed. Adding an AI chatbot or AI Front Desk typically takes 1 to 2 weeks, while larger custom builds or full store setups usually take 2 to 4 weeks.",
          "Always ask for a private preview link before launch so you can test every button, phone screen layout, and form notification yourself.",
        ],
      },
      {
        heading: "What to check before approving any website quote",
        paragraphs: [
          "A cheap build that loads slowly on cellular data or buries your contact options costs far more in missed calls than doing it cleanly once. Confirm ownership of your domain, code, and content in writing before work starts.",
        ],
      },
    ],
    checklistHeading: "7 questions to ask before hiring a Toronto web developer",
    checklistItems: [
      "Will I talk directly to the person actually building my website?",
      "Is every deliverable, timeline, and ongoing cost listed clearly in writing with no hidden fees?",
      "Do I own my domain name, website code, and lead data completely after launch?",
      "Will existing URLs be preserved or 301-redirected so I do not lose current Google rankings?",
      "Will I get a private staging link to test on my own phone before going live?",
      "How are form leads stored so an email glitch never loses a customer?",
      "What post-launch testing and support are included after go-live?",
    ],
    relatedService: {
      label: "Website development in Toronto",
      href: "/services/website-development",
    },
    relatedCaseStudy: {
      label: "Royal Twelve Limo case study",
      href: "/portfolio/royal-twelve-limo",
    },
  },
  {
    slug: "ai-receptionist-vs-answering-service",
    title: "AI receptionist vs answering service for small business",
    seoTitle: "AI Receptionist vs Answering Service Guide",
    seoDescription:
      "Plain-English comparison of voicemail, traditional answering services, and an AI Front Desk for GTA trades and small businesses — response speed, booking, and control.",
    keywords: [
      "AI receptionist vs answering service",
      "answering service for small business Toronto",
      "missed call text back vs answering service",
    ],
    publishedDate: "2026-12-20",
    updatedDate: "2026-12-20",
    readTime: "5 min read",
    category: "AI Front Desk",
    answerFirst:
      "A traditional answering service puts a live call-centre operator on the phone to take a name and message for callback, while an AI receptionist / AI Front Desk texts missed callers back within seconds from your own business number, answers routine website questions 24/7 from your real policies, and sends automatic Google review requests after completed jobs. Which model fits depends on whether your callers need live voice conversation immediately or fast text-based job capture without call-centre hold times.",
    sections: [
      {
        heading: "Why missed calls hurt local trades most",
        paragraphs: [
          "Research across home-service businesses shows companies miss roughly 14–27% of incoming calls (CallRail 2025 / Invoca research). For a GTA plumber under a sink, an HVAC tech in a mechanical room, or a chauffeur behind the wheel, missing a call is unavoidable — the real problem is silence after the ring stops.",
          "When a homeowner hears voicemail at 9 p.m., they rarely wait until tomorrow morning. They hit Back on Google and call the next business on the list.",
        ],
      },
      {
        heading: "Side-by-side comparison of the three models",
        paragraphs: [
          "Rather than comparing brand names, look at how the three operating models actually behave when a customer tries to reach you:",
        ],
        table: {
          caption: "Voicemail vs answering service vs AI Front Desk",
          headers: ["Area", "Voicemail", "Traditional answering service", "AI Front Desk"],
          rows: [
            [
              "Response speed",
              "Delayed until you listen to messages",
              "Answered live or after a brief hold queue",
              "Automatic SMS text-back in seconds from your own number",
            ],
            [
              "After-hours & weekends",
              "Takes a recording only",
              "Available, often billed with after-hours tiers",
              "24/7 SMS text-back and website chat built in",
            ],
            [
              "Capturing job details",
              "Callers often hang up or leave unclear audio",
              "Operator notes name, number, and brief reason",
              "Asks trade-specific questions (issue, city, timing) and logs cleanly to your sheet/CRM",
            ],
            [
              "Website visitors",
              "No coverage",
              "Usually phone-only",
              "24/7 website assistant grounded strictly in your services and policies",
            ],
            [
              "Google review follow-up",
              "None",
              "None",
              "Automatic polite Google review requests after completed jobs",
            ],
            [
              "Transparency & control",
              "Your own voice greeting",
              "External operators reading a script",
              "Identifies clearly as an AI assistant; anything sensitive hands over directly to you",
            ],
          ],
        },
      },
      {
        heading: "When an AI Front Desk fits better — and when it does not",
        paragraphs: [
          "An AI Front Desk works especially well for GTA home services (HVAC, plumbing, roofing, electrical, landscaping) and limousine companies where owners are physically working or driving and callers are happy to reply by text with their address, issue, or pickup details.",
          "If your business requires complex live phone triage on every call (for instance, medical emergencies or legal consultations), a dedicated human receptionist or live answering service remains essential — with AI chat and missed-call text-back serving only as a polite backup after hours.",
        ],
      },
      {
        heading: "How to keep AI communication honest and safe",
        paragraphs: [
          "Good automation never tricks a customer. Your assistant should always identify itself as an AI assistant, never invent prices or arrival guarantees, escalate safety concerns (such as gas smells or electrical hazards) immediately, and log every inquiry into a permanent record before notifying you.",
        ],
      },
    ],
    checklistHeading: "Checklist before choosing your call-handling setup",
    checklistItems: [
      "Does missed-call text-back go out from your own existing business phone number?",
      "Does the system save every lead to a sheet or CRM first so nothing gets lost in an inbox?",
      "Does the website assistant clearly identify itself as an AI, not a staff member?",
      "Are sensitive, safety, or pricing questions routed straight to you instead of guessed?",
      "Does it include post-job Google review requests without violating Google policy?",
      "Are setup scope, monthly management, and cancellation terms confirmed clearly in writing?",
    ],
    relatedService: {
      label: "AI Front Desk details & 60-day guarantee",
      href: "/ai-front-desk",
    },
    relatedCaseStudy: {
      label: "Tabreed HVAC platform case study",
      href: "/portfolio/tabreed-riyadh",
    },
  },
];

export const UPCOMING_GUIDE_TOPICS = [
  "What is missed-call text-back and why GTA contractors use it",
  "After-hours calls for plumbers and HVAC companies",
  "How limo companies get more quote requests from their website",
  "How to ask for Google reviews the right way (within policy)",
  "How much does an AI chatbot cost for a small business?",
  "Your website gets visits but no calls — 7 reasons",
  "Missed calls and new patients for dental clinics",
  "Website + AI Front Desk for roofing companies",
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return PUBLISHED_GUIDES.find((g) => g.slug === slug);
}
