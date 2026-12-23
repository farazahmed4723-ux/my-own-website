export interface ExampleMessage {
  time: string;
  sender: "system" | "business" | "customer";
  label?: string;
  text: string;
}

export interface TradeProfile {
  id: string;
  label: string;
  shortLabel: string;
  heroHeadline: string;
  outcomeLine: string;
  href: string;
  /**
   * [PLACEHOLDER / EDITABLE DEFAULT RANGES]
   * Editable example job-value presets for the Missed-Call Calculator.
   * Marked in report for Faraz to confirm or adjust.
   */
  defaultJobValue: number;
  jobValuePresets: number[];
  exampleTitle: string;
  exampleMessages: ExampleMessage[];
}

export const TRADES: TradeProfile[] = [
  {
    id: "plumbing",
    label: "Plumbing",
    shortLabel: "Plumbing",
    heroHeadline: "On a job with your hands full? The next plumber gets the call.",
    outcomeLine: "Reply to emergency leak and drain calls in seconds while you are under a sink.",
    href: "/industries/plumbing",
    defaultJobValue: 350,
    jobValuePresets: [200, 350, 600, 1200],
    exampleTitle: "Plumbing call — after-hours leak",
    exampleMessages: [
      {
        time: "9:42 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed while crew is finishing an emergency shut-off.",
      },
      {
        time: "9:42 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Sorry we missed your call — we are on a job right now. Is this for a leak, clog, or water heater? Reply with your area and we will get you scheduled.",
      },
      {
        time: "9:44 PM",
        sender: "customer",
        text: "Basement pipe dripping near Mississauga Rd. Can someone come tomorrow morning?",
      },
      {
        time: "9:45 PM",
        sender: "business",
        text: "Got it — I have you down for Mississauga, morning slot. What is your name and best address so we can confirm the window?",
      },
      {
        time: "9:47 PM",
        sender: "system",
        label: "Job booked",
        text: "Lead details and morning slot saved and sent straight to the owner.",
      },
    ],
  },
  {
    id: "hvac",
    label: "HVAC",
    shortLabel: "HVAC",
    heroHeadline: "On a furnace install when the phone rings? Keep that booking.",
    outcomeLine: "Capture no-heat and AC breakdown calls instantly during peak GTA weather.",
    href: "/industries/hvac",
    defaultJobValue: 550,
    jobValuePresets: [250, 550, 1200, 4500],
    exampleTitle: "HVAC call — furnace stopped running",
    exampleMessages: [
      {
        time: "8:15 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed while technician is on a service call.",
      },
      {
        time: "8:15 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Thanks for calling — our techs are with a customer. Need heating, AC repair, or a quote? Reply here with your city and issue.",
      },
      {
        time: "8:17 PM",
        sender: "customer",
        text: "Furnace blowing cold air in North York. Need someone first thing tomorrow.",
      },
      {
        time: "8:18 PM",
        sender: "business",
        text: "We serve North York. Share your name and street address and we will hold an 8–10 AM diagnostic visit for you.",
      },
      {
        time: "8:20 PM",
        sender: "system",
        label: "Job booked",
        text: "Diagnostic visit logged and owner notified immediately.",
      },
    ],
  },
  {
    id: "roofing",
    label: "Roofing",
    shortLabel: "Roofing",
    heroHeadline: "Up on a ladder when a homeowner calls? Do not lose the inspection.",
    outcomeLine: "Turn storm-leak and roof quote calls into booked inspections while on site.",
    href: "/industries/roofing",
    defaultJobValue: 1800,
    jobValuePresets: [500, 1800, 4500, 9000],
    exampleTitle: "Roofing call — shingle repair inquiry",
    exampleMessages: [
      {
        time: "3:18 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed while crew is up on a roof.",
      },
      {
        time: "3:18 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Sorry we missed you — we are on a roof right now. Looking for a leak repair or a full roof quote? Reply with your city and we will set up an inspection.",
      },
      {
        time: "3:20 PM",
        sender: "customer",
        text: "Lost shingles in last night's wind in Etobicoke. Free estimate?",
      },
      {
        time: "3:21 PM",
        sender: "business",
        text: "Yes, we inspect in Etobicoke. Reply with your name and preferred day this week and we will lock in a time.",
      },
      {
        time: "3:23 PM",
        sender: "system",
        label: "Inspection booked",
        text: "Homeowner details captured and sent to the estimator.",
      },
    ],
  },
  {
    id: "electrical",
    label: "Electrical",
    shortLabel: "Electrical",
    heroHeadline: "Hands in a panel when a call comes in? Text them back in seconds.",
    outcomeLine: "Book panel upgrades, EV charger installs, and troubleshooting calls hands-free.",
    href: "/industries/electrical",
    defaultJobValue: 450,
    jobValuePresets: [250, 450, 1200, 2800],
    exampleTitle: "Electrical call — EV charger quote",
    exampleMessages: [
      {
        time: "5:06 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed during a panel inspection.",
      },
      {
        time: "5:06 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Sorry we missed your call — we are on site. Need a repair, EV charger, or panel quote? Text your city and job details here.",
      },
      {
        time: "5:08 PM",
        sender: "customer",
        text: "Need a Level 2 EV charger installed in Brampton garage.",
      },
      {
        time: "5:09 PM",
        sender: "business",
        text: "We install EV chargers across Brampton. Share your name and whether your panel is 100A or 200A, and we will book a quick estimate call.",
      },
      {
        time: "5:11 PM",
        sender: "system",
        label: "Estimate scheduled",
        text: "Lead qualified and sent straight to the master electrician.",
      },
    ],
  },
  {
    id: "limo",
    label: "Limo & Chauffeur",
    shortLabel: "Limo & Chauffeur",
    heroHeadline: "Behind the wheel when an airport pickup calls? Capture the trip.",
    outcomeLine: "Take airport, wedding, and corporate quote requests while you are driving.",
    href: "/services/limo-website-development",
    defaultJobValue: 220,
    jobValuePresets: [120, 220, 450, 1100],
    exampleTitle: "Limo call — late-night Pearson pickup",
    exampleMessages: [
      {
        time: "11:08 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed while chauffeur is on a client transfer.",
      },
      {
        time: "11:08 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Sorry we missed your call — we are with a passenger. Reply with your pickup, drop-off, date, time, and passenger count for a quick quote.",
      },
      {
        time: "11:10 PM",
        sender: "customer",
        text: "Pearson Terminal 1 to Oakville, tomorrow 6:30 PM, 3 passengers + 4 bags.",
      },
      {
        time: "11:11 PM",
        sender: "business",
        text: "Thank you — an executive SUV fits 3 passengers and 4 bags comfortably. Reply with your name and flight number so dispatch can confirm availability and rate.",
      },
      {
        time: "11:13 PM",
        sender: "system",
        label: "Quote request logged",
        text: "Trip details sent to dispatch for quick confirmation.",
      },
    ],
  },
  {
    id: "trucking",
    label: "Trucking & Logistics",
    shortLabel: "Trucking",
    heroHeadline: "Dispatch busy on active loads? Capture freight quotes cleanly.",
    outcomeLine: "Collect shipper lane details, driver applications, and after-hours freight enquiries automatically.",
    href: "/industries/trucking",
    defaultJobValue: 800,
    jobValuePresets: [400, 800, 1800, 4000],
    exampleTitle: "Trucking call — after-hours freight quote request",
    exampleMessages: [
      {
        time: "7:35 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming shipper call missed after regular dispatch hours.",
      },
      {
        time: "7:35 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Thanks for calling — our dispatch desk is away from the phone right now. Reply with your pickup city, drop-off, equipment type, and target date for a freight quote.",
      },
      {
        time: "7:37 PM",
        sender: "customer",
        text: "Need a 53ft dry van from Brampton to Montreal tomorrow morning, 22 pallets.",
      },
      {
        time: "7:38 PM",
        sender: "business",
        text: "Got it — 53ft dry van, Brampton to Montreal, 22 pallets for tomorrow morning. Share your name and company email so dispatch can confirm availability and rate.",
      },
      {
        time: "7:40 PM",
        sender: "system",
        label: "Freight enquiry logged",
        text: "Structured lane request saved to dispatch queue without quoting an unapproved rate.",
      },
    ],
  },
  {
    id: "dental",
    label: "Dental & Clinics",
    shortLabel: "Dental & Clinics",
    heroHeadline: "Front desk busy with patients? Never lose a new-patient call.",
    outcomeLine: "Answer common clinic questions and capture appointment requests after hours.",
    href: "/industries/dental-clinics",
    defaultJobValue: 400,
    jobValuePresets: [200, 400, 800, 1800],
    exampleTitle: "Dental clinic — evening new-patient call",
    exampleMessages: [
      {
        time: "7:24 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call received after clinic front desk closed.",
      },
      {
        time: "7:24 PM",
        sender: "business",
        label: "Automatic text back (from clinic number)",
        text: "Thanks for calling our clinic. Our front desk is closed for the evening — are you looking for a cleaning, check-up, or urgent toothache visit?",
      },
      {
        time: "7:26 PM",
        sender: "customer",
        text: "New patient looking for a cleaning and check-up next week.",
      },
      {
        time: "7:27 PM",
        sender: "business",
        text: "We welcome new patients. Reply with your name and preferred morning or afternoon days and our front desk will confirm your appointment first thing tomorrow.",
      },
      {
        time: "7:29 PM",
        sender: "system",
        label: "Appointment request saved",
        text: "Patient callback details queued for front desk opening.",
      },
    ],
  },
  {
    id: "landscaping",
    label: "Landscaping",
    shortLabel: "Landscaping",
    heroHeadline: "Running equipment when a homeowner calls? Book the estimate anyway.",
    outcomeLine: "Respond immediately to lawn, interlock, and snow removal quote inquiries.",
    href: "/industries/landscaping",
    defaultJobValue: 900,
    jobValuePresets: [250, 900, 2500, 6000],
    exampleTitle: "Landscaping call — interlock patio inquiry",
    exampleMessages: [
      {
        time: "1:40 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed over mower and stone-saw noise.",
      },
      {
        time: "1:40 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Sorry we missed your call — our crew is on site. Looking for maintenance, interlock, or a yard project? Text your city and what you need.",
      },
      {
        time: "1:42 PM",
        sender: "customer",
        text: "Backyard patio stone work in Vaughan. Can you come look this week?",
      },
      {
        time: "1:43 PM",
        sender: "business",
        text: "We work across Vaughan. Send your name and best afternoon for a quick site visit and we will confirm.",
      },
      {
        time: "1:45 PM",
        sender: "system",
        label: "Site visit requested",
        text: "Project notes and contact saved for the estimator.",
      },
    ],
  },
  {
    id: "restaurants",
    label: "Restaurants",
    shortLabel: "Restaurants",
    heroHeadline: "Kitchen slammed at dinner rush? Capture reservations and catering.",
    outcomeLine: "Answer hours, menu, and group-booking questions automatically during rush hour.",
    href: "/industries/restaurants",
    defaultJobValue: 180,
    jobValuePresets: [80, 180, 450, 1200],
    exampleTitle: "Restaurant call — weekend group table",
    exampleMessages: [
      {
        time: "6:50 PM",
        sender: "system",
        label: "Missed call",
        text: "Incoming call missed during Friday dinner rush.",
      },
      {
        time: "6:50 PM",
        sender: "business",
        label: "Automatic text back (from your number)",
        text: "Thanks for calling — our hosts are seating guests right now. Looking to book a table, check hours, or ask about group catering?",
      },
      {
        time: "6:51 PM",
        sender: "customer",
        text: "Looking for a table for 8 tomorrow at 7:30 PM.",
      },
      {
        time: "6:52 PM",
        sender: "business",
        text: "Got it — party of 8 for tomorrow at 7:30 PM. Reply with your name and our host will text back to confirm your table.",
      },
      {
        time: "6:54 PM",
        sender: "system",
        label: "Reservation captured",
        text: "Group booking request sent to the host stand.",
      },
    ],
  },
];

