export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  priceDependsOn: string;
  icon: string;
  badge: string;
  features: string[];
  useCases: string[];
  process: { step: string; title: string; desc: string }[];
  technologies: string[];
}

export interface ServiceSeoMeta {
  title: string;
  description: string;
  keywords: string[];
}

export interface ServiceLocalContent {
  heading: string;
  paragraphs: string[];
  proof?: { label: string; href: string }[];
  faqs: { question: string; answer: string }[];
}

const QUOTE_ANSWER =
  "Every project is quoted individually in writing after a short free discovery call — no public price list and no hidden fees. Price depends on the number of pages, features, and integrations you need.";

export const servicesData: ServiceItem[] = [
  {
    id: "website-development",
    slug: "website-development",
    title: "Website development in Toronto",
    tagline: "Websites built to turn local visitors into booked calls and quote requests",
    shortDescription:
      "Fast, mobile-first business websites built in Next.js or WordPress with clear quote forms and clean SEO foundations.",
    fullDescription:
      "A business website has one main job: help a visitor understand what you do and take the next step on their phone. I build fast, straightforward websites with clear service pages, simple quote request forms, and clean technical SEO — no agency layers or bloated templates.",
    priceDependsOn:
      "Number of pages, custom booking or quote forms, integrations (CRM, calendar, AI chat), and whether you already have copy and photos ready.",
    icon: "Code",
    badge: "Websites",
    features: [
      "Mobile-first layouts tested cleanly on phones and desktops",
      "Simple quote request and booking forms that send leads straight to you",
      "Clean technical SEO: titles, meta descriptions, canonicals, sitemap, and schema",
      "Fast page loads with compressed images and minimal scripts",
      "Direct integration with your AI Front Desk, calendar, or CRM",
      "Full ownership of your domain, code, and content at handover",
    ],
    useCases: [
      "Home-service contractors needing more booked calls and quote requests",
      "Chauffeur, limo, and transportation companies needing fleet and booking pages",
      "Clinics, local offices, and consultants replacing slow or outdated websites",
      "Growing businesses pairing a new site with missed-call text-back and AI chat",
    ],
    process: [
      { step: "1", title: "Free discovery call", desc: "Review your current site, services, areas, and how customers book today." },
      { step: "2", title: "Written proposal", desc: "Clear page map, features, timeline (typically 1–2 weeks for small business sites), and written quote." },
      { step: "3", title: "Build & staging review", desc: "Check the live preview link on your phone and desktop and request edits." },
      { step: "4", title: "Launch & support", desc: "Publish cleanly on your domain, test every form, and stay available for updates." },
    ],
    technologies: ["Next.js", "React", "TypeScript", "WordPress", "Supabase"],
  },
  {
    id: "wordpress-development",
    slug: "wordpress-development",
    title: "WordPress & WooCommerce development",
    tagline: "Clean WordPress websites your team can edit without plugin bloat",
    shortDescription:
      "Custom WordPress sites, WooCommerce stores, and speed cleanups engineered for simple editing and fast mobile loads.",
    fullDescription:
      "WordPress works well when your team wants to edit pages, add services, or run a WooCommerce store without touching code. I build lean WordPress setups without stacks of conflicting plugins, or clean up slow existing WordPress sites on your same domain.",
    priceDependsOn:
      "Page count, WooCommerce store setup or product volume, custom forms or integrations, and whether we are rebuilding or cleaning up an existing site.",
    icon: "Globe",
    badge: "WordPress",
    features: [
      "Lean custom themes or clean page-builder templates your staff can update",
      "WooCommerce store setup, checkout testing, and shipping/tax configuration",
      "Plugin cleanup, caching, image compression, and security hardening",
      "Mobile-first layouts built around clear quote forms and contact gates",
      "Technical SEO setup with clean URLs, sitemap, and schema",
      "Full admin handover and walkthrough so you own everything",
    ],
    useCases: [
      "Service businesses whose office staff update pages and seasonal offers",
      "Local shops selling physical products or gift cards through WooCommerce",
      "Existing WordPress owners fixing slow mobile load times or broken forms",
      "Redesigning an outdated site on the same domain without losing search rankings",
    ],
    process: [
      { step: "1", title: "Discovery & audit", desc: "Review your current WordPress setup, plugins, hosting, and business goals." },
      { step: "2", title: "Written proposal", desc: "Scope, timeline (typically 1–2 weeks for business sites, 2–4 weeks for larger stores), and quote in writing." },
      { step: "3", title: "Build & speed check", desc: "Build on a private staging link, compress images, and test mobile speed." },
      { step: "4", title: "Launch & handover", desc: "Publish safely with backups and show your team how to make day-to-day edits." },
    ],
    technologies: ["WordPress", "WooCommerce", "PHP", "MySQL"],
  },
  {
    id: "ai-chatbots",
    slug: "ai-chatbots",
    title: "AI chatbot development in Toronto",
    tagline: "24/7 website chat trained on your real services, areas, and policies",
    shortDescription:
      "Honest AI website assistants that answer customer questions from your real business information, qualify leads, and book calls.",
    fullDescription:
      "When visitors land on your website at 10 pm with a question, a trained AI assistant can answer immediately from your real services, service areas, and policies — then capture their name, trade need, and contact details for you. It clearly identifies itself as an assistant, never guesses prices, and hands anything sensitive straight to you.",
    priceDependsOn:
      "Number of services/documents to train on, qualification steps, CRM or calendar integrations, and whether it is standalone or part of a full AI Front Desk.",
    icon: "Bot",
    badge: "AI Chatbots",
    features: [
      "Grounded strictly in your approved services, service areas, and policies",
      "Identifies itself honestly as an AI assistant, never pretends to be staff",
      "Qualifies visitors with 2 short questions before handing off to you",
      "Sends captured leads straight to your CRM/sheet and email",
      "Never quotes prices or invents promises on your behalf",
      "Lazy-loaded widget that never slows down your website on mobile",
    ],
    useCases: [
      "Answering after-hours visitor questions on home-service and limo websites",
      "Qualifying incoming quote requests before they reach the business owner",
      "Answering common clinic, service-area, and booking-process questions",
      "Pairing website chat with missed-call text-back as an AI Front Desk",
    ],
    process: [
      { step: "1", title: "Knowledge & guardrails", desc: "Gather your real services, areas, FAQs, and topics that must go straight to you." },
      { step: "2", title: "Build & prompt testing", desc: "Train the assistant and test edge cases so it stays accurate and honest (typically 1–2 weeks)." },
      { step: "3", title: "Preview & tuning", desc: "Test live on a private staging link and refine tone and handover rules." },
      { step: "4", title: "Launch & monitoring", desc: "Add cleanly to your site and review real questions to keep answers sharp." },
    ],
    technologies: ["OpenAI", "Gemini", "Next.js", "Supabase", "PostgreSQL"],
  },
  {
    id: "ai-agents",
    slug: "ai-agents",
    title: "AI agent development in Toronto",
    tagline: "Practical AI assistants for repetitive office, intake, and routing tasks",
    shortDescription:
      "Structured AI agents that sort incoming requests, log lead details into your CRM, and draft follow-ups while keeping you in control.",
    fullDescription:
      "Busy owners lose hours every week copying details between forms, emails, spreadsheets, and calendars. I build focused AI agents with clear boundaries and human-in-the-loop checkpoints so routine intake and routing run smoothly without risking unchecked mistakes.",
    priceDependsOn:
      "Number of tools connected (CRM, email, calendar, sheets), approval rules, and testing complexity.",
    icon: "Cpu",
    badge: "AI Agents",
    features: [
      "Reads and categorizes incoming web, email, or chat inquiries",
      "Logs structured lead records into Google Sheets, Supabase, or your CRM",
      "Prepares clear summaries so you can reply to real buyers in minutes",
      "Strict scope limits and human approval for sensitive replies",
      "Clean error logging and fallback alerts so leads are never lost",
    ],
    useCases: [
      "Sorting urgent repair requests from general quote inquiries",
      "Capturing trip details for chauffeur and fleet dispatchers",
      "Drafting clear internal briefs from incoming contact forms",
      "Connecting website intake directly into booking calendars",
    ],
    process: [
      { step: "1", title: "Workflow review", desc: "Map the repetitive steps taking up your week and pick the highest-value task first." },
      { step: "2", title: "Written proposal", desc: "Clear boundaries, tool connections, timeline (1–2 weeks typical), and quote." },
      { step: "3", title: "Build & sandbox test", desc: "Run real test cases with safe fallbacks before turning anything live." },
      { step: "4", title: "Go-live & refinement", desc: "Monitor early runs and tighten prompts or routing rules." },
    ],
    technologies: ["OpenAI", "Gemini", "n8n", "Make", "Supabase", "TypeScript"],
  },
  {
    id: "ai-automation",
    slug: "ai-automation",
    title: "AI & workflow automation in Toronto",
    tagline: "Connect your forms, calendar, CRM, and follow-ups cleanly",
    shortDescription:
      "Practical automations for missed-call text-back, lead alerts, calendar reminders, CRM logging, and Google review requests.",
    fullDescription:
      "Most leads go cold because follow-up happens hours later. I connect the tools you already use — forms, email, Google Sheets, CRM, calendars, and SMS — so every lead is recorded first, you are notified within seconds, and routine reminders run reliably without manual copying.",
    priceDependsOn:
      "Number of connected tools, workflow steps, messaging rules, and ongoing monitoring needs.",
    icon: "Zap",
    badge: "Automation",
    features: [
      "Lead capture logged to a sheet or CRM before notifications go out",
      "Instant owner alerts by email and WhatsApp/SMS",
      "Automated calendar confirmations and appointment reminders",
      "Polite post-job Google review request sequences",
      "Clear fallback alerts if any third-party tool fails",
    ],
    useCases: [
      "Speed-to-lead notifications for GTA home-service contractors",
      "Post-job Google review requests for plumbers, HVAC, roofers, and limos",
      "Booking reminders and no-show reschedule messages",
      "Syncing website inquiries into Google Sheets or a CRM automatically",
    ],
    process: [
      { step: "1", title: "Audit current flow", desc: "Trace where leads enter today and where delays happen." },
      { step: "2", title: "Written plan", desc: "Clear workflow map, required accounts, timeline (1–2 weeks), and quote." },
      { step: "3", title: "Build & dry run", desc: "Test every trigger, fallback, and message wording with you." },
      { step: "4", title: "Launch & handover", desc: "Turn on live with clean documentation and support." },
    ],
    technologies: ["n8n", "Make", "Zapier", "Supabase", "Webhooks"],
  },
  {
    id: "seo-performance",
    slug: "seo-performance",
    title: "SEO & Google Business Profile in Toronto",
    tagline: "Clean technical SEO, service-area pages, and fast mobile speed",
    shortDescription:
      "Practical local SEO foundations for Toronto and GTA businesses — honest page structure, fast mobile loading, and Google Business Profile setup.",
    fullDescription:
      "Search visibility comes from clean fundamentals, not tricks or fake promises. I fix technical SEO issues, structure clear service and trade pages around what local buyers actually search, speed up mobile loading, and align your site with your Google Business Profile. Ranking takes time — I explain that honestly and never promise positions.",
    priceDependsOn:
      "Site size, number of service pages to improve or write, technical cleanup scope, and whether you want ongoing monthly updates.",
    icon: "Layers",
    badge: "Local SEO",
    features: [
      "Unique, clear title tags, meta descriptions, and single-H1 structure",
      "Clean canonical tags, XML sitemap, robots.txt, and Schema.org markup",
      "Core Web Vitals speed improvements and image compression",
      "Service and trade pages written for real buyers (no keyword stuffing)",
      "Google Business Profile alignment and review-link workflow",
      "GA4 conversion tracking so you measure real leads, not just clicks",
    ],
    useCases: [
      "Local GTA service companies whose sites do not show up for their trade",
      "Slow websites losing mobile visitors before the page finishes loading",
      "Site redesigns that must protect existing URLs and Search Console rankings",
      "Owners who want honest GA4 lead tracking instead of vanity reports",
    ],
    process: [
      { step: "1", title: "Technical audit", desc: "Check Search Console, indexing, speed, titles, links, and schema." },
      { step: "2", title: "Priority plan", desc: "Written proposal focusing on fixes that actually help buyers find and contact you." },
      { step: "3", title: "Implementation", desc: "Fix code, page copy, speed, internal linking, and tracking." },
      { step: "4", title: "Verify & monitor", desc: "Confirm indexing, sitemap health, and live lead events." },
    ],
    technologies: ["Next.js", "WordPress", "GA4", "Search Console", "Schema.org"],
  },
  {
    id: "ecommerce-solutions",
    slug: "ecommerce-solutions",
    title: "Shopify & e-commerce development in Toronto",
    tagline: "Clean online stores built for fast mobile browsing and checkout",
    shortDescription:
      "Shopify and WooCommerce stores structured for clear product pages, reliable checkout, and simple inventory management.",
    fullDescription:
      "An online store should make finding and buying a product effortless on a phone. I build and refine Shopify and WooCommerce storefronts with clean category navigation, compressed product photography, tested checkout flows, and order notifications.",
    priceDependsOn:
      "Platform (Shopify or WooCommerce), product catalog size, custom filters or shipping rules, and third-party app integrations.",
    icon: "ShoppingBag",
    badge: "E-commerce",
    features: [
      "Clean Shopify or WooCommerce storefront setup",
      "Mobile-first product pages with fast image loading",
      "Payment gateway, Canadian tax, and shipping rate configuration",
      "Order confirmation and customer email setup",
      "Clean SEO structure for product and collection pages",
    ],
    useCases: [
      "Local Toronto brands launching their first online store",
      "Existing Shopify stores cleaning up slow apps and cluttered layouts",
      "WordPress businesses adding a clean WooCommerce catalog",
    ],
    process: [
      { step: "1", title: "Catalog & checkout review", desc: "Confirm products, shipping regions, taxes, and payment setup." },
      { step: "2", title: "Written proposal", desc: "Clear deliverables, timeline (2–4 weeks typical), and written quote." },
      { step: "3", title: "Store build & test orders", desc: "Run real test checkouts on mobile and desktop before launch." },
      { step: "4", title: "Launch & training", desc: "Publish cleanly and show you how to add products and manage orders." },
    ],
    technologies: ["Shopify", "WooCommerce", "WordPress", "Next.js"],
  },
  {
    id: "custom-software-development",
    slug: "custom-software-development",
    title: "Custom web tools & portals",
    tagline: "Internal calculators, booking tools, and client portals built cleanly",
    shortDescription:
      "Custom web applications, quote calculators, and simple databases that replace messy spreadsheets.",
    fullDescription:
      "When off-the-shelf plugins get in the way, a focused custom web tool can simplify how your team takes bookings, tracks jobs, or quotes customers. Built with clean TypeScript, React, and PostgreSQL/Supabase.",
    priceDependsOn:
      "User roles, database complexity, external API integrations, and testing scope.",
    icon: "Terminal",
    badge: "Custom Tools",
    features: [
      "Custom quote calculators and multi-step booking flows",
      "Simple client or dispatcher portals with secure login",
      "PostgreSQL / Supabase database architecture and backups",
      "Clean REST APIs and webhook connections to existing tools",
    ],
    useCases: [
      "Service businesses replacing spreadsheet job tracking",
      "Custom interactive calculators and intake gates",
      "Lightweight client status portals and admin dashboards",
    ],
    process: [
      { step: "1", title: "Scope call", desc: "Define the exact workflow, user roles, and must-have features." },
      { step: "2", title: "Written specification", desc: "Clear milestone plan, timeline (typically 2–4 weeks), and written quote." },
      { step: "3", title: "Build & staging review", desc: "Test live in a private staging environment with real data." },
      { step: "4", title: "Launch & handover", desc: "Deploy cleanly with full repository ownership." },
    ],
    technologies: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL"],
  },
  {
    id: "digital-solutions",
    slug: "digital-solutions",
    title: "Digital systems & integrations",
    tagline: "Bringing your website, booking flow, and AI tools together",
    shortDescription:
      "End-to-end setup combining a clean business website, qualified booking gate, AI assistant, and local SEO foundation.",
    fullDescription:
      "Instead of hiring separate people for a website, a booking calendar, an AI chatbot, and local SEO, I connect the full lead path under one roof so every piece works smoothly together.",
    priceDependsOn:
      "Which pieces you need (website rebuild, AI Front Desk, booking setup, SEO cleanup) and how many existing tools we connect.",
    icon: "Layers",
    badge: "Full Setup",
    features: [
      "Unified website, booking gate, and AI assistant setup",
      "Lead storage to Google Sheet or CRM with instant alerts",
      "Clean analytics tracking for real inquiries and bookings",
      "Single point of contact directly with Faraz Ahmed",
    ],
    useCases: [
      "New businesses launching with a complete site and lead system",
      "Established trades modernizing an old website and adding missed-call text-back",
    ],
    process: [
      { step: "1", title: "Discovery call", desc: "Review what you already have and what needs to be connected." },
      { step: "2", title: "Written proposal", desc: "Clear scope, timeline (typically 2–4 weeks), and quote." },
      { step: "3", title: "Staged rollout", desc: "Review each part on a private link before going live." },
      { step: "4", title: "Launch & support", desc: "Full end-to-end testing and ongoing support options." },
    ],
    technologies: ["Next.js", "WordPress", "Supabase", "n8n", "GA4"],
  },
  {
    id: "video-editing",
    slug: "video-editing",
    title: "Video editing for Reels & Shorts",
    tagline: "Clean short-form editing, captions, and audio polish for business owners",
    shortDescription:
      "Instagram Reels, TikTok, and YouTube Shorts edited with clean pacing, clear captions, and crisp audio.",
    fullDescription:
      "Short-form video helps local business owners build trust before a customer ever calls. I edit raw phone clips into clean Reels, TikToks, and Shorts with readable captions, cleaned audio, and tight pacing.",
    priceDependsOn:
      "Video length, number of clips per month, caption styling, and turnaround requirements.",
    icon: "Film",
    badge: "Video Editing",
    features: [
      "Tight pacing that removes dead air and rambling pauses",
      "Readable on-screen captions for silent mobile viewing",
      "Audio cleanup for background noise and uneven volume",
      "Vertical 9:16 exports ready for Reels, TikTok, and Shorts",
    ],
    useCases: [
      "Founders and contractors sharing job walkthroughs and tips",
      "Short-form client showcases and service explainers",
    ],
    process: [
      { step: "1", title: "Share raw clips", desc: "Send phone recordings and a quick note on the goal." },
      { step: "2", title: "Written quote", desc: "Confirm deliverables, turnaround, and quote in writing." },
      { step: "3", title: "Edit & review", desc: "Review the cut and request any caption or pacing tweaks." },
      { step: "4", title: "Final delivery", desc: "Receive ready-to-post exports." },
    ],
    technologies: ["Short-Form Editing", "Captions", "Audio Cleanup"],
  },
];

