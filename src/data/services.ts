export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  badge: string;
  features: string[];
  useCases: string[];
  process: { step: string; title: string; desc: string }[];
  technologies: string[];
}

export const servicesData: ServiceItem[] = [
  {
    id: "website-development",
    slug: "website-development",
    title: "Freelance Full Stack Development",
    tagline: "High-Performance Modern Web Platforms & Clean APIs",
    shortDescription:
      "Custom, scalable web applications built with React, Vite, Node.js, and TypeScript. Lightning-fast performance and clean APIs.",
    fullDescription:
      "Your web application is the core of your digital identity. Faraz engineers high-speed, modern responsive web applications with modular TypeScript architecture, clean REST/GraphQL APIs, seamless database integrations, and sub-second Core Web Vitals performance.",
    icon: "Code",
    badge: "Core Engineering",
    features: [
      "Custom Next.js App Router and React web application architecture",
      "Type-safe backend API endpoints and microservices",
      "Pixel-perfect responsive design across mobile, tablet, and desktop",
      "Performance optimization achieving sub-second load times",
      "Technical SEO foundation: Schema markup, sitemaps, Open Graph",
      "Clean, scalable, maintainable codebase engineered for production",
    ],
    useCases: [
      "Modern SaaS web platforms and customer portals",
      "High-converting landing pages for marketing campaigns and launches",
      "Custom business web applications replacing spreadsheets",
      "Digital booking platforms and quotation calculation engines",
    ],
    process: [
      { step: "01", title: "Discovery & Structure", desc: "Defining goals, technical specifications, database schema, and API contracts." },
      { step: "02", title: "Wireframes & UI Polish", desc: "Creating modern responsive layouts, dark/light themes, and motion states." },
      { step: "03", title: "Full Stack Build", desc: "Writing clean TypeScript, modular React components, and secure backend endpoints." },
      { step: "04", title: "QA & Deployment", desc: "Cross-browser verification, Lighthouse benchmarking, and production deployment." },
    ],
    technologies: ["React", "TypeScript", "Next.js", "Node.js", "Tailwind CSS", "PostgreSQL", "Supabase"],
  },
  {
    id: "wordpress-development",
    slug: "wordpress-development",
    title: "WordPress Website Development",
    tagline: "Custom Themes, WooCommerce & 90+ PageSpeed Engineering",
    shortDescription:
      "Custom theme development, Elementor & Bricks setups, WooCommerce store scaling, and PageSpeed optimization to green 90+ scores.",
    fullDescription:
      "Over the past 2+ years, Faraz has engineered custom WordPress solutions for businesses in Canada and abroad. From bespoke lightweight themes without bloated plugins to complex WooCommerce stores and Bricks/Elementor builds, you get pixel-perfect design combined with enterprise-grade caching, security, and sub-second load times.",
    icon: "Globe",
    badge: "WordPress Specialist",
    features: [
      "Custom WordPress theme engineering built from scratch (zero bloat)",
      "Elementor Pro & Bricks Builder advanced dynamic templates",
      "WooCommerce online store setup, product filters, and payment gateways",
      "Core Web Vitals & PageSpeed optimization reaching green 90+ scores",
      "Enterprise security hardening, SSL setup, and automated daily backups",
      "Seamless migration, custom post types, and ACF Pro integrations",
    ],
    useCases: [
      "Corporate business websites for consultancies, agencies, and clinics",
      "WooCommerce online stores selling physical and digital products",
      "Content-rich media platforms, blogs, and international directories",
      "Custom booking, appointment scheduling, and quotation forms",
    ],
    process: [
      { step: "01", title: "Architecture Plan", desc: "Auditing requirements, plugin footprint, and server hosting environment." },
      { step: "02", title: "Design & Template Build", desc: "Crafting customized WordPress layouts tailored to your exact brand." },
      { step: "03", title: "Speed & Security Hardening", desc: "Configuring Redis object caching, Cloudflare CDN, and security protocols." },
      { step: "04", title: "Handover & Training", desc: "Complete admin dashboard handover with easy client editing capabilities." },
    ],
    technologies: ["WordPress", "WooCommerce", "PHP", "Elementor Pro", "Bricks Builder", "ACF Pro", "MySQL"],
  },
  {
    id: "ai-chatbots",
    slug: "ai-chatbots",
    title: "AI Chatbot Development",
    tagline: "24/7 Context-Aware Conversational AI Assistants & Lead Capturing",
    shortDescription:
      "Custom conversational AI bots trained securely on your internal documentation, PDFs, or website using RAG and Gemini/OpenAI models.",
    fullDescription:
      "Deliver instant, accurate, and context-aware responses to prospective clients 24/7. Faraz builds intelligent chatbots powered by modern LLMs (Gemini, OpenAI) and Retrieval-Augmented Generation (RAG), strictly trained on your business documentation, services, and pricing without hallucinating.",
    icon: "Bot",
    badge: "Conversational AI",
    features: [
      "Secure knowledge ingestion from PDFs, websites, Notion, and databases",
      "Multi-channel deployment: Website widget, WhatsApp, and Telegram",
      "Automated lead qualification and direct calendar booking integration",
      "Strict hallucination guardrails and fallback escalation to human staff",
      "Conversation logging, sentiment analysis, and topic clustering",
      "Custom drawer UI matching your website branding with smooth animations",
    ],
    useCases: [
      "Answering prospective client inquiries on pricing, timeline, and booking 24/7",
      "Qualifying incoming leads and routing high-value prospects to WhatsApp",
      "Tier-1 customer support handling common troubleshooting questions",
      "E-commerce product recommendation assistants guiding buyers to checkout",
    ],
    process: [
      { step: "01", title: "Knowledge Ingestion", desc: "Structuring FAQs, service catalogs, company policies, and documentation." },
      { step: "02", title: "RAG & Guardrail Config", desc: "Setting up vector embeddings, system prompts, and strict boundary rules." },
      { step: "03", title: "UI Integration", desc: "Embedding a responsive, branded floating chat drawer into your website." },
      { step: "04", title: "Monitoring & Tuning", desc: "Reviewing real conversation logs and refining prompt responses." },
    ],
    technologies: ["Gemini API", "OpenAI API", "LangChain", "Vector DBs", "Next.js", "WhatsApp Business API"],
  },
  {
    id: "ai-automation",
    slug: "ai-automation",
    title: "AI Automation Expert",
    tagline: "Self-Operating Business Pipelines & Zero-Manual-Entry Workflows",
    shortDescription:
      "End-to-end Make.com, n8n, and Zapier pipelines that eliminate manual data entry, automate lead scoring, and sync CRMs effortlessly.",
    fullDescription:
      "Eliminate repetitive administrative tasks and stitch together your software ecosystem into self-operating pipelines. Faraz builds robust, fail-safe automation workflows using n8n, Make.com, and Zapier that connect your lead capture forms, CRM, email campaigns, invoicing, and messaging apps.",
    icon: "Cpu",
    badge: "Process Automation",
    features: [
      "No-code & code-level automation pipelines (n8n, Make.com, Zapier)",
      "Instant lead capture, AI scoring, and multi-channel notification dispatch",
      "AI document, invoice, and PDF contract parsing into spreadsheets",
      "Bidirectional CRM synchronization (HubSpot, Notion, Airtable, Google Sheets)",
      "Automated WhatsApp & Email customer onboarding sequences",
      "Error handling, webhooks, retry logic, and transaction safeguards",
    ],
    useCases: [
      "Capturing leads from web forms and instantly notifying your team on WhatsApp",
      "Auto-parsing client PDFs and generating structured invoicing data",
      "Syncing Stripe payment events with CRM records and access provisioning",
      "Automating repetitive client reporting and scheduled email summaries",
    ],
    process: [
      { step: "01", title: "Process Audit", desc: "Identifying time-draining manual tasks and architecting automated workflows." },
      { step: "02", title: "Pipeline Engineering", desc: "Configuring API triggers, data transformation nodes, and AI filters." },
      { step: "03", title: "Staging Stress Test", desc: "Simulating edge cases, invalid inputs, and error recovery routes." },
      { step: "04", title: "Live Handover", desc: "Deploying to production with monitoring alerts and documentation." },
    ],
    technologies: ["n8n.io", "Make.com", "Zapier", "Python", "Node.js", "Webhooks", "REST APIs"],
  },
  {
    id: "digital-solutions",
    slug: "digital-solutions",
    title: "Digital Solutions Provider",
    tagline: "End-to-End Cloud Architecture, Payment Gateways & SaaS Scale",
    shortDescription:
      "Full-stack digital architecture, serverless cloud setup on Vercel/AWS, Stripe payment integrations, and custom SaaS integrations.",
    fullDescription:
      "Beyond basic websites, modern ventures need resilient digital infrastructure. Faraz provisions secure serverless cloud architecture on Vercel and AWS, connects international payment gateways (Stripe, PayPal), configures DNS and email deliverability, and builds custom SaaS integration bridges.",
    icon: "Layers",
    badge: "Cloud & Systems",
    features: [
      "Serverless cloud backend infrastructure setup on Vercel & AWS",
      "Stripe and PayPal payment gateway integration with secure checkout",
      "Custom domain configuration, DNS routing, and enterprise SSL provisioning",
      "Real-time analytics, uptime monitoring, and error tracking",
      "Transactional email deliverability (Resend, SendGrid, Postmark)",
      "Bank-level encryption, environment security, and RBAC authorization",
    ],
    useCases: [
      "Setting up high-availability cloud hosting for mission-critical web applications",
      "Integrating international credit card payments and subscription billing",
      "Configuring business email domains with 100% SPF, DKIM, and DMARC passing",
      "Connecting disparate third-party SaaS tools through custom middleware",
    ],
    process: [
      { step: "01", title: "Infrastructure Blueprint", desc: "Selecting optimal cloud vendors, security tiers, and database engines." },
      { step: "02", title: "Environment Provisioning", desc: "Configuring serverless environments, environment variables, and CDN." },
      { step: "03", title: "Gateway & API Binding", desc: "Integrating webhook handlers for Stripe payments and transactional mail." },
      { step: "04", title: "Security Audit & Handover", desc: "Verifying encryption headers, DNS records, and system resilience." },
    ],
    technologies: ["AWS", "Vercel", "Stripe API", "Supabase", "Docker", "Cloudflare", "PostgreSQL"],
  },
  {
    id: "seo-performance",
    slug: "seo-performance",
    title: "Technical SEO & Optimization",
    tagline: "Core Web Vitals Mastery, Schema Markup & Search Dominance",
    shortDescription:
      "Google Search Console optimization, semantic Schema.org markup, Core Web Vitals speed tuning, and conversion-focused UX layouts.",
    fullDescription:
      "Dominate search results and turn searchers into paying clients. Faraz provides comprehensive technical SEO and UX performance engineering, including JSON-LD Schema.org structured data, Core Web Vitals optimization, Google Search Console indexing, and conversion rate optimization (CRO).",
    icon: "Zap",
    badge: "SEO & Growth",
    features: [
      "Comprehensive Schema.org (LocalBusiness, Organization, Service, FAQ) JSON-LD",
      "Core Web Vitals performance tuning targeting 95+ Lighthouse scores",
      "Google Search Console setup, sitemap indexing, and crawl error resolution",
      "Conversion Rate Optimization (CRO) UX layouts and magnetic CTA placement",
      "Semantic HTML5 hierarchy, Open Graph, and Twitter Card social previews",
      "Accessibility (WCAG 2.1) compliance audit and mobile viewport optimization",
    ],
    useCases: [
      "Ranking local businesses (e.g. logistics, limousine services) in Google Search",
      "Achieving instant sub-second page loads across mobile 4G networks",
      "Eliminating Google Search Console indexing and schema validation errors",
      "Boosting organic lead conversion through refined visual hierarchy",
    ],
    process: [
      { step: "01", title: "Technical Audit", desc: "Scanning Lighthouse metrics, crawl errors, schema gaps, and asset weight." },
      { step: "02", title: "Codebase Optimization", desc: "Minifying bundles, modernizing images (AVIF/WebP), and implementing JSON-LD." },
      { step: "03", title: "Search Engine Verification", desc: "Submitting verified sitemaps to Google Search Console and Bing." },
      { step: "04", title: "Growth Benchmarking", desc: "Monitoring search impressions, ranking keywords, and conversion rates." },
    ],
    technologies: ["Google Search Console", "Schema.org", "Lighthouse", "Next.js SEO", "Open Graph", "Ahrefs"],
  },
  {
    id: "ai-agents",
    slug: "ai-agents",
    title: "AI Agents",
    tagline: "Autonomous Task Execution & Intelligent Business Assistants",
    shortDescription:
      "Task-oriented AI assistants, autonomous workflow agents, and smart integrations that take proactive action for your business.",
    fullDescription:
      "Unlike simple chatbots that only respond to queries, AI Agents possess the capability to reason, use external tools, call APIs, search databases, and execute multi-step workflows autonomously. Faraz designs purposeful AI agents that perform practical work for your business.",
    icon: "Zap",
    badge: "Autonomous Systems",
    features: [
      "Multi-step reasoning and autonomous decision execution",
      "Tool-calling capabilities (web search, database lookup, email dispatch)",
      "Memory retention across multi-turn interactions",
      "Human-in-the-loop review checkpoints for sensitive actions",
      "Integration with Google Workspace, Slack, Notion, and CRMs",
      "Audit logging and complete traceability of all agent actions",
    ],
    useCases: [
      "Research agents compiling competitive market reports and summaries",
      "Customer onboarding agents verifying documents and generating welcome packs",
      "Data monitoring agents alerting teams to unusual anomalies or traffic spikes",
      "Automated content drafting agents assisting marketing teams with brand-aligned copy",
    ],
    process: [
      { step: "01", title: "Task Decomposition", desc: "Breaking complex operations into discrete agent actions and validation criteria." },
      { step: "02", title: "Tool & API Binding", desc: "Granting the agent secure, permission-scoped access to external tools." },
      { step: "03", title: "Guardrails & Testing", desc: "Implementing strict boundaries, fallbacks, and human approval steps." },
      { step: "04", title: "Operational Execution", desc: "Deploying to cloud infrastructure with real-time logging and status dashboards." },
    ],
    technologies: ["LangChain", "LlamaIndex", "OpenAI / Claude APIs", "Node.js", "Vector DBs", "Python"],
  },
  {
    id: "ecommerce-solutions",
    slug: "ecommerce-solutions",
    title: "E-commerce Solutions",
    tagline: "High-Converting Online Stores & Custom Checkout Flows",
    shortDescription:
      "Shopify stores, WooCommerce websites, online storefronts, and custom e-commerce functionality built to maximize revenue.",
    fullDescription:
      "Turn casual shoppers into repeat buyers with frictionless shopping experiences. Faraz builds, customizes, and optimizes e-commerce platforms using Shopify, WooCommerce, and headless commerce architectures, complete with secure payment gateway integrations, inventory tracking, and speed optimization.",
    icon: "ShoppingBag",
    badge: "Digital Commerce",
    features: [
      "Complete Shopify theme customization and liquid development",
      "WooCommerce setup with custom product types and payment gateways",
      "Stripe, PayPal, and Interac e-Transfer checkout flows",
      "Mobile-optimized checkout to minimize cart abandonment",
      "Automated order confirmation, shipping notifications, and CRM sync",
      "Product filtering, dynamic search, and inventory management",
    ],
    useCases: [
      "Direct-to-consumer (D2C) brand storefronts with custom visual aesthetics",
      "B2B wholesale ordering portals with tiered volume pricing",
      "Service and digital product download marketplaces",
      "Custom booking and scheduled reservation systems",
    ],
    process: [
      { step: "01", title: "Store Strategy", desc: "Product catalog review, payment gateway requirements, and competitor analysis." },
      { step: "02", title: "Storefront Design", desc: "Crafting modern product showcases, clear value propositions, and trust badges." },
      { step: "03", title: "Cart & Checkout Setup", desc: "Configuring secure payment gateways, taxes, shipping rules, and discounts." },
      { step: "04", title: "Launch & Conversion QA", desc: "End-to-end test purchases, speed optimization, and live publishing." },
    ],
    technologies: ["Shopify", "Liquid", "WooCommerce", "WordPress", "Stripe API", "Next.js Commerce"],
  },
  {
    id: "custom-software-development",
    slug: "custom-software-development",
    title: "Custom Software Development",
    tagline: "Bespoke Web Applications, Dashboards & Tailored APIs",
    shortDescription:
      "Custom web applications, business dashboards, integrations, APIs, and tailored digital systems built for unique operational needs.",
    fullDescription:
      "Off-the-shelf software doesn't always fit your exact business process. Faraz engineers bespoke web applications, interactive internal dashboards, and reliable API backends that give your team the precise digital tooling needed to scale efficiently.",
    icon: "Terminal",
    badge: "Tailored Engineering",
    features: [
      "Modern full-stack web applications (Next.js, Node.js, Express, PostgreSQL)",
      "Real-time administrative dashboards with interactive charts and metrics",
      "RESTful and GraphQL API design and integration",
      "Role-based access control (RBAC) and secure authentication",
      "Database schema design, migrations, and performance tuning",
      "Cloud deployment on Vercel, Supabase, Render, or AWS",
    ],
    useCases: [
      "Internal operational dashboards replacing chaotic spreadsheets",
      "Client portals for service tracking, file sharing, and project status",
      "Custom quotation and price calculation engines",
      "Middleware microservices bridging legacy databases to modern web apps",
    ],
    process: [
      { step: "01", title: "Requirements Engineering", desc: "Defining detailed data models, user roles, workflows, and technical constraints." },
      { step: "02", title: "System Architecture", desc: "Designing secure database schemas, API contracts, and component libraries." },
      { step: "03", title: "Iterative Development", desc: "Building modular features with TypeScript, automated tests, and review builds." },
      { step: "04", title: "Deployment & Maintenance", desc: "CI/CD setup, database backups, uptime monitoring, and ongoing support." },
    ],
    technologies: ["TypeScript", "Next.js", "Node.js", "Express", "PostgreSQL", "Supabase", "Tailwind CSS"],
  },
  {
    id: "video-editing",
    slug: "video-editing",
    title: "Video Editing & Motion Graphics",
    tagline: "High-Retention Commercial Edits, Reels, YouTube & Brand Storytelling",
    shortDescription:
      "Cinematic video editing, high-retention Instagram Reels/TikToks, promotional commercials, dynamic captions, color grading, and motion graphics.",
    fullDescription:
      "Capture attention in the first 3 seconds and turn viewers into loyal clients. Faraz delivers studio-grade video editing and motion graphics for brands, creators, and businesses — combining crisp pacing, dynamic typography, seamless transitions, sound design, and color grading tailored for YouTube, Instagram Reels, TikTok, and commercial ad campaigns.",
    icon: "Film",
    badge: "Creative Post-Production",
    features: [
      "High-retention short-form edits (Instagram Reels, TikTok, YouTube Shorts)",
      "Commercial brand promos, product showcases, and social media video ads",
      "Dynamic animated captions, kinetic typography, and custom motion graphics",
      "Professional color grading, audio cleanup, and immersive SFX sound design",
      "Smooth speed ramps, b-roll storytelling, and beat-synced transitions",
      "Multi-format delivery optimized for 9:16 vertical, 16:9 widescreen, and 1:1 feeds",
    ],
    useCases: [
      "Personal brand and founder authority Reels designed for maximum organic reach",
      "High-converting promotional video ads for e-commerce products and services",
      "YouTube long-form episodes, tutorials, and documentary-style storytelling",
      "Corporate event highlights, client testimonials, and SaaS explainer videos",
    ],
    process: [
      { step: "01", title: "Footage & Script Review", desc: "Analyzing raw clips, brand tone, target platform, and hook strategy." },
      { step: "02", title: "Rough Cut & Pacing", desc: "Assembling the narrative arc with tight cuts and high-retention pacing." },
      { step: "03", title: "VFX, Captions & Sound", desc: "Adding motion graphics, dynamic subtitles, SFX layers, and color grading." },
      { step: "04", title: "Final Master Export", desc: "Delivering crisp 4K/1080p masters formatted for every social platform." },
    ],
    technologies: ["Premiere Pro", "After Effects", "CapCut Pro", "DaVinci Resolve", "Motion Graphics", "Sound Design"],
  },
];