export const OTHER_TRADE: TradeProfile = {
  id: "other",
  label: "Another trade",
  shortLabel: "Other",
  heroHeadline: "Never miss another booking call.",
  outcomeLine: "I build websites and AI front desks for every kind of service business.",
  href: "/contact?trade=other",
  defaultJobValue: 400,
  jobValuePresets: [150, 400, 1000, 2500],
  exampleTitle: "Service business — missed after-hours call",
  exampleMessages: [
    {
      time: "9:42 PM",
      sender: "system",
      label: "Missed call",
      text: "Incoming customer call missed after business hours.",
    },
    {
      time: "9:42 PM",
      sender: "business",
      label: "Automatic text back (from your number)",
      text: "Sorry we missed your call — we are away from the phone right now. Reply with what you need and your area, and we will get you scheduled.",
    },
    {
      time: "9:44 PM",
      sender: "customer",
      text: "Looking for a quote for service in Toronto later this week.",
    },
    {
      time: "9:45 PM",
      sender: "business",
      text: "We serve Toronto and the GTA. Share your name and best time to talk and we will follow up to confirm.",
    },
    {
      time: "9:47 PM",
      sender: "system",
      label: "Lead captured",
      text: "Inquiry saved and owner notified immediately.",
    },
  ],
};

export function getTradeById(id?: string | null): TradeProfile {
  if (!id) return OTHER_TRADE;
  const normalized = id.toLowerCase().trim();
  return (
    TRADES.find(
      (t) =>
        t.id === normalized ||
        t.label.toLowerCase() === normalized ||
        t.shortLabel.toLowerCase() === normalized
    ) || OTHER_TRADE
  );
}