export const serviceSeo: Record<string, ServiceSeoMeta> = {
  "website-development": {
    title: "Website Development Toronto & GTA",
    description:
      "Professional business websites built for Toronto and GTA companies with mobile-friendly design, clear enquiries and practical integrations.",
    keywords: [
      "website development Toronto",
      "web design Toronto",
      "small business website Toronto",
      "website redesign Toronto",
    ],
  },
  "wordpress-development": {
    title: "WordPress Developer Toronto",
    description:
      "Toronto WordPress and WooCommerce developer building fast, easy-to-edit business websites without plugin bloat. Clear written quotes — book a free call.",
    keywords: ["WordPress developer Toronto", "WooCommerce developer Toronto"],
  },
  "ai-chatbots": {
    title: "AI Chatbot Development Toronto",
    description:
      "Custom AI chatbot development for Toronto and GTA small businesses. Answer website questions 24/7 from your real services and capture qualified enquiries.",
    keywords: [
      "AI chatbot development Toronto",
      "AI chatbot development Toronto small business",
      "business AI chatbot Toronto",
    ],
  },
  "ai-agents": {
    title: "AI Agent Development & Automation Toronto",
    description:
      "Practical AI agents for Toronto and GTA businesses that sort customer enquiries, draft email replies for review and log leads reliably into your workflow.",
    keywords: ["AI agent developer Toronto", "AI agents for small business Toronto"],
  },
  "ai-automation": {
    title: "AI Automation Toronto",
    description:
      "AI automation in Toronto for missed-call text-back, lead notifications, CRM sync, and Google review requests. Quoted clearly in writing.",
    keywords: ["AI automation Toronto", "business workflow automation Toronto"],
  },
  "seo-performance": {
    title: "SEO Services Toronto & Local SEO",
    description:
      "Technical SEO, local service pages, fast mobile loading, and Google Business Profile alignment in Toronto & the GTA. Honest work, no fake promises.",
    keywords: [
      "SEO Toronto",
      "SEO services Toronto",
      "local SEO Toronto",
      "Google Business Profile optimization",
    ],
  },
  "ecommerce-solutions": {
    title: "Shopify Developer Toronto",
    description:
      "Shopify and WooCommerce store development in Toronto focused on fast mobile browsing, clean product pages, and tested checkout. Book a free call.",
    keywords: ["Shopify developer Toronto", "e-commerce website Toronto"],
  },
  "custom-software-development": {
    title: "Custom Web Tools & Portals Toronto",
    description:
      "Custom quote calculators, booking flows, and lightweight business portals built in Toronto with Next.js, TypeScript, and Supabase.",
    keywords: ["custom web tools Toronto", "booking portal developer Toronto"],
  },
  "digital-solutions": {
    title: "Website & Systems Integration Toronto",
    description:
      "Connect your business website, booking calendar, CRM, and third-party APIs into one reliable setup built directly by Faraz Ahmed in Toronto. Clear written quote.",
    keywords: ["website integrations Toronto", "business systems integration Toronto"],
  },
  "video-editing": {
    title: "Video Editor Toronto — Reels & Shorts",
    description:
      "Short-form video editing in Toronto for Instagram Reels, TikTok, and YouTube Shorts with clean captions and clear audio. Book a free call.",
    keywords: ["video editor Toronto", "Reels editing Toronto"],
  },
};