/**
 * Search-engine titles & meta descriptions per service page.
 * Visible page headings stay as defined above — these only change the
 * <title> tag and meta description Google shows in search results.
 * The layout template appends " | AI by Faraz" to each title.
 */
export const serviceSeo: Record<string, { title: string; description: string; keywords: string[] }> = {
  "website-development": {
    title: "Website Development Toronto — Next.js & WP",
    description:
      "Custom Next.js & WordPress website development in Toronto by Faraz Ahmed. Fast, mobile-first and SEO-ready websites. Request a custom quote today.",
    keywords: ["website development Toronto", "web developer Toronto", "Next.js developer Toronto", "freelance web developer Toronto"],
  },
  "wordpress-development": {
    title: "WordPress Developer Toronto — Custom Sites",
    description:
      "Custom WordPress development in Toronto using Bricks, Elementor & clean code. Built for speed, SEO and easy editing. Message Faraz for a free quote.",
    keywords: ["WordPress developer Toronto", "WordPress website development Toronto", "WooCommerce developer Toronto"],
  },
  "ai-chatbots": {
    title: "AI Chatbot Development Toronto — RAG Bots",
    description:
      "Custom 24/7 AI chatbot development in Toronto trained on your business docs for website & WhatsApp lead capture. Contact Faraz for a tailored quote.",
    keywords: ["AI chatbot development Toronto", "AI chatbot for business Toronto", "WhatsApp chatbot Toronto", "AI chatbot for trucking company"],
  },
  "ai-automation": {
    title: "AI Workflow Automation Toronto — n8n & Make",
    description:
      "Automate CRM leads, bookings and workflows with n8n, Make and APIs in Toronto. Save hours of manual work weekly. Contact Faraz for a custom quote.",
    keywords: ["AI automation for small business Toronto", "CRM workflow automation Toronto", "n8n automation Toronto"],
  },
  "digital-solutions": {
    title: "Digital Strategy & Web Solutions Toronto",
    description:
      "End-to-end digital solutions in Toronto combining Next.js websites, AI chatbots, CRM integrations and conversion UX. Get your custom quote today.",
    keywords: ["Stripe integration Toronto", "cloud setup Toronto", "API integration developer Toronto"],
  },
  "seo-performance": {
    title: "Technical SEO & Core Web Vitals Toronto",
    description:
      "Technical SEO, Core Web Vitals speed optimization, schema markup and clean site architecture in Toronto. Book a free audit and quote with Faraz.",
    keywords: ["technical SEO Toronto", "website speed optimization Toronto", "Core Web Vitals Toronto"],
  },
  "ai-agents": {
    title: "AI Agent Developer Toronto — Tool Agents",
    description:
      "Custom AI agent development in Toronto connecting LLMs safely with your CRM, calendar, docs and APIs. Reach out to Faraz for a custom project quote.",
    keywords: ["AI agent development Toronto", "AI agents for small business", "custom AI agent developer Canada"],
  },
  "ecommerce-solutions": {
    title: "Shopify & E-Commerce Developer Toronto",
    description:
      "Shopify & WooCommerce e-commerce stores in Toronto built for fast mobile checkout, SEO and conversions. Request a custom store quote today.",
    keywords: ["Shopify developer Toronto", "Shopify store setup Toronto small business", "e-commerce website Toronto"],
  },
  "custom-software-development": {
    title: "Custom Software & SaaS MVP Toronto",
    description:
      "Custom SaaS MVPs, portals and web apps in Toronto built with Next.js, TypeScript and PostgreSQL by Faraz Ahmed. Contact today for a custom quote.",
    keywords: ["custom software development Toronto", "web app developer Toronto", "SaaS MVP developer Toronto"],
  },
  "video-editing": {
    title: "Video Editing Services Toronto — Reels",
    description:
      "High-retention Instagram Reels, TikTok & YouTube Shorts editing in Toronto with 3D motion text and captions. Message Faraz for a custom quote.",
    keywords: ["video editing Toronto", "Reels editor Toronto", "short form video editor Toronto"],
  },
};

