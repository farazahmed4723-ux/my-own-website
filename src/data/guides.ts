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

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface GuideReference {
  label: string;
  url: string;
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
  authorLabel?: string;
  answerFirst: string;
  sections: GuideSection[];
  checklistHeading: string;
  checklistItems: string[];
  faqs?: GuideFaq[];
  references?: GuideReference[];
  relatedService: { label: string; href: string };
  relatedIndustry: { label: string; href: string };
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
    relatedIndustry: {
      label: "Trucking & commercial fleet websites",
      href: "/industries/trucking",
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
    relatedIndustry: {
      label: "AI receptionist for HVAC companies",
      href: "/industries/hvac",
    },
    relatedCaseStudy: {
      label: "Tabreed HVAC platform case study",
      href: "/portfolio/tabreed-riyadh",
    },
  },
  {
    slug: "what-is-missed-call-text-back",
    title: "What Is Missed-Call Text-Back and How Does It Work?",
    seoTitle: "What Is Missed-Call Text-Back & How It Works",
    seoDescription:
      "Plain-English guide to missed-call text-back for Toronto and GTA small businesses: how instant SMS follow-up works, what it cannot replace, and setup essentials.",
    keywords: [
      "missed call text back service",
      "what is missed call text back",
      "automated missed call response Toronto",
    ],
    publishedDate: "2026-12-23",
    updatedDate: "2026-12-23",
    readTime: "5 min read",
    category: "AI Front Desk",
    authorLabel: "AI by Faraz Editorial Guide · Pending owner review",
    answerFirst:
      "Missed-call text-back is an automated SMS workflow that sends a short, helpful text message from your business phone number within seconds whenever an incoming call goes unanswered. Instead of forcing a busy caller to leave a voicemail — or dial the next business on Google — it opens a two-way text thread that captures their name, location, and what they need so you can follow up with full context.",
    sections: [
      {
        heading: "Why missed calls rarely turn into voicemails anymore",
        paragraphs: [
          "Most GTA homeowners, shippers, and travellers searching on a phone have three or four Google listings open at once. When a call rings out while you are on a job site, driving a client, or meeting another customer, most callers do not want to recite their address into voicemail and hope for a callback hours later.",
          "An immediate text from the same number they just dialled keeps the conversation alive without interrupting the work in front of you. Callers are far more willing to reply with a quick sentence by SMS than to wait on hold or leave a detailed voice recording.",
        ],
      },
      {
        heading: "How missed-call text-back works step by step",
        paragraphs: [
          "A well-configured setup runs cleanly alongside your existing business phone number and requires zero app downloads for the caller:",
        ],
        table: {
          caption: "Four steps in a missed-call text-back workflow",
          headers: ["Step", "What happens", "Who stays in control"],
          rows: [
            [
              "1. Missed call detected",
              "Your line rings unanswered or goes to voicemail after your set number of rings.",
              "You still answer calls live whenever you are free.",
            ],
            [
              "2. Instant SMS sent",
              "Within seconds, a calm text goes out from your business number acknowledging the missed call and asking how to help.",
              "Wording is written and approved by you in advance.",
            ],
            [
              "3. Two-way qualification",
              "If the caller replies, a brief follow-up gathers essentials (service needed, GTA city or postal area, preferred callback time).",
              "The assistant identifies itself honestly and never guesses prices.",
            ],
            [
              "4. Durable log & owner alert",
              "The enquiry is saved first to your sheet or CRM, then sent to you as a concise summary.",
              "You decide when to call back, quote, or confirm an appointment.",
            ],
          ],
        },
      },
      {
        heading: "What missed-call text-back does — and what it does not do",
        paragraphs: [
          "It is important to separate automated SMS text-back and website chat from live AI voice answering. Missed-call text-back does not hold a spoken phone conversation with callers; it responds by text message after a call is missed, and pairs naturally with 24/7 website chat.",
          "Because SMS cannot handle active safety emergencies on its own, any urgent hazard wording (such as gas smells, electrical sparks, or medical emergencies) should instruct the caller to contact emergency services immediately and flag the owner right away.",
        ],
      },
      {
        heading: "Canadian privacy, CASL, and honesty essentials",
        paragraphs: [
          "For Canadian small businesses, automated text-back should stick strictly to responding to the customer's direct inbound enquiry rather than adding callers to promotional SMS blasts without express consent. Keep messages plain, identify automated replies honestly, and honour STOP/opt-out replies automatically.",
        ],
      },
    ],
    checklistHeading: "Checklist before turning on missed-call text-back",
    checklistItems: [
      "Confirm whether your current business phone provider supports SMS routing or call-status triggers.",
      "Approve short, natural message wording that sounds like your business — not a generic marketing script.",
      "Set clear guardrails so the assistant never quotes unapproved prices or confirms booked slots automatically.",
      "Ensure every reply logs to a durable sheet or CRM before owner alerts go out.",
      "Configure separate rules for emergency keywords and automatic opt-out handling.",
    ],
    faqs: [
      {
        question: "Do I need a brand-new phone number to use missed-call text-back?",
        answer:
          "Usually no. Before recommending a setup, we check your current carrier or VoIP provider so text-back connects cleanly with your existing business number wherever supported.",
      },
      {
        question: "What if the caller dialled from a landline that cannot receive SMS?",
        answer:
          "SMS delivery only works for mobile numbers. Landline callers still reach your normal voicemail greeting, and the missed call remains logged so you can call back.",
      },
      {
        question: "Does missed-call text-back send promotional messages to callers?",
        answer:
          "No. A clean operational setup only replies to the customer's inbound enquiry and never adds callers to marketing lists without separate affirmative opt-in.",
      },
    ],
    references: [
      {
        label: "CRTC — Canada's Anti-Spam Legislation (CASL) overview",
        url: "https://crtc.gc.ca/eng/internet/anti.htm",
      },
      {
        label: "Office of the Privacy Commissioner of Canada — PIPEDA guidance",
        url: "https://www.priv.gc.ca/en/privacy-topics/privacy-laws-in-canada/the-personal-information-protection-and-electronic-documents-act-pipeda/",
      },
    ],
    relatedService: {
      label: "AI Front Desk & missed-call text-back",
      href: "/ai-front-desk",
    },
    relatedIndustry: {
      label: "AI Front Desk for plumbers",
      href: "/industries/plumbing",
    },
    relatedCaseStudy: {
      label: "Royal Twelve Limo case study",
      href: "/portfolio/royal-twelve-limo",
    },
  },
  {
    slug: "after-hours-calls-hvac-plumbing",
    title: "How HVAC and Plumbing Companies Can Handle After-Hours Calls",
    seoTitle: "After-Hours Calls for HVAC & Plumbing Companies",
    seoDescription:
      "Practical guide for GTA HVAC and plumbing owners on capturing evening and weekend calls without burning out technicians — triage rules, SMS text-back, and safety handoffs.",
    keywords: [
      "after hours calls HVAC plumbing",
      "HVAC answering service Toronto",
      "missed call text back plumber GTA",
    ],
    publishedDate: "2026-12-23",
    updatedDate: "2026-12-23",
    readTime: "6 min read",
    category: "Home Services",
    authorLabel: "AI by Faraz Editorial Guide · Pending owner review",
    answerFirst:
      "HVAC and plumbing companies can handle after-hours calls cleanly without keeping an owner glued to the phone all night by combining three layers: clear on-call triage rules separating true emergencies from next-morning requests, automatic missed-call text-back that collects the issue and GTA neighbourhood within seconds, and a structured morning callback queue so the first dispatcher on shift replies with complete job context.",
    sections: [
      {
        heading: "Why after-hours calls matter disproportionately in GTA trades",
        paragraphs: [
          "Furnaces rarely fail at 2 p.m. on a mild Tuesday — they fail at 10 p.m. during a January cold snap in Scarborough, Mississauga, or Vaughan. Basement drains back up on Sunday evenings when families are home.",
          "Most small HVAC and plumbing teams cannot justify staffing a 24-hour internal dispatch desk. Yet leaving the line on plain voicemail means urgent homeowners keep calling competitors until someone acknowledges them.",
        ],
      },
      {
        heading: "Comparing three after-hours call setups for contractors",
        paragraphs: [
          "Before picking a tool, compare how each operational approach handles both urgent emergencies and routine next-day quotes:",
        ],
        table: {
          caption: "After-hours call handling options for HVAC and plumbing businesses",
          headers: ["Approach", "Strengths", "Trade-offs to plan for"],
          rows: [
            [
              "Standard voicemail",
              "Zero extra software cost.",
              "High hang-up rate; vague messages without postal area or equipment details.",
            ],
            [
              "Live 24/7 answering service",
              "Human voice picks up live calls immediately.",
              "Per-minute or tiered after-hours fees; external agents rarely know trade-specific boundaries.",
            ],
            [
              "Missed-call text-back + 24/7 web chat",
              "Instant SMS from your number, structured issue & city intake, clean morning callback queue.",
              "Text/chat workflow rather than live voice; still needs clear on-call escalation if you offer 24/7 emergency dispatch.",
            ],
          ],
        },
      },
      {
        heading: "Separating true emergencies from next-morning service calls",
        paragraphs: [
          "Not every 9 p.m. enquiry requires waking up a technician. A simple two-question intake helps sort callers immediately:",
        ],
        bullets: [
          "Safety hazards (gas smell, carbon monoxide alarm, active electrical hazard): instruct the homeowner to leave the premises and call 911 or their gas utility immediately — never let automated chat give DIY repair advice.",
          "Active property damage (burst supply line, overflowing main drain, no heat in sub-zero weather): route an immediate high-priority alert to your on-call technician if you run emergency shifts, or clearly state your earliest morning window if you do not.",
          "Routine repairs & replacement quotes (annual furnace tune-up, dripping faucet, AC estimate): log name, neighbourhood, equipment note, and preferred morning callback slot cleanly so your team starts the day organized.",
        ],
      },
      {
        heading: "Turning missed evening enquiries into booked morning jobs",
        paragraphs: [
          "When your office opens at 7:30 a.m., speed and clarity win the job. Having every overnight text and website enquiry logged in one sheet or CRM with the homeowner's neighbourhood, symptom, and callback preference removes five minutes of guesswork per call — and makes it obvious which calls fall outside your GTA service radius.",
        ],
      },
    ],
    checklistHeading: "After-hours setup checklist for HVAC and plumbing owners",
    checklistItems: [
      "Decide honestly whether you dispatch overnight emergencies or book first-thing morning slots, and state that clearly in your reply wording.",
      "Add non-negotiable safety instructions for gas odours, CO alarms, and flooding.",
      "Capture postal area or GTA municipality up front so technicians do not waste morning callbacks outside your coverage zone.",
      "Store every overnight enquiry in a durable CRM or sheet before morning notifications go out.",
      "Pair your phone follow-up with a fast mobile website so late-night searchers can also submit requests cleanly without calling.",
    ],
    faqs: [
      {
        question: "Will automated text-back promise an arrival time or repair price at night?",
        answer:
          "No. A properly bounded assistant never quotes diagnostic or repair prices and never promises a confirmed dispatch window without owner or dispatcher approval.",
      },
      {
        question: "Can we use different after-hours rules for winter heating season vs summer?",
        answer:
          "Yes. Message prompts and priority keywords can be updated seasonally — for example, highlighting no-heat calls in winter and AC breakdowns in July and August.",
      },
      {
        question: "What if we do not offer 24/7 emergency dispatch?",
        answer:
          "Being transparent works well: the text-back lets the homeowner know your team is off shift, captures their issue and neighbourhood immediately, and confirms when callbacks begin the next morning.",
      },
    ],
    relatedService: {
      label: "AI Front Desk for GTA contractors",
      href: "/ai-front-desk",
    },
    relatedIndustry: {
      label: "AI receptionist for HVAC & plumbing",
      href: "/industries/hvac",
    },
    relatedCaseStudy: {
      label: "Tabreed HVAC service platform case study",
      href: "/portfolio/tabreed-riyadh",
    },
  },
];

export function getGuideBySlug(slug: string): GuideArticle | undefined {
  return PUBLISHED_GUIDES.find((g) => g.slug === slug);
}
