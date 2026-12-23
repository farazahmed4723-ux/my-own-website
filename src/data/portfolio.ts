export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  developer: string;
  projectType: string;
  clientBackground: string;
  description: string;
  problem: string;
  projectRequirements: string[];
  desktopMobileExperience: string;
  whatChanged: string;
  industryHref: string;
  relatedServices: { label: string; href: string }[];
  image: string;
  videoUrl?: string;
  liveUrl?: string;
  isRealClient: boolean;
  statusBadge: string;
  badgeType?: string;
  performanceBadge?: string;
  highlights: string[];
  technologies: string[];
}

/**
 * Verified real client work only.
 * Strictly factual descriptions of scope and functional deliverables —
 * zero invented metrics, traffic, lead counts, or revenue claims.
 */
export const portfolioProjects: PortfolioProject[] = [
  {
    id: "elite-class-limo",
    slug: "elite-class-limo",
    title: "Elite Class Limo",
    category: "Chauffeur & Limousine · GTA",
    badgeType: "WordPress",
    developer: "Faraz Ahmed",
    projectType: "Client Website & Booking Inquiry Flow",
    clientBackground:
      "Elite Class Limo is a Greater Toronto Area limousine and private chauffeur operator serving airport transfers, weddings, and executive travel.",
    description:
      "A limousine and chauffeur website built for a Greater Toronto Area operator, presenting services and fleet clearly so riders can request a booking from their phone.",
    problem:
      "Chauffeur buyers searching on mobile need clear vehicle options and a direct way to send trip details without hunting for contact details.",
    projectRequirements: [
      "Present core limousine services and vehicle fleet cleanly for first-time riders",
      "Provide a straightforward booking request path accessible on mobile phones",
      "Organize GTA airport and local service pages cleanly on WordPress",
    ],
    desktopMobileExperience:
      "Structured for fast phone reading with clear vehicle sections, readable typography, and accessible inquiry actions on both desktop and mobile viewports.",
    whatChanged:
      "Built a clean fleet presentation and mobile-friendly booking inquiry path so customers can request a ride online at any hour.",
    industryHref: "/services/limo-website-development",
    relatedServices: [
      { label: "Limo website development", href: "/services/limo-website-development" },
      { label: "WordPress development", href: "/services/wordpress-development" },
      { label: "AI Front Desk for limo operators", href: "/ai-front-desk?trade=limo" },
    ],
    image: "/images/elite-class-limo-website.webp",
    liveUrl: "https://eliteclasslimo.ca/",
    isRealClient: true,
    statusBadge: "Live client site",
    highlights: [
      "Clear service and fleet overview",
      "Simple booking request form built for phones",
      "Clean local structure for GTA airport and corporate rides",
    ],
    technologies: ["WordPress", "Responsive Design", "Local SEO", "Booking Form"],
  },
  {
    id: "royal-twelve-limo",
    slug: "royal-twelve-limo",
    title: "Royal Twelve Limo",
    category: "Airport & Executive Limo · GTA",
    badgeType: "Next.js",
    developer: "Faraz Ahmed",
    projectType: "Limousine Website, Quote Booking & AI Concierge",
    clientBackground:
      "Royal Twelve Limo is a Greater Toronto Area limousine and Pearson Airport transfer operator serving Mississauga, Toronto, and nearby GTA cities.",
    description:
      "A limousine and Pearson Airport platform serving Mississauga, Toronto, and the GTA — with online quote booking, fleet pages, and an AI concierge chat.",
    problem:
      "Airport and wedding passengers often search late at night and leave when a site only lists a phone number.",
    projectRequirements: [
      "Build a modern Next.js website showcasing fleet options and GTA airport service areas",
      "Capture structured ride quote requests online (pickup, drop-off, date, passenger count)",
      "Add a 24/7 AI concierge chat assistant to answer routine rider questions after hours",
    ],
    desktopMobileExperience:
      "Engineered with Next.js and TypeScript for responsive desktop and mobile browsing so travellers at hotels or airports can browse vehicles and send trip details quickly.",
    whatChanged:
      "Built an online quote booking flow and 24/7 AI concierge chat so trip details reach dispatch even when drivers are on the road.",
    industryHref: "/services/limo-website-development",
    relatedServices: [
      { label: "Limo website development", href: "/services/limo-website-development" },
      { label: "AI chatbot development", href: "/services/ai-chatbots" },
      { label: "AI Front Desk", href: "/ai-front-desk?trade=limo" },
    ],
    image: "/images/royal-twelve-limo-website.webp",
    liveUrl: "https://royaltwelvelimo.com/",
    isRealClient: true,
    statusBadge: "Live client site",
    highlights: [
      "Online quote request flow for airport, wedding, and corporate trips",
      "Dedicated fleet and GTA service-area pages",
      "24/7 AI concierge assistant for common rider questions",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase", "AI Concierge", "Local SEO"],
  },
  {
    id: "stn-trucking-ltd",
    slug: "stn-trucking-ltd",
    title: "STN Trucking Ltd.",
    category: "Commercial Fleet & Freight · BC",
    badgeType: "Next.js",
    developer: "Faraz Ahmed",
    projectType: "Commercial Fleet Website & Freight Quote Flow",
    clientBackground:
      "STN Trucking Ltd. is a Canadian commercial trucking and freight hauling company serving shippers and logistics partners.",
    description:
      "A commercial trucking and hauling website presenting fleet capabilities and a direct freight quote request flow for business customers.",
    problem:
      "Commercial shippers need quick confirmation of equipment types, service regions, and a fast way to submit haul details.",
    projectRequirements: [
      "Present commercial hauling capabilities and fleet professionalism clearly for shippers",
      "Provide a structured freight quote request form routed directly to dispatch",
      "Ensure fast mobile usability for site managers and brokers checking carriers on the road",
    ],
    desktopMobileExperience:
      "Built in Next.js with a clean layout that keeps equipment overview and freight quote controls scannable on both office desktops and mobile screens.",
    whatChanged:
      "Built a clear fleet showcase and structured freight quote request form that sends job details straight to dispatch.",
    industryHref: "/industries/trucking",
    relatedServices: [
      { label: "Trucking & logistics solutions", href: "/industries/trucking" },
      { label: "Website development", href: "/services/website-development" },
      { label: "AI automation", href: "/services/ai-automation" },
    ],
    image: "/images/stn-trucking.webp",
    liveUrl: "https://infostntrucking.ca/",
    isRealClient: true,
    statusBadge: "Live client site",
    highlights: [
      "Clear commercial equipment and hauling overview",
      "Direct freight quote request form",
      "Mobile-first layout for dispatchers and site managers",
    ],
    technologies: ["Next.js", "TypeScript", "Local SEO", "Quote Capture"],
  },
  {
    id: "tabreed-riyadh",
    slug: "tabreed-riyadh",
    title: "Tabreed",
    category: "HVAC & Maintenance · Riyadh",
    badgeType: "Next.js",
    developer: "Faraz Ahmed",
    projectType: "HVAC Service Platform & WhatsApp Dispatch",
    clientBackground:
      "Tabreed is an HVAC cooling and maintenance service operator in Riyadh, Saudi Arabia (international client — not a Toronto/GTA client).",
    description:
      "An Arabic right-to-left HVAC service and maintenance website built for a Riyadh operator, structured around fast mobile service requests and WhatsApp dispatch.",
    problem:
      "Homeowners with an urgent AC breakdown search on their phone and need an immediate way to send their location and book a technician.",
    projectRequirements: [
      "Design and build a native Arabic right-to-left (RTL) web layout",
      "Structure repair, installation, and maintenance categories clearly for urgent callers",
      "Connect mobile service requests directly into the operator's WhatsApp dispatch workflow",
    ],
    desktopMobileExperience:
      "Mobile-first RTL interface engineered for rapid scanning on phones during urgent AC breakdowns, with clean service categories and one-tap dispatch actions.",
    whatChanged:
      "Built a mobile-first RTL service website with direct WhatsApp service requests and clear repair categories.",
    industryHref: "/industries/hvac",
    relatedServices: [
      { label: "AI receptionist for HVAC companies", href: "/industries/hvac" },
      { label: "Website development", href: "/services/website-development" },
      { label: "AI Front Desk", href: "/ai-front-desk?trade=hvac" },
    ],
    image: "/images/tabreed-riyadh.webp",
    liveUrl: "https://xn-----dtdablc2brf0dwhzar8c3afaf.com/",
    isRealClient: true,
    statusBadge: "Live client site",
    highlights: [
      "Clean Arabic RTL mobile layout",
      "Direct WhatsApp service dispatch flow",
      "Clear AC and maintenance service pages",
    ],
    technologies: ["Next.js", "TypeScript", "RTL Layout", "WhatsApp Dispatch"],
  },
];
