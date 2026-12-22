export interface PortfolioProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  developer: string;
  projectType: string;
  description: string;
  problem: string;
  whatChanged: string;
  industryHref: string;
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
 * Only factual descriptions of what was built — zero invented results, traffic, or revenue numbers.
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
    description:
      "A limousine and chauffeur website built for a Greater Toronto Area operator, presenting services and fleet clearly so riders can request a booking from their phone.",
    problem:
      "Chauffeur buyers searching on mobile need clear vehicle options and a direct way to send trip details without hunting for contact details.",
    whatChanged:
      "Built a clean fleet presentation and mobile-friendly booking inquiry path so customers can request a ride online at any hour.",
    industryHref: "/services/limo-website-development",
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
    description:
      "A limousine and Pearson Airport platform serving Mississauga, Toronto, and the GTA — with online quote booking, fleet pages, and an AI concierge chat.",
    problem:
      "Airport and wedding passengers often search late at night and leave when a site only lists a phone number.",
    whatChanged:
      "Built an online quote booking flow and 24/7 AI concierge chat so trip details reach dispatch even when drivers are on the road.",
    industryHref: "/services/limo-website-development",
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
    description:
      "A commercial trucking and hauling website presenting fleet capabilities and a direct freight quote request flow for business customers.",
    problem:
      "Commercial shippers need quick confirmation of equipment types, service regions, and a fast way to submit haul details.",
    whatChanged:
      "Built a clear fleet showcase and structured freight quote request form that sends job details straight to dispatch.",
    industryHref: "/services/website-development",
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
    description:
      "An Arabic right-to-left HVAC service and maintenance website built for a Riyadh operator, structured around fast mobile service requests and WhatsApp dispatch.",
    problem:
      "Homeowners with an urgent AC breakdown search on their phone and need an immediate way to send their location and book a technician.",
    whatChanged:
      "Built a mobile-first RTL service website with direct WhatsApp service requests and clear repair categories.",
    industryHref: "/industries/hvac",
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
