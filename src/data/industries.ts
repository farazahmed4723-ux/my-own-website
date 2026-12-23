export interface IndustryFaq {
  question: string;
  answer: string;
}

export interface IndustryPageData {
  slug: string;
  tradeId: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  eyebrow: string;
  h1: string;
  openingAnswer: string;
  problemHeading: string;
  problems: { title: string; detail: string }[];
  includedHeading: string;
  included: string[];
  steps: { title: string; desc: string }[];
  proofNote: string;
  proofLink?: { label: string; href: string };
  relatedService: { label: string; href: string };
  relatedGuide: { label: string; href: string };
  faqs: IndustryFaq[];
}

export interface IndustryNavItem {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  bookingTrade: string;
}

/**
 * Centralized industry navigation registry used across the Header dropdown,
 * Footer, and industry selectors to prevent route or label drift.
 */
export const NAVIGATION_INDUSTRIES: IndustryNavItem[] = [
  { id: "plumbing", label: "Plumbing", shortLabel: "Plumbing", href: "/industries/plumbing", bookingTrade: "Plumbing" },
  { id: "hvac", label: "HVAC", shortLabel: "HVAC", href: "/industries/hvac", bookingTrade: "HVAC" },
  { id: "roofing", label: "Roofing", shortLabel: "Roofing", href: "/industries/roofing", bookingTrade: "Roofing" },
  { id: "electrical", label: "Electrical", shortLabel: "Electrical", href: "/industries/electrical", bookingTrade: "Electrical" },
  { id: "limo", label: "Limo & Chauffeur", shortLabel: "Limo", href: "/services/limo-website-development", bookingTrade: "Limo & Chauffeur" },
  { id: "trucking", label: "Trucking & Logistics", shortLabel: "Trucking", href: "/industries/trucking", bookingTrade: "Trucking & Logistics" },
  { id: "dental", label: "Dental Clinics", shortLabel: "Dental", href: "/industries/dental-clinics", bookingTrade: "Dental & Clinics" },
  { id: "landscaping", label: "Landscaping", shortLabel: "Landscaping", href: "/industries/landscaping", bookingTrade: "Landscaping" },
  { id: "restaurants", label: "Restaurants", shortLabel: "Restaurants", href: "/industries/restaurants", bookingTrade: "Restaurants" },
  { id: "other", label: "Other Businesses", shortLabel: "Other Businesses", href: "/contact?trade=other", bookingTrade: "Other" },
];

/**
 * Genuinely trade-specific industry pages — strictly NO copy-paste doorway content.
 * Build order: HVAC -> plumbing -> roofing -> electrical -> trucking -> dental-clinics -> landscaping -> restaurants.
 */