/**
 * Extra on-page content for the main service pages: a Toronto section,
 * links to real client work, and an FAQ block (also output as FAQPage schema).
 * Pricing is intentionally never published — every project is quoted on enquiry.
 */
export interface ServiceLocalContent {
  heading: string;
  paragraphs: string[];
  proof?: { label: string; href: string }[];
  faqs: { question: string; answer: string }[];
}

const QUOTE_NOTE =
  "Send your requirements on WhatsApp (+1 437-434-8789) or through the contact form and Faraz will reply with a clear quote and timeline.";

export const serviceRelatedSlugs: Record<string, string[]> = {
  "website-development": ["wordpress-development", "seo-performance", "ai-chatbots"],
  "wordpress-development": ["website-development", "ecommerce-solutions", "seo-performance"],
  "ai-chatbots": ["ai-agents", "ai-automation", "website-development"],
  "ai-automation": ["ai-agents", "ai-chatbots", "custom-software-development"],
  "digital-solutions": ["website-development", "custom-software-development", "ecommerce-solutions"],
  "seo-performance": ["website-development", "wordpress-development", "digital-solutions"],
  "ai-agents": ["ai-automation", "ai-chatbots", "custom-software-development"],
  "ecommerce-solutions": ["wordpress-development", "seo-performance", "ai-automation"],
  "custom-software-development": ["website-development", "ai-agents", "digital-solutions"],
  "video-editing": ["website-development", "seo-performance", "ai-chatbots"],
};