export const serviceRelatedSlugs: Record<string, string[]> = {
  "website-development": ["wordpress-development", "seo-performance", "ai-chatbots"],
  "wordpress-development": ["website-development", "ecommerce-solutions", "seo-performance"],
  "ai-chatbots": ["ai-agents", "ai-automation", "website-development"],
  "ai-automation": ["ai-agents", "ai-chatbots", "seo-performance"],
  "digital-solutions": ["website-development", "ai-automation", "seo-performance"],
  "seo-performance": ["website-development", "wordpress-development", "ai-chatbots"],
  "ai-agents": ["ai-automation", "ai-chatbots", "website-development"],
  "ecommerce-solutions": ["wordpress-development", "seo-performance", "website-development"],
  "custom-software-development": ["website-development", "ai-agents", "ai-automation"],
  "video-editing": ["website-development", "seo-performance", "ai-chatbots"],
};

export const serviceLocalContent: Record<string, ServiceLocalContent> = {
  "website-development": {
    heading: "Website design and development for Toronto & GTA businesses",
    paragraphs: [
      "AI by Faraz is a one-person Toronto studio run by Faraz Ahmed (2+ years building websites and practical AI systems). The same person who listens on your discovery call writes the code, tests mobile forms, and launches your site.",
      "For local businesses across Toronto, Mississauga, Brampton, Vaughan, Markham, and Oakville, most first visits happen on a phone. Every build focuses on clear headlines, fast mobile loading, clean service pages, and a direct booking or quote flow.",
      "Typical timelines are 1 to 2 weeks for a focused small-business website and 2 to 4 weeks for larger builds — always reviewed on a private staging link before going live on your domain.",
    ],
    proof: [
      { label: "Elite Class Limo — case study", href: "/portfolio/elite-class-limo" },
      { label: "Royal Twelve Limo — case study", href: "/portfolio/royal-twelve-limo" },
      { label: "STN Trucking Ltd. — case study", href: "/portfolio/stn-trucking-ltd" },
      { label: "Toronto small business website cost guide", href: "/guides/small-business-website-cost-toronto" },
    ],
    faqs: [
      { question: "How much does a website cost in Toronto?", answer: QUOTE_ANSWER },
      {
        question: "Should my site use Next.js or WordPress?",
        answer:
          "WordPress fits well when your staff want to edit pages and posts directly. Next.js fits best for custom quote flows, calculators, and fast multi-page sites. I build with both and recommend the simpler fit on our call.",
      },
      {
        question: "How long does a website build take?",
        answer:
          "A landing page or focused small-business site typically takes 1 to 2 weeks. Larger sites with custom booking or integrations typically take 2 to 4 weeks.",
      },
      {
        question: "Can you redesign my existing site without losing Google rankings?",
        answer:
          "Yes. Every existing URL is preserved or redirected with a permanent 301, and titles, canonicals, sitemaps, and Search Console verification are kept intact.",
      },
    ],
  },
  "wordpress-development": {
    heading: "WordPress development in Toronto & the GTA",
    paragraphs: [
      "Many business WordPress sites slow down after years of stacked plugins and heavy themes. I build clean WordPress and WooCommerce sites designed to load quickly on mobile and stay simple for your team to update.",
      "Before launch, every form, checkout step, and mobile screen size is tested on a private preview link, and you receive full administrator ownership at handover.",
    ],
    proof: [
      { label: "Elite Class Limo — WordPress case study", href: "/portfolio/elite-class-limo" },
      { label: "Toronto website cost guide", href: "/guides/small-business-website-cost-toronto" },
    ],
    faqs: [
      { question: "How much does a WordPress website cost?", answer: QUOTE_ANSWER },
      {
        question: "Will I be able to edit text and photos myself?",
        answer:
          "Yes. Every WordPress project includes full admin handover and a short walkthrough so you can edit text, photos, and pages independently.",
      },
      {
        question: "Can you fix or speed up my existing WordPress site?",
        answer:
          "Yes. I audit plugins, images, theme weight, and caching, then clean up bottlenecks on your existing domain.",
      },
    ],
  },
  "ai-chatbots": {
    heading: "AI chatbot development for Toronto small businesses",
    paragraphs: [
      "An AI chatbot is only helpful when it gives accurate answers and respects your customer. Every assistant I build is trained strictly on your real services, service areas, hours, and policies — and clearly identifies itself as an AI assistant, never as you or your staff.",
      "It answers routine questions 24/7, asks two short qualifying questions, captures the visitor's contact details, and sends anything sensitive straight to you. For contractors and limo operators, it also pairs directly with missed-call text-back as part of an AI Front Desk.",
    ],
    proof: [
      { label: "Royal Twelve Limo — AI concierge case study", href: "/portfolio/royal-twelve-limo" },
      { label: "AI receptionist vs answering service guide", href: "/guides/ai-receptionist-vs-answering-service" },
      { label: "See the full AI Front Desk offer", href: "/ai-front-desk" },
    ],
    faqs: [
      { question: "How much does an AI chatbot cost for a small business?", answer: QUOTE_ANSWER },
      {
        question: "Will the chatbot pretend to be me or make up prices?",
        answer:
          "No. It identifies itself as an AI assistant, never quotes unapproved prices or promises, and hands sensitive or custom questions directly to you.",
      },
      {
        question: "How long does it take to launch a website chatbot?",
        answer: "Typically 1 to 2 weeks from collecting your approved answers to live testing on your site.",
      },
      {
        question: "Will the chat widget slow down my website?",
        answer:
          "No. The widget is lazy-loaded after first paint and never auto-opens, keeping mobile load times fast.",
      },
    ],
  },
  "ai-agents": {
    heading: "Practical AI agents for GTA businesses",
    paragraphs: [
      "Rather than hype, my focus is simple: take repetitive intake, sorting, and data-entry work off your plate with strict guardrails so you remain in control of customer communication.",
    ],
    proof: [
      { label: "AI receptionist vs answering service guide", href: "/guides/ai-receptionist-vs-answering-service" },
      { label: "Explore AI Front Desk", href: "/ai-front-desk" },
      { label: "See client work", href: "/portfolio" },
    ],
    faqs: [
      { question: "How much does an AI agent cost?", answer: QUOTE_ANSWER },
      {
        question: "What happens if the agent encounters an unusual request?",
        answer:
          "Unusual or sensitive requests are flagged and sent straight to you with the full context rather than guessing.",
      },
    ],
  },
  "ai-automation": {
    heading: "Workflow and lead automation in Toronto",
    paragraphs: [
      "Speed matters when a homeowner or executive submits an inquiry. I connect your forms, sheets/CRM, email, calendar, and missed-call text-back so leads are stored reliably first and notifications reach you in minutes.",
    ],
    proof: [
      { label: "See AI Front Desk", href: "/ai-front-desk" },
      { label: "See client work", href: "/portfolio" },
    ],
    faqs: [
      { question: "How much does automation setup cost?", answer: QUOTE_ANSWER },
      {
        question: "Which tools can you connect?",
        answer:
          "Common connections include n8n, Make, Zapier, Google Sheets, Supabase, email providers, and Cal.com or Calendly.",
      },
    ],
  },
  "seo-performance": {
    heading: "Honest local SEO for Toronto & GTA trades",
    paragraphs: [
      "Good local SEO makes it clear to Google and real customers what you do, where you serve, and how to contact you — backed by fast mobile loading and real Google reviews on your Business Profile.",
      "I never promise specific Google rankings. Instead, I build the clean technical structure, trade pages, and tracking that give your site a solid foundation.",
    ],
    proof: [{ label: "See live client websites", href: "/portfolio" }],
    faqs: [
      { question: "Do you guarantee #1 rankings on Google?", answer: "No. Anyone promising guaranteed rankings is not being honest. I build clean technical SEO, trade pages, and fast mobile speed, and measure real inquiries in GA4." },
      { question: "How is SEO priced?", answer: QUOTE_ANSWER },
    ],
  },
  "ecommerce-solutions": {
    heading: "Shopify & WooCommerce stores in Toronto",
    paragraphs: [
      "Clean category layouts, compressed product images, and tested Canadian checkout flows so shoppers can buy on a phone without friction.",
    ],
    proof: [{ label: "See client work", href: "/portfolio" }],
    faqs: [{ question: "How much does an e-commerce store cost?", answer: QUOTE_ANSWER }],
  },
  "custom-software-development": {
    heading: "Focused custom web tools for service businesses",
    paragraphs: [
      "When a spreadsheet or off-the-shelf plugin slows your team down, a small custom booking tool, calculator, or portal can save hours every week.",
    ],
    proof: [{ label: "See client work", href: "/portfolio" }],
    faqs: [{ question: "How is custom development quoted?", answer: QUOTE_ANSWER }],
  },
  "digital-solutions": {
    heading: "Connected website & AI systems in Toronto",
    paragraphs: [
      "Combine a clean website, qualified booking form, AI assistant, and missed-call text-back in one cohesive setup built directly by Faraz Ahmed.",
    ],
    proof: [
      { label: "See AI Front Desk", href: "/ai-front-desk" },
      { label: "See client work", href: "/portfolio" },
    ],
    faqs: [{ question: "How is a combined setup quoted?", answer: QUOTE_ANSWER }],
  },
  "video-editing": {
    heading: "Short-form video editing in Toronto",
    paragraphs: [
      "Clean editing for Instagram Reels, TikTok, and YouTube Shorts with readable captions and clear audio.",
    ],
    proof: [{ label: "Watch samples on /video-editing", href: "/video-editing" }],
    faqs: [{ question: "How is video editing priced?", answer: QUOTE_ANSWER }],
  },
};