export const INDUSTRIES_DATA: IndustryPageData[] = [
  {
    slug: "hvac",
    tradeId: "hvac",
    name: "HVAC companies",
    seoTitle: "AI Receptionist for HVAC Companies Toronto",
    seoDescription:
      "Missed-call text-back, 24/7 AI receptionist chat, and Google review requests for GTA HVAC contractors. Capture no-heat and AC calls while on site.",
    keywords: [
      "AI receptionist for HVAC companies",
      "HVAC answering service Toronto",
      "missed call text back HVAC",
    ],
    eyebrow: "HVAC · Heating & Cooling · GTA",
    h1: "AI receptionist for HVAC companies",
    openingAnswer:
      "When a Toronto cold snap hits or an August heat wave spikes call volume, your techs are in basements and mechanical rooms where they cannot answer every ring. An AI Front Desk texts missed callers back within seconds from your own business number, answers common furnace and AC questions on your website 24/7, and captures address, system issue, and urgency before the homeowner dials the next contractor.",
    problemHeading: "Where HVAC companies lose booked service calls",
    problems: [
      {
        title: "Peak-season call bursts overwhelm one phone line",
        detail:
          "During the first freezing week of winter or a humid July afternoon, three homeowners call within ten minutes. Whoever gets voicemail immediately moves down the Google list.",
      },
      {
        title: "No-heat calls after 8 p.m.",
        detail:
          "Homeowners hear a furnace cycling off at night and search on their phone right away. Without an immediate reply, they book whoever responds first in the morning — or an emergency competitor tonight.",
      },
      {
        title: "Install and maintenance reviews get forgotten",
        detail:
          "Once the house is warm again, happy homeowners move on with their day unless a simple review link lands on their phone right after the job wraps up.",
      },
    ],
    includedHeading: "What is set up for your HVAC business",
    included: [
      "Instant missed-call text-back from your own business number asking whether it is no-heat, AC repair, tune-up, or a replacement quote",
      "24/7 AI website chat trained on your service areas, brands you service, emergency hours, and diagnostic policy",
      "Immediate owner alerts with homeowner name, city, equipment symptom, and urgency so dispatch prioritizes true emergencies",
      "Automatic polite Google review requests sent after completed repairs and installs",
      "Honest AI disclosure — always identifies itself as an assistant and hands safety or gas-smell concerns straight to emergency instructions and you",
    ],
    steps: [
      {
        title: "Map your dispatch rules",
        desc: "On a free call, we note your GTA coverage zones, after-hours policy, and how you separate urgent no-heat calls from replacement quotes.",
      },
      {
        title: "Build & test with real HVAC scenarios",
        desc: "I configure your text-back wording, website assistant, and review sequence, then test them on a staging link (typically 1–2 weeks).",
      },
      {
        title: "Go live on your number",
        desc: "Keep your existing phone line and website. Missed calls and late-night chats start logging straight to your sheet/CRM and inbox.",
      },
    ],
    proofNote:
      "Real HVAC work: I built the mobile-first HVAC service and WhatsApp dispatch platform for Tabreed, structured around urgent repair inquiries.",
    proofLink: { label: "See the Tabreed HVAC project", href: "/portfolio/tabreed-riyadh" },
    relatedService: { label: "AI Front Desk details", href: "/ai-front-desk?trade=hvac" },
    relatedGuide: {
      label: "AI receptionist vs answering service for small business",
      href: "/guides/ai-receptionist-vs-answering-service",
    },
    faqs: [
      {
        question: "What if a homeowner texts that they smell gas?",
        answer:
          "Safety triggers are built in from day one: the assistant immediately instructs the caller to leave the building and contact their gas utility or emergency services, and flags you right away.",
      },
      {
        question: "Can it separate urgent repair calls from furnace replacement quotes?",
        answer:
          "Yes. The short text-back and website questions tag whether the caller needs a repair visit, seasonal maintenance, or an install quote so you know which lead to call back first.",
      },
      {
        question: "How much does an HVAC AI Front Desk cost?",
        answer:
          "Every setup is quoted individually in writing after a short discovery call — no public price list and no hidden fees. Price depends on your call volume, website chat scope, and CRM integrations.",
      },
    ],
  },
  {
    slug: "plumbing",
    tradeId: "plumbing",
    name: "Plumbing companies",
    seoTitle: "AI Front Desk for Plumbers Toronto",
    seoDescription:
      "Answering service alternative and missed-call text-back for GTA plumbing companies. Capture emergency leak, drain, and water heater calls while on a job.",
    keywords: [
      "AI front desk for plumbers",
      "answering service for plumbing companies",
      "missed call text back plumber Toronto",
    ],
    eyebrow: "Plumbing · Drains & Water Heaters · GTA",
    h1: "AI front desk for plumbers",
    openingAnswer:
      "When your hands are under a sink or clearing a main drain, you cannot grab your phone — and a homeowner staring at water on the basement floor will not leave a voicemail. An AI Front Desk acts as a practical answering service for plumbing companies: it texts missed callers back in seconds from your own number, collects the leak type and postal area, and books callbacks straight to your calendar.",
    problemHeading: "Why plumbing jobs disappear to the next listing on Google",
    problems: [
      {
        title: "Urgent leak callers dial three plumbers in a row",
        detail:
          "Homeowners with a burst pipe, backed-up drain, or leaking water heater book whoever responds first — not necessarily the best plumber.",
      },
      {
        title: "No time to play phone tag between jobs",
        detail:
          "Returning five voicemails at 6 p.m. usually means half of those homeowners already hired someone else hours earlier.",
      },
      {
        title: "Out-of-area and non-service calls waste your evening",
        detail:
          "Qualifying postal area and job type (drain, leak, sump pump, fixture install) up front saves you from calling back jobs outside your service radius.",
      },
    ],
    includedHeading: "What is set up for your plumbing company",
    included: [
      "Automatic missed-call text-back from your own plumbing number within seconds",
      "Simple intake questions capturing issue type (leak, clog, water heater, rough-in), GTA city, and preferred window",
      "24/7 website assistant answering your service-area and dispatch questions without guessing repair prices",
      "Instant lead record saved to your sheet or CRM plus immediate owner alert",
      "Polite post-job Google review requests sent once the repair is finished",
    ],
    steps: [
      {
        title: "Confirm your jobs and GTA coverage",
        desc: "We list the plumbing services you want more of, the areas you cover, and any jobs you do not take.",
      },
      {
        title: "Set up text-back & website intake",
        desc: "I configure plain, calm homeowner wording (no robotic lines) and test it with real leak and drain scenarios in 1–2 weeks.",
      },
      {
        title: "Launch & track booked calls",
        desc: "Go live on your existing phone number with lead alerts and monthly tracking so you see every captured request.",
      },
    ],
    proofNote:
      "I have 2+ years building lead-capture websites and AI systems for local service operators across the GTA — see my live client work to judge the quality yourself.",
    proofLink: { label: "See real client work", href: "/portfolio" },
    relatedService: { label: "AI Front Desk overview", href: "/ai-front-desk?trade=plumbing" },
    relatedGuide: {
      label: "AI receptionist vs answering service for small business",
      href: "/guides/ai-receptionist-vs-answering-service",
    },
    faqs: [
      {
        question: "Will the assistant ever quote a plumbing repair price over text?",
        answer:
          "No. Because every plumbing job depends on what you see on site, the assistant never invents prices — it gathers the problem and address so you can confirm dispatch or estimate terms yourself.",
      },
      {
        question: "Do I have to change my business phone number?",
        answer:
          "No. Missed-call text-back connects cleanly with your existing phone number.",
      },
      {
        question: "How is pricing handled?",
        answer:
          "Quoted individually in writing after a short free discovery call — no public prices and no hidden fees.",
      },
    ],
  },
  {
    slug: "roofing",
    tradeId: "roofing",
    name: "Roofing companies",
    seoTitle: "AI Front Desk for Roofing Companies Toronto",
    seoDescription:
      "Missed-call text-back, 24/7 website quote capture, and Google review automation for GTA roofing companies. Book roof inspections even while up on a ladder.",
    keywords: [
      "AI front desk for roofing companies",
      "roofing missed call text back Toronto",
      "roofing website lead capture GTA",
    ],
    eyebrow: "Roofing · Repairs & Replacements · GTA",
    h1: "AI front desk for roofing companies",
    openingAnswer:
      "You cannot safely answer your phone while up on a roof or running a crew — yet every windstorm sends dozens of GTA homeowners searching for shingle repairs and full roof inspections at the same time. An AI Front Desk texts missed callers back immediately from your number, gathers roof issue and city details, and schedules inspections so high-value replacement quotes do not slip to voicemail.",
    problemHeading: "Where roofing contractors lose estimate requests",
    problems: [
      {
        title: "Calls arrive while crews are on ladders and nail guns are running",
        detail:
          "Even if you hear the phone vibrate in your pocket, you cannot safely stop mid-tear-off to take down an address.",
      },
      {
        title: "Storm-day surges bury your inbox",
        detail:
          "After high winds in Mississauga, Etobicoke, or Scarborough, leads pile up fast and slow replies mean homeowners pick another roofer to inspect first.",
      },
      {
        title: "Homeowners compare Google reviews before letting anyone on their roof",
        detail:
          "Roof replacements are major purchases. Consistent, real Google reviews after clean tear-offs and installs build trust before you ever arrive for the estimate.",
      },
    ],
    includedHeading: "What is set up for your roofing business",
    included: [
      "Instant missed-call text-back from your own number separating active leak repairs from full roof replacement estimates",
      "Website chat and 2-step inspection request flow capturing city, roof type (shingle, flat, metal), and best inspection day",
      "Lead records stored first in your sheet or CRM so storm-day requests never get buried in missed-call logs",
      "Automatic polite Google review requests triggered after completed jobs",
      "Optional website upgrade with clear before/after project galleries and GTA service areas",
    ],
    steps: [
      {
        title: "Define your inspection flow",
        desc: "We review which roofing jobs you prioritize (full replacements, flat roofs, leak repairs) and which GTA areas you cover.",
      },
      {
        title: "Configure & test",
        desc: "I build your text-back flow, website quote assistant, and CRM logging, and share a preview link within 1–2 weeks.",
      },
      {
        title: "Launch before the next busy stretch",
        desc: "Turn it on live on your existing phone line and website with clear lead alerts straight to your phone.",
      },
    ],
    proofNote:
      "See real websites built for GTA and Canadian fleet/service companies — built directly by Faraz Ahmed in Toronto.",
    proofLink: { label: "See real client work", href: "/portfolio" },
    relatedService: { label: "Website development in Toronto", href: "/services/website-development" },
    relatedGuide: {
      label: "How much does a small business website cost in Toronto?",
      href: "/guides/small-business-website-cost-toronto",
    },
    faqs: [
      {
        question: "Can it filter small patch calls from full roof replacement quotes?",
        answer:
          "Yes. The first question asks whether the homeowner needs a leak/shingle repair or a full replacement quote, and labels the lead clearly in your notification.",
      },
      {
        question: "Does the AI estimate roof prices?",
        answer:
          "Never. It explains that accurate roofing quotes require an inspection, captures their address and availability, and sends the request directly to you.",
      },
      {
        question: "How much does this setup cost?",
        answer:
          "Every setup is quoted individually in writing after a short free call, based on whether you need the AI Front Desk alone or paired with a website rebuild.",
      },
    ],
  },
  {
    slug: "electrical",
    tradeId: "electrical",
    name: "Electrical contractors",
    seoTitle: "AI Answering Service for Electricians Toronto",
    seoDescription:
      "AI answering service and missed-call text-back for GTA electricians. Capture panel upgrade, EV charger, and troubleshooting calls while working safely.",
    keywords: [
      "AI answering service for electricians",
      "electrician missed call text back Toronto",
      "electrical contractor lead capture GTA",
    ],
    eyebrow: "Electrical · Panel Upgrades & EV Chargers · GTA",
    h1: "AI answering service for electricians",
    openingAnswer:
      "When you are working inside a live panel or pulling wire on a renovation site, stopping to answer the phone is unsafe and slows the job down. An AI Front Desk works as a reliable AI answering service for electricians: missed calls get an instant text back from your own number asking whether they need troubleshooting, an EV charger, or a panel upgrade, and captures their address so you call back qualified work.",
    problemHeading: "Why electrical contractors miss profitable calls",
    problems: [
      {
        title: "Safety comes first — phones stay in the truck or pocket",
        detail:
          "Homeowners looking for a Level 2 EV charger install, pot lights, or breaker troubleshooting rarely wait until evening for a callback.",
      },
      {
        title: "Vague voicemails slow down quoting",
        detail:
          "Getting key context up front — residential vs commercial, 100A vs 200A panel, city — saves multiple back-and-forth calls.",
      },
      {
        title: "After-hours website visits leave with no answer",
        detail:
          "Homeowners research EV chargers and renovation electricians at night; a calm website assistant captures their project details while you are off the clock.",
      },
    ],
    includedHeading: "What is set up for your electrical business",
    included: [
      "Missed-call text-back from your own business number within seconds",
      "Short trade-specific questions (service call, EV charger, panel upgrade, pot lights, commercial) plus GTA city",
      "24/7 website assistant grounded in your real services and ESA/permit workflow notes",
      "Structured lead storage in your sheet or CRM before owner alerts go out",
      "Automatic polite Google review requests after completed jobs",
    ],
    steps: [
      {
        title: "Discovery call",
        desc: "Confirm your residential or commercial focus, service radius, and which electrical jobs you want prioritized.",
      },
      {
        title: "Build & verify",
        desc: "I configure your text-back replies, website assistant, and booking gate — tested cleanly in 1–2 weeks.",
      },
      {
        title: "Go live & hand over",
        desc: "Runs alongside your existing number and website with full owner control over every message.",
      },
    ],
    proofNote:
      "Built directly in Toronto by Faraz Ahmed — review live service websites in my portfolio.",
    proofLink: { label: "See real client work", href: "/portfolio" },
    relatedService: { label: "AI Front Desk details", href: "/ai-front-desk?trade=electrical" },
    relatedGuide: {
      label: "AI receptionist vs answering service for small business",
      href: "/guides/ai-receptionist-vs-answering-service",
    },
    faqs: [
      {
        question: "Will the AI ever give electrical troubleshooting advice?",
        answer:
          "No. For safety and liability, the assistant never instructs callers to touch panels or wiring — it captures their issue and flags urgent hazards straight to you.",
      },
      {
        question: "Can it help book EV charger and panel estimates?",
        answer:
          "Yes. It collects the job type, city, and preferred call/visit window and offers your booking calendar right away.",
      },
      {
        question: "How is pricing determined?",
        answer:
          "Quoted in writing after a short discovery call based on your exact setup — no public price list and no hidden fees.",
      },
    ],
  },
  {
    slug: "dental-clinics",
    tradeId: "dental",
    name: "Dental clinics & local practices",
    seoTitle: "AI Receptionist for Dental Clinics Toronto",
    seoDescription:
      "After-hours AI receptionist and missed-call text-back for Toronto & GTA dental clinics. Capture new-patient inquiries and booking requests politely.",
    keywords: [
      "AI receptionist for dental clinics",
      "dental clinic missed call text back Toronto",
      "after hours dental receptionist GTA",
    ],
    eyebrow: "Dental & Local Clinics · GTA",
    h1: "AI receptionist for dental clinics",
    openingAnswer:
      "Even with a great front-desk team, calls go unanswered during morning check-ins, lunch hours, and evenings — when busy professionals search for a new dentist. An AI Front Desk texts missed callers back politely from your clinic number, answers general clinic questions (hours, parking, new patients, services) on your website 24/7, and logs callback requests cleanly for your reception team — without touching medical advice or private health records.",
    problemHeading: "Where dental practices lose new-patient bookings",
    problems: [
      {
        title: "Front desk is checking in patients when the phone rings",
        detail:
          "Your receptionist cannot cut off a patient standing at the counter to answer line two, so new-patient callers often hang up and try the next clinic nearby.",
      },
      {
        title: "Evening and weekend searches",
        detail:
          "Families search for cleanings, check-ups, or urgent toothache appointments after work. A calm website assistant captures their preferred days immediately.",
      },
      {
        title: "Patients forget to leave Google reviews",
        detail:
          "A polite, optional review link sent after a smooth visit helps your clinic build steady real feedback within professional guidelines.",
      },
    ],
    includedHeading: "What is set up for your clinic",
    included: [
      "Polite missed-call text-back from your clinic number during busy desk windows and after hours",
      "24/7 website assistant grounded strictly in your clinic's public information (hours, location, parking, treatments offered, direct insurance billing policy)",
      "Clear assistant disclosure and strict privacy boundaries — never asks for sensitive medical details or diagnoses",
      "Clean callback queue ready for your reception team each morning",
      "Optional polite Google review follow-up flow (always optional, never incentivized)",
    ],
    steps: [
      {
        title: "Review clinic wording & privacy boundaries",
        desc: "We confirm exactly what the assistant may answer (hours, treatments, new-patient intake) and what goes straight to your front desk.",
      },
      {
        title: "Build & staff walkthrough",
        desc: "I set up the text-back and website chat on a private preview link so your clinic manager can test every response (1–2 weeks).",
      },
      {
        title: "Launch smoothly",
        desc: "Works alongside your existing clinic phone line and website without disrupting your practice management software.",
      },
    ],
    proofNote:
      "Honest note: I do not have a published dental clinic case study yet — my current live portfolio features GTA chauffeur, commercial fleet, and HVAC service businesses. You can review those live builds to judge code and UX quality directly.",
    proofLink: { label: "See real client websites", href: "/portfolio" },
    relatedService: { label: "AI chatbot development in Toronto", href: "/services/ai-chatbots" },
    relatedGuide: {
      label: "AI receptionist vs answering service for small business",
      href: "/guides/ai-receptionist-vs-answering-service",
    },
    faqs: [
      {
        question: "Does the AI give dental advice or collect private health records?",
        answer:
          "No. It is strictly limited to scheduling callbacks and answering public clinic questions (hours, services, location, new-patient availability). Clinical questions go directly to your clinic staff.",
      },
      {
        question: "Will patients know they are messaging an AI assistant?",
        answer:
          "Yes. Transparency is built in — the website assistant clearly introduces itself as an automated assistant and passes anything sensitive straight to your front desk.",
      },
      {
        question: "How much does clinic setup cost?",
        answer:
          "Quoted individually in writing after a short discovery call based on your clinic's workflow — no public prices and no hidden fees.",
      },
    ],
  },
  {
    slug: "landscaping",
    tradeId: "landscaping",
    name: "Landscaping & snow companies",
    seoTitle: "AI Front Desk for Landscaping Companies Toronto",
    seoDescription:
      "Missed-call text-back and 24/7 quote capture for GTA landscaping, interlock, and snow removal companies. Book site visits while crews run equipment.",
    keywords: [
      "AI front desk for landscaping companies",
      "landscaping missed call text back GTA",
      "landscaping website lead capture Toronto",
    ],
    eyebrow: "Landscaping · Interlock & Snow · GTA",
    h1: "AI front desk for landscaping companies",
    openingAnswer:
      "Between mowers, compactors, and stone saws, landscaping owners rarely hear the phone ring during the workday — and spring interlock or winter snow inquiries fill up fast. An AI Front Desk replies to missed calls within seconds from your own number, collects property city and project type, and logs estimate requests so you finish the job on site without losing next month's pipeline.",
    problemHeading: "Why landscaping and interlock companies lose estimate calls",
    problems: [
      {
        title: "Loud job sites mean missed calls all day",
        detail:
          "Homeowners planning a backyard patio, sod install, or seasonal maintenance contact two or three landscapers during lunch and book whoever replies first.",
      },
      {
        title: "Seasonal spikes in spring and first snowfall",
        detail:
          "Call volume jumps overnight in April and November; without automatic intake, good leads sit unreturned in call logs.",
      },
      {
        title: "Unqualified small-job calls eat up estimator driving time",
        detail:
          "Asking project type (maintenance, interlock, grading, commercial snow) and GTA city up front helps you prioritize the right site visits.",
      },
    ],
    includedHeading: "What is set up for your landscaping business",
    included: [
      "Instant missed-call text-back from your business number while crews are running equipment",
      "Short qualification flow capturing project type (interlock, maintenance, design-build, snow) and city",
      "24/7 website assistant and simple estimate request form built for phones",
      "Lead records logged to your sheet or CRM with immediate owner alerts",
      "Automatic polite Google review requests sent after completed backyard projects",
    ],
    steps: [
      {
        title: "Map seasonal services & service areas",
        desc: "We list your core GTA zones and separate high-value hardscaping/commercial contracts from quick lawn calls.",
      },
      {
        title: "Build & test",
        desc: "I configure your text-back replies, quote form, and website assistant in 1–2 weeks for your review.",
      },
      {
        title: "Launch & track",
        desc: "Every missed call and website inquiry arrives organized so you book site visits in minutes at the end of the day.",
      },
    ],
    proofNote:
      "See live websites built for Canadian fleet and local service operators directly by Faraz Ahmed.",
    proofLink: { label: "See real client work", href: "/portfolio" },
    relatedService: { label: "Website development in Toronto", href: "/services/website-development" },
    relatedGuide: {
      label: "How much does a small business website cost in Toronto?",
      href: "/guides/small-business-website-cost-toronto",
    },
    faqs: [
      {
        question: "Can we switch wording between summer landscaping and winter snow?",
        answer:
          "Yes. Seasonal wording updates are simple and can be handled on request or under an ongoing Care Plan.",
      },
      {
        question: "Does the AI quote patio or lawn prices?",
        answer:
          "No. It collects property city, project type, and rough timing so you can confirm a site visit and quote in writing.",
      },
      {
        question: "How is pricing quoted?",
        answer:
          "Every project is quoted individually in writing after a short free discovery call — no public price list and no hidden fees.",
      },
    ],
  },
  {
    slug: "restaurants",
    tradeId: "restaurants",
    name: "Restaurants & catering",
    seoTitle: "Restaurant Website & AI Front Desk Toronto",
    seoDescription:
      "Fast mobile restaurant websites and rush-hour missed-call text-back in Toronto. Clear menus, group reservation capture, catering inquiries, and Google reviews.",
    keywords: [
      "restaurant website Toronto",
      "restaurant missed call text back Toronto",
      "catering inquiry website Toronto",
    ],
    eyebrow: "Restaurants · Reservations & Catering · Toronto & GTA",
    h1: "Restaurant websites and rush-hour call capture in Toronto",
    openingAnswer:
      "During Friday dinner rush, your host stand is seating guests and cannot answer every call asking about hours, dietary options, or a table for eight — and diners trying to read a slow PDF menu on their phone often pick another spot. I build fast, mobile-first restaurant websites with readable menus, catering inquiry flows, and optional missed-call text-back so rush-hour calls still turn into bookings.",
    problemHeading: "Where Toronto restaurants lose diners and catering orders",
    problems: [
      {
        title: "Phone rings nonstop during dinner rush",
        detail:
          "Callers asking for group tables or event catering hang up when the line rings out while hosts are seating tables.",
      },
      {
        title: "Slow websites and pinch-to-zoom PDF menus on mobile",
        detail:
          "Most diners check your menu, hours, and location on a phone ten minutes before deciding where to eat.",
      },
      {
        title: "High-margin catering inquiries have no clear form",
        detail:
          "Office lunches and family events require a simple form capturing date, headcount, and menu preference — not buried email links.",
      },
    ],
    includedHeading: "What I build for restaurants",
    included: [
      "Fast, mobile-first website with clean web menus (no painful PDF pinching), hours, and location links",
      "Direct group-booking and catering inquiry form capturing event date, headcount, and contact details",
      "Optional rush-hour missed-call text-back and website assistant answering hours, parking, halal/dietary, and reservation link questions",
      "Clean local SEO structure and Google Business Profile alignment",
      "Polite post-event Google review request links for catering and private dining guests",
    ],
    steps: [
      {
        title: "Review menu, bookings & catering flow",
        desc: "We confirm how you take table bookings today (OpenTable, Resy, phone, or direct form) and what catering requests you want more of.",
      },
      {
        title: "Build & preview on phone",
        desc: "I build your site and rush-hour message flow on a private link so you can check every menu section on your phone (typically 1–2 weeks).",
      },
      {
        title: "Launch cleanly",
        desc: "Publish on your domain with fast mobile load times and direct lead alerts for group and catering inquiries.",
      },
    ],
    proofNote:
      "Honest note: My live portfolio currently features GTA chauffeur, commercial fleet, and HVAC websites — open them on your phone to check mobile speed and clarity directly.",
    proofLink: { label: "See real client work", href: "/portfolio" },
    relatedService: { label: "Website development in Toronto", href: "/services/website-development" },
    relatedGuide: {
      label: "How much does a small business website cost in Toronto?",
      href: "/guides/small-business-website-cost-toronto",
    },
    faqs: [
      {
        question: "Can you link to our existing reservation or online ordering platform?",
        answer:
          "Yes. Your website links cleanly to whichever reservation or pickup ordering system you already use, while capturing group and catering leads directly.",
      },
      {
        question: "Will we be able to update menu items and seasonal hours?",
        answer:
          "Yes — we can build on WordPress so your manager updates menus directly, or handle quick monthly updates under a Care Plan.",
      },
      {
        question: "How much does a restaurant website cost?",
        answer:
          "Every project is quoted individually in writing after a short discovery call — no public price list and no hidden fees.",
      },
    ],
  },
  {
    slug: "trucking",
    tradeId: "trucking",
    name: "Trucking & Logistics",
    seoTitle: "Websites & AI Systems for Trucking Companies Toronto",
    seoDescription:
      "Commercial fleet websites, freight quote request forms, driver recruitment flows, after-hours enquiry capture, and email automation for Canadian trucking companies.",
    keywords: [
      "trucking company website development Canada",
      "freight quote website Toronto",
      "AI dispatch enquiry assistant trucking",
    ],
    eyebrow: "Trucking & Logistics · Fleet & Freight · GTA & Canada",
    h1: "Websites & AI enquiry systems for trucking companies",
    openingAnswer:
      "Shippers and freight brokers evaluate your carrier within seconds of landing on your website — and dispatchers cannot always stop to answer after-hours lane questions or repetitive recruitment calls. I build commercial fleet websites with structured freight quote flows, driver recruitment enquiry forms, after-hours missed-call text-back, and AI email drafting so every serious enquiry lands organized with your dispatch team.",
    problemHeading: "Where trucking and logistics companies lose shipper enquiries",
    problems: [
      {
        title: "Outdated or vague fleet sites slow down shipper vetting",
        detail:
          "Commercial shippers and brokers want to confirm your equipment types, service lanes, and safety professionalism quickly without calling just to ask what you haul.",
      },
      {
        title: "After-hours freight enquiries go unanswered until morning",
        detail:
          "Load requests and urgent lane checks come in early mornings, evenings, and weekends. When calls hit voicemail without a structured follow-up, brokers move to the next carrier.",
      },
      {
        title: "Dispatch inboxes get buried in repetitive questions and recruiting messages",
        detail:
          "Separating serious freight quote requests from routine lane questions and driver applications saves dispatchers hours of phone tag every week.",
      },
    ],
    includedHeading: "What is built for your trucking and logistics business",
    included: [
      "Commercial fleet website presenting your equipment, hauling capabilities, service lanes, and company credibility cleanly on desktop and mobile",
      "Structured freight quote request forms capturing pickup and drop-off locations, freight type, equipment needed, and target date",
      "Dedicated driver recruitment enquiry forms separating applicant details cleanly from customer freight requests",
      "After-hours freight enquiry capture and missed-call text-back from your own business number so callers can share lane details right away",
      "AI-powered dispatch enquiry assistance and email automation that sorts incoming messages and drafts replies for dispatcher review (never quoting rates without your approval)",
      "Customer enquiry management logged durably to your sheet or CRM before alerts go out, plus optional short-form fleet and recruitment video editing",
    ],
    steps: [
      {
        title: "Map your fleet, lanes & dispatch workflow",
        desc: "On a free discovery call, we review your equipment, primary corridors, how quotes reach dispatch today, and whether you also recruit drivers online.",
      },
      {
        title: "Build & test on a private preview link",
        desc: "I build your commercial fleet site, freight quote and recruitment forms, and optional AI inbox or text-back assistant (typically 1–2 weeks for focused builds, 2–4 weeks for larger setups).",
      },
      {
        title: "Launch & hand over cleanly",
        desc: "Go live on your domain and phone line with every freight quote and recruitment form routed straight to the right person on your team.",
      },
    ],
    proofNote:
      "Real trucking work: I built the commercial fleet website and freight quote flow for STN Trucking Ltd. — open the live project to check the structure and mobile experience directly.",
    proofLink: { label: "See the STN Trucking Ltd. project", href: "/portfolio/stn-trucking-ltd" },
    relatedService: { label: "Website development in Toronto", href: "/services/website-development" },
    relatedGuide: {
      label: "How much does a small business website cost in Toronto?",
      href: "/guides/small-business-website-cost-toronto",
    },
    faqs: [
      {
        question: "Will the AI ever quote freight rates or confirm truck availability automatically?",
        answer:
          "No. Because rates depend on lane, load weight, timing, and equipment availability, the AI only collects the structured load details and drafts a reply or forwards the summary to your dispatcher for approval.",
      },
      {
        question: "Can we keep driver recruitment enquiries separate from shipper freight quotes?",
        answer:
          "Yes. Driver applications and shipper freight requests use separate structured forms and inbox labels so dispatchers see freight quotes immediately while hiring enquiries route to the right person.",
      },
      {
        question: "Can you also edit short-form videos for fleet branding or driver hiring?",
        answer:
          "Yes. I edit Reels, TikToks, and Shorts from raw phone clips of your trucks, yard, and team with clean captions to support shipper trust and driver recruitment.",
      },
      {
        question: "How is a trucking website or AI system priced?",
        answer:
          "Every project is quoted individually in writing after a short discovery call based on your pages, forms, and integrations — no public price list and no hidden fees.",
      },
    ],
  },
];

export function getIndustryBySlug(slug: string): IndustryPageData | undefined {
  return INDUSTRIES_DATA.find((item) => item.slug === slug);
}