export const serviceLocalContent: Record<string, ServiceLocalContent> = {
  "website-development": {
    heading: "Website Development in Toronto",
    paragraphs: [
      "AI by Faraz is a Toronto-based, one-person web development studio led directly by Faraz Ahmed (2+ years of hands-on full-stack experience). When you work with a solo developer instead of a layered agency, the engineer scoping your architecture and quote is the same person writing every component, API route, and database migration — with zero hand-offs to junior subcontractors.",
      "For businesses across Toronto, Mississauga, Brampton, Vaughan, Markham, and the Greater Toronto Area, speed and clarity drive conversions. Whether you run a local transportation fleet, chauffeur service, clinic, home-service company, or consulting practice, your website must load cleanly on mobile cellular networks and make it effortless for visitors to request a quote or message you on WhatsApp.",
      "Every custom website is engineered around the right tool for your workflow: Next.js with TypeScript and Tailwind CSS when you want fast interactive quote tools, multi-page performance, or custom portals, and clean custom WordPress when your internal team needs a familiar publishing dashboard. Builds include semantic HTML5 structure, responsive breakpoints tested across phone, tablet, and desktop, XML sitemaps, canonical tags, Open Graph social previews, and Schema.org structured data so search engines accurately index your Toronto services.",
      "Most focused small-business websites launch within 1 to 2 weeks, while larger custom web platforms and booking systems take 2 to 4 weeks with weekly milestone reviews and private staging links before going live. You receive full ownership of the codebase, deployment setup on modern cloud infrastructure such as Vercel, and direct post-launch support over WhatsApp, email, or video call.",
    ],
    proof: [
      { label: "Elite Class Limo — live client website", href: "https://eliteclasslimo.ca/" },
      { label: "Royal Twelve Limo — live client website", href: "https://royaltwelvelimo.com/" },
      { label: "STN Trucking — live client website", href: "https://infostntrucking.ca/" },
      { label: "See the full portfolio", href: "/portfolio" },
    ],
    faqs: [
      {
        question: "How much does a website cost in Toronto?",
        answer: `Every project is quoted individually, because the scope depends on the number of pages, custom features (booking forms, quote calculators, payments), integrations and who supplies the content. ${QUOTE_NOTE}`,
      },
      {
        question: "Should my business website use Next.js or WordPress?",
        answer:
          "WordPress is a strong fit when your team wants to edit pages and blog posts without touching code. Next.js is the better choice for custom web apps, interactive quote tools, and sites where speed and architectural flexibility matter most. Faraz builds with both and recommends the best fit after reviewing your goals.",
      },
      {
        question: "How long does it take to build a business website?",
        answer:
          "A focused landing page or small-business website typically takes 1 to 2 weeks from discovery to launch. Custom web applications usually take 2 to 4 weeks, with weekly milestone reviews and staging previews.",
      },
      {
        question: "Will my website be optimized for Google and mobile phones?",
        answer:
          "Yes. Every build includes a technical SEO foundation — page titles, meta descriptions, canonical URLs, sitemap, structured data and Open Graph previews — and is built mobile-first and tested across mobile, tablet and desktop.",
      },
      {
        question: "Do you work with businesses outside Toronto?",
        answer:
          "Yes. Faraz is based in Toronto and works with clients across the GTA, Canada and internationally — live client work includes a trucking company in British Columbia and an HVAC service business in Riyadh.",
      },
      {
        question: "What happens after my website launches?",
        answer:
          "Every completed project includes post-launch verification and warranty support to resolve bugs in delivered work. Ongoing maintenance — updates, monitoring and new features — is available whenever you need it.",
      },
    ],
  },
  "wordpress-development": {
    heading: "WordPress Developer in Toronto",
    paragraphs: [
      "Faraz builds fast, maintainable WordPress websites for Toronto and GTA businesses — focusing on clean code and lightweight themes instead of installing dozens of conflicting plugins that slow down mobile visitors and break during routine updates.",
      "Depending on how your team works, builds are structured either as a lean custom WordPress theme or with Elementor Pro and Bricks Builder templates paired with Advanced Custom Fields (ACF Pro). That lets your marketing or office staff update text, service pages, blog articles, fleet photos, or promotional banners in minutes without waiting on a developer.",
      "For online stores and local service companies across Mississauga, Toronto, Brampton, and Markham, Faraz configures WooCommerce storefronts, custom product filters, quote request forms, Stripe or PayPal payments, and WhatsApp lead routing. Every build ships with SSL configuration, security hardening, page and object caching, image optimization, and automated backup schedules.",
      "Before launch, your site is reviewed on mobile and desktop viewports alongside Google-friendly title tags, clean URL slugs, and XML sitemaps. At handover, you receive full administrator ownership, hosting and DNS guidance if needed, and a practical walkthrough so your team can manage day-to-day edits confidently.",
    ],
    proof: [
      { label: "Elite Class Limo — live client website", href: "https://eliteclasslimo.ca/" },
      { label: "See WordPress and client work in the portfolio", href: "/portfolio" },
    ],
    faqs: [
      {
        question: "How much does a WordPress website cost in Toronto?",
        answer: `It depends on the number of pages, whether you need WooCommerce, and which forms or integrations are required, so every project is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "Can you speed up or fix my existing WordPress website?",
        answer:
          "Yes. Faraz audits installed plugins, theme weight, scripts and hosting configuration, then trims bloat, compresses oversized assets, configures caching and applies security hardening.",
      },
      {
        question: "Will I be able to edit the website myself?",
        answer:
          "Yes. Every WordPress project concludes with full admin handover and training so you can update text, photos, service details and blog posts independently.",
      },
      {
        question: "Custom WordPress theme or Elementor/Bricks — which is better?",
        answer:
          "A custom theme is the lightest and easiest to keep fast long term. Elementor Pro or Bricks Builder is helpful when your team wants visual drag-and-drop control over new landing pages. Faraz recommends the best option during discovery.",
      },
      {
        question: "How long does a WordPress website take?",
        answer:
          "A focused small-business WordPress site typically takes 1 to 2 weeks. WooCommerce stores and custom booking builds take longer; a clear milestone timeline is included with your quote.",
      },
    ],
  },
  "ai-chatbots": {
    heading: "AI Chatbots for Toronto Businesses",
    paragraphs: [
      "Faraz builds AI chatbots for Toronto and GTA businesses that answer questions using your own information — your services, FAQs, policies and documents — instead of generic internet answers. They run on modern models such as Gemini and OpenAI with Retrieval-Augmented Generation (RAG).",
      "A chatbot can live on your website, WhatsApp or Telegram, answer customers 24/7, collect contact details and send high-intent leads straight to your WhatsApp or email.",
      "Typical uses include a trucking or dispatch company answering quote and service-area questions, a limo or chauffeur service handling booking questions, and home-service companies qualifying callers before a technician is booked.",
      "Most chatbots go live in 1 to 2 weeks. You can try a live example right now: the assistant on this website was built by Faraz.",
    ],
    proof: [{ label: "See client work in the portfolio", href: "/portfolio" }],
    faqs: [
      {
        question: "How much does an AI chatbot cost for a small business?",
        answer: `It depends on the channels (website, WhatsApp), how much information it must learn, and the integrations it needs, so every chatbot is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "How long does it take to build an AI chatbot?",
        answer:
          "Most custom AI chatbot projects take 1 to 2 weeks, including preparing your knowledge base, testing and installing it on your website.",
      },
      {
        question: "Will the chatbot make up wrong answers?",
        answer:
          "The chatbot is limited to your approved information and has guardrails for questions it should not answer. When it is unsure, it hands the conversation to your team instead of guessing.",
      },
      {
        question: "Can the chatbot work on WhatsApp?",
        answer:
          "Yes. Chatbots can be deployed on your website, on WhatsApp and on Telegram, and can pass qualified leads to WhatsApp or email.",
      },
      {
        question: "What do you need from me to build it?",
        answer:
          "Your service list, common customer questions, policies and any documents or web pages the chatbot should learn from. Faraz structures this into the chatbot's knowledge base for you.",
      },
    ],
  },
  "ai-agents": {
    heading: "AI Agent Development in Toronto",
    paragraphs: [
      "A standard chatbot replies to visitor questions; an AI agent completes multi-step work using real business tools. Faraz builds custom AI agents for Toronto and GTA businesses that reason across your workflows, look up records in databases, call REST APIs, draft customer follow-ups, and update your CRM automatically.",
      "Every business AI agent is architected with strict safety boundaries rather than open-ended permissions. Tool access is scoped only to approved endpoints, sensitive external actions (such as dispatching client emails, modifying billing records, or publishing updates) require explicit human-in-the-loop approval checkpoints, and each execution step is logged for full traceability.",
      "Agents integrate cleanly with the stack Toronto teams already rely on — including Next.js web portals, Supabase/PostgreSQL databases, Google Workspace, Slack, Notion, HubSpot, Airtable, and n8n or Make webhook pipelines. Because the architecture separates tool definitions from the underlying LLM provider (OpenAI, Gemini, or Anthropic), your models can be upgraded later without rewriting core business logic.",
      "During a typical 2 to 4 week build, Faraz breaks your workflow into small, testable agent tasks, validates edge cases with realistic inputs, and delivers staged demos every week so your operations team can inspect outputs before moving to live production.",
    ],
    proof: [
      { label: "See AI agent and portfolio work", href: "/portfolio" },
      { label: "Royal Twelve Limo — AI Concierge in production", href: "https://royaltwelvelimo.com/" },
    ],
    faqs: [
      {
        question: "What is the difference between an AI agent and a chatbot?",
        answer:
          "A chatbot answers visitor questions and captures leads in conversation. An AI agent can plan and execute multi-step tasks using tools — such as checking database availability, summarizing client files, drafting a personalized reply and updating your CRM.",
      },
      {
        question: "How much does a custom AI agent cost?",
        answer: `It depends on how many steps and tools the agent connects to, the approval rules required and the testing scope, so every AI agent is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "Is it safe to let an AI agent act for my business?",
        answer:
          "Yes, when designed properly. Agents receive least-privilege tool permissions, use validation schemas before calling APIs, include human-approval checkpoints for sensitive actions and keep structured audit logs.",
      },
      {
        question: "What tasks can an AI agent handle for a Toronto small business?",
        answer:
          "Practical use cases include lead enrichment and qualification, customer onboarding document checks, structured meeting or ticket summaries, operational anomaly alerts and drafting brand-aligned proposals for human review.",
      },
      {
        question: "How long does it take to build an AI agent?",
        answer:
          "Most custom AI agent and multi-step tool-calling workflows take 2 to 4 weeks from workflow mapping through guardrail testing and staged production launch.",
      },
    ],
  },
  "ecommerce-solutions": {
    heading: "Shopify & E-commerce Development in Toronto",
    paragraphs: [
      "Faraz sets up and customizes Shopify and WooCommerce stores for Toronto and GTA brands — product pages, collections, filters, shipping rules, taxes and a fast, mobile-friendly checkout.",
      "Checkout can include Stripe, PayPal and Interac e-Transfer, with automatic order confirmations, shipping notifications and CRM syncing so fewer orders need manual follow-up.",
      "Whether you are launching your first store or improving an existing one, you work directly with the developer, and you get a timeline with your quote.",
    ],
    proof: [{ label: "See store and client work in the portfolio", href: "/portfolio" }],
    faqs: [
      {
        question: "Shopify or WooCommerce — which is better for a small Toronto store?",
        answer:
          "Shopify is simpler to run and includes hosting and security. WooCommerce runs on WordPress and gives more control if you already have a WordPress site or need custom product rules. Faraz recommends one based on your products and budget.",
      },
      {
        question: "How much does a Shopify store setup cost?",
        answer: `It depends on the number of products, the theme work, apps and integrations you need, so every store is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "Can customers pay with Interac e-Transfer?",
        answer:
          "Yes. Stores can be set up with Stripe, PayPal and Interac e-Transfer checkout flows for Canadian customers.",
      },
      {
        question: "Can you improve or redesign my existing store?",
        answer:
          "Yes. Faraz can customize your current theme, speed up product pages, improve the mobile checkout and connect order data to your CRM.",
      },
    ],
  },
  "ai-automation": {
    heading: "AI Automation for Toronto Small Businesses",
    paragraphs: [
      "Faraz builds automation workflows with n8n, Make.com and Zapier that remove repetitive admin work for Toronto and GTA businesses — no more copying leads from forms into spreadsheets by hand.",
      "A common example: a new enquiry arrives on your website, AI scores it, your team gets an instant WhatsApp alert, and the lead is added to your CRM (HubSpot, Notion, Airtable or Google Sheets) with a follow-up email already sent.",
      "Every workflow includes error handling, retries and monitoring alerts, and is documented at handover. Most automation projects take 2 to 4 weeks.",
    ],
    proof: [{ label: "See automation work in the portfolio", href: "/portfolio" }],
    faqs: [
      {
        question: "n8n, Make or Zapier — which should my business use?",
        answer:
          "Zapier is the quickest to set up for simple tasks, Make handles more complex visual workflows, and n8n is best for advanced or self-hosted automation. Faraz chooses based on your tools, volume and budget.",
      },
      {
        question: "How much does business automation cost?",
        answer: `It depends on how many steps, apps and data sources are involved, so every workflow is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "Do I need to change the software I already use?",
        answer:
          "Usually not. Automations connect your existing tools — CRMs, WhatsApp, email, spreadsheets, Shopify or WordPress — so your team keeps working the way it does now.",
      },
      {
        question: "What happens if an automation fails?",
        answer:
          "Workflows are built with error handling and retry logic, and monitoring alerts tell you if something needs attention.",
      },
    ],
  },
  "seo-performance": {
    heading: "Technical SEO for Toronto Business Websites",
    paragraphs: [
      "Technical SEO makes sure Google can crawl, understand and trust your website. Faraz audits Toronto business websites for crawl errors, missing or wrong page titles, slow pages, broken structured data and indexing problems — then fixes them in the code.",
      "Work includes Schema.org structured data (LocalBusiness, Service, FAQ), Core Web Vitals speed tuning, image optimization, sitemap and Google Search Console setup, and clear titles and descriptions for each service and location you target.",
    ],
    proof: [{ label: "See client websites in the portfolio", href: "/portfolio" }],
    faqs: [
      {
        question: "What is the difference between technical SEO and regular SEO?",
        answer:
          "Technical SEO fixes how your website is built — speed, structure, indexing and structured data. Content and local SEO (blog posts, reviews, Google Business Profile) build on top of that foundation.",
      },
      {
        question: "How much does a technical SEO audit and fix cost?",
        answer: `It depends on the size of the site and what the audit finds, so every SEO project is quoted individually. ${QUOTE_NOTE}`,
      },
      {
        question: "Can you guarantee first-page rankings on Google?",
        answer:
          "No honest provider can — Google itself says there is no way to pay for a better ranking. What Faraz guarantees is a technically clean, fast website that gives your content and content structure the best chance to rank.",
      },
      {
        question: "How soon will I see results?",
        answer:
          "Technical fixes take effect as Google recrawls your pages, which can take days to several weeks. Ranking changes depend on competition and ongoing content, so they usually take longer.",
      },
    ],
  },
  "digital-solutions": {
    heading: "Cloud Infrastructure & API Integrations in Toronto",
    paragraphs: [
      "Reliable digital products depend on solid hosting, domain DNS configuration, payment gateways, and clean API connections underneath the interface. Faraz helps Toronto and GTA businesses connect cloud hosting on Vercel or AWS, configure PostgreSQL and Supabase backends, and wire Stripe or PayPal checkouts cleanly.",
      "Deliverability and domain health are also handled properly — setting up SPF, DKIM, and DMARC records alongside transactional mail providers such as Resend so customer receipts and inquiry notifications reach inboxes reliably.",
    ],
    proof: [{ label: "Explore live systems in the portfolio", href: "/portfolio" }],
    faqs: [
      {
        question: "Can you fix DNS, SSL or email deliverability issues for my domain?",
        answer: `Yes. Faraz audits registrar DNS zones, SSL provisioning, and SPF/DKIM/DMARC records cleanly without disrupting active websites. ${QUOTE_NOTE}`,
      },
      {
        question: "How are cloud & API integration projects quoted?",
        answer: `Every integration scope is quoted individually after reviewing the platforms, payment gateways, or databases involved. ${QUOTE_NOTE}`,
      },
    ],
  },
  "custom-software-development": {
    heading: "Custom Web Apps & Software Development in Toronto",
    paragraphs: [
      "When off-the-shelf SaaS tools force your team into messy workarounds or manual spreadsheets, a tailored web application saves hours every week. Faraz builds custom software, client portals, quote calculators, and internal operations dashboards in Toronto using Next.js, TypeScript, Node.js, and Supabase PostgreSQL.",
      "Every system is engineered with role-based access control, clean database schemas, responsive desktop and mobile screens, and weekly staging demos so stakeholders can validate features throughout development.",
    ],
    proof: [
      { label: "Royal Twelve Limo — live quote & portal build", href: "https://royaltwelvelimo.com/" },
      { label: "See custom builds in the portfolio", href: "/portfolio" },
    ],
    faqs: [
      {
        question: "Do I own the source code for custom software?",
        answer:
          "Yes. Upon project completion per the service agreement, full source code and repository ownership transfer directly to your business.",
      },
      {
        question: "How long does a custom web app or MVP take?",
        answer: `Focused portals and internal tools typically ship in 2 to 4 weeks, while larger multi-role SaaS MVPs take 3 to 6 weeks. ${QUOTE_NOTE}`,
      },
    ],
  },
};
