import { DiscoveryCandidate } from "./types";

const CITY_COORDS: Record<string, { lat: number; lon: number; radiusM: number }> = {
  Toronto: { lat: 43.6532, lon: -79.3832, radiusM: 12000 },
  Etobicoke: { lat: 43.6205, lon: -79.5132, radiusM: 9000 },
  Mississauga: { lat: 43.589, lon: -79.6441, radiusM: 11000 },
  Brampton: { lat: 43.7315, lon: -79.7624, radiusM: 11000 },
  Vaughan: { lat: 43.8361, lon: -79.4983, radiusM: 10000 },
  Markham: { lat: 43.8561, lon: -79.337, radiusM: 10000 },
  "Richmond Hill": { lat: 43.8828, lon: -79.4403, radiusM: 9000 },
  Oakville: { lat: 43.4675, lon: -79.6877, radiusM: 9500 },
  Scarborough: { lat: 43.7731, lon: -79.2578, radiusM: 10000 },
  "North York": { lat: 43.7615, lon: -79.4111, radiusM: 9500 },
};

const INDUSTRY_OSM_FILTERS: Record<string, string[]> = {
  "HVAC companies": ['["craft"="hvac"]', '["name"~"HVAC|Heating|Cooling|Furnace|Air Conditioning",i]'],
  "Plumbing companies": ['["craft"="plumber"]', '["name"~"Plumbing|Plumber|Drain",i]'],
  "Roofing companies": ['["craft"="roofer"]', '["name"~"Roofing|Roofers",i]'],
  "Electrical contractors": ['["craft"="electrician"]', '["name"~"Electric|Electrical",i]'],
  "Limousine companies": ['["name"~"Limo|Limousine|Chauffeur|Black Car",i]'],
  "Trucking companies": ['["name"~"Trucking|Freight|Transport|Logistics|Hauling",i]'],
  "Landscaping businesses": ['["craft"="gardener"]', '["name"~"Landscaping|Interlock|Lawn",i]'],
  Restaurants: ['["amenity"="restaurant"]'],
  "Dental clinics": ['["amenity"="dentist"]', '["healthcare"="dentist"]'],
  "Construction companies": ['["office"="construction_company"]', '["craft"="builder"]'],
  "Cleaning companies": ['["craft"="cleaning"]', '["name"~"Cleaning|Janitorial|Maid",i]'],
  "Auto repair businesses": ['["shop"="car_repair"]'],
  "Real estate businesses": ['["office"="estate_agent"]'],
};

function defaultRecommendedService(industry: string, hasWebsite: boolean): string {
  if (!hasWebsite) return "Website Development";
  const low = industry.toLowerCase();
  if (low.includes("limo")) return "Custom Limo Booking Website";
  if (low.includes("truck")) return "Freight Quote Website";
  if (low.includes("hvac") || low.includes("plumb") || low.includes("roof") || low.includes("electr")) {
    return "AI Front Desk (Suitability Exploration)";
  }
  if (low.includes("dental")) return "AI Chatbot & Website Refresh";
  return "Website Development & AI Automation";
}

function normalizeWebsiteUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const clean = raw.trim();
  if (!clean) return null;
  try {
    const withScheme = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;
    const u = new URL(withScheme);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function discoverBusinesses(input: {
  industry: string;
  city: string;
  websiteFilter?: "all" | "has_website" | "no_website";
  limit?: number;
}): Promise<{
  ok: boolean;
  providerUsed: "google_places" | "openstreetmap_overpass";
  googlePlacesConfigured: boolean;
  candidates: DiscoveryCandidate[];
  notice?: string;
}> {
  const limit = Math.max(1, Math.min(20, Number(input.limit) || 10));
  const city = CITY_COORDS[input.city] ? input.city : "Toronto";
  const industry = input.industry || "HVAC companies";
  const websiteFilter = input.websiteFilter || "all";
  const todayIso = new Date().toISOString().slice(0, 10);

  const googleKey = (process.env.GOOGLE_PLACES_API_KEY || "").trim();

  // 1. Official Google Places API (New) when authorized key is configured
  if (googleKey) {
    try {
      const coords = CITY_COORDS[city];
      const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
        method: "POST",
        signal: AbortSignal.timeout(12_000),
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": googleKey,
          "X-Goog-FieldMask":
            "places.displayName,places.formattedAddress,places.websiteUri,places.googleMapsUri,places.nationalPhoneNumber",
        },
        body: JSON.stringify({
          textQuery: `${industry} in ${city}, Ontario, Canada`,
          pageSize: Math.min(20, limit * 2),
          locationBias: {
            circle: {
              center: { latitude: coords.lat, longitude: coords.lon },
              radius: coords.radiusM,
            },
          },
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          places?: Array<{
            displayName?: { text?: string };
            formattedAddress?: string;
            websiteUri?: string;
            googleMapsUri?: string;
            nationalPhoneNumber?: string;
          }>;
        };

        const rawPlaces = Array.isArray(data.places) ? data.places : [];
        const mapped: DiscoveryCandidate[] = rawPlaces
          .filter((p) => Boolean(p.displayName?.text))
          .map((p) => {
            const site = normalizeWebsiteUrl(p.websiteUri);
            const hasWebsite = Boolean(site);
            return {
              businessName: String(p.displayName?.text || "").trim(),
              industry,
              city,
              officialWebsite: site,
              publicContactChannel: p.nationalPhoneNumber || site || p.googleMapsUri || null,
              websiteAvailability: hasWebsite
                ? ("has_website" as const)
                : ("no_website_listed" as const),
              sourceUrl: p.googleMapsUri || "https://maps.google.com/",
              sourceProvider: "google_places" as const,
              researchDate: todayIso,
              identifiedOpportunities: hasWebsite
                ? ["Public website listed — run non-invasive Website Audit before drafting outreach."]
                : ["No official website listed on public profile — verify whether business needs a website."],
              recommendedService: defaultRecommendedService(industry, hasWebsite),
              qualificationStatus: "Researched Prospect" as const,
            };
          })
          .filter((c) => {
            if (websiteFilter === "has_website") return c.websiteAvailability === "has_website";
            if (websiteFilter === "no_website") return c.websiteAvailability === "no_website_listed";
            return true;
          })
          .slice(0, limit);

        return {
          ok: true,
          providerUsed: "google_places",
          googlePlacesConfigured: true,
          candidates: mapped,
          notice:
            "Results sourced via official Google Places API (New). Respect Google Maps Platform attribution and caching terms.",
        };
      }
    } catch (err) {
      console.warn("[Discovery] Google Places API failed, falling back to OSM Overpass:", err);
    }
  }

  // 2. OpenStreetMap Overpass API (Permitted open ODbL public directory — zero cost, no scraping)
  const coords = CITY_COORDS[city];
  const filters = INDUSTRY_OSM_FILTERS[industry] || ['["office"]'];
  const unionClauses = filters
    .map(
      (f) =>
        `node${f}(around:${coords.radiusM},${coords.lat},${coords.lon});way${f}(around:${coords.radiusM},${coords.lat},${coords.lon});`
    )
    .join("");
  const ql = `[out:json][timeout:14];(${unionClauses});out center tags ${Math.min(40, limit * 3)};`;

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      signal: AbortSignal.timeout(15_000),
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "AIByFarazCRM/1.0 (+https://www.aibyfaraz.com)",
      },
      body: `data=${encodeURIComponent(ql)}`,
    });

    if (!res.ok) {
      return {
        ok: false,
        providerUsed: "openstreetmap_overpass",
        googlePlacesConfigured: Boolean(googleKey),
        candidates: [],
        notice:
          "OpenStreetMap Overpass directory is temporarily busy. Configure GOOGLE_PLACES_API_KEY in Vercel for dedicated Google Places discovery, or retry in a moment.",
      };
    }

    const data = (await res.json()) as {
      elements?: Array<{
        type: string;
        id: number;
        tags?: Record<string, string>;
      }>;
    };

    const seenNames = new Set<string>();
    const candidates: DiscoveryCandidate[] = [];

    for (const el of data.elements || []) {
      const tags = el.tags || {};
      const name = (tags.name || "").trim();
      if (!name || name.length < 2) continue;
      const key = name.toLowerCase();
      if (seenNames.has(key)) continue;
      seenNames.add(key);

      const site = normalizeWebsiteUrl(tags.website || tags["contact:website"] || tags.url);
      const hasWebsite = Boolean(site);
      if (websiteFilter === "has_website" && !hasWebsite) continue;
      if (websiteFilter === "no_website" && hasWebsite) continue;

      const publicChannel =
        tags["contact:phone"] || tags.phone || site || `https://www.openstreetmap.org/${el.type}/${el.id}`;

      candidates.push({
        businessName: name,
        industry,
        city: tags["addr:city"] || city,
        officialWebsite: site,
        publicContactChannel: publicChannel,
        websiteAvailability: hasWebsite ? "has_website" : "no_website_listed",
        sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        sourceProvider: "openstreetmap_overpass",
        researchDate: todayIso,
        identifiedOpportunities: hasWebsite
          ? ["Public website listed on OpenStreetMap — run Analyze Business Website to verify real opportunities."]
          : ["No website tag listed in OpenStreetMap — manually verify before assuming no site exists."],
        recommendedService: defaultRecommendedService(industry, hasWebsite),
        qualificationStatus: "Researched Prospect",
      });

      if (candidates.length >= limit) break;
    }

    return {
      ok: true,
      providerUsed: "openstreetmap_overpass",
      googlePlacesConfigured: Boolean(googleKey),
      candidates,
      notice: googleKey
        ? "Returned via OpenStreetMap Overpass fallback (ODbL)."
        : "Sourced via OpenStreetMap Overpass API (free ODbL public directory). Add GOOGLE_PLACES_API_KEY in Vercel Environment Variables to enable official Google Places discovery as well.",
    };
  } catch {
    return {
      ok: false,
      providerUsed: "openstreetmap_overpass",
      googlePlacesConfigured: Boolean(googleKey),
      candidates: [],
      notice:
        "Could not reach OpenStreetMap Overpass right now. Add GOOGLE_PLACES_API_KEY for dedicated Google Places API discovery or add prospects manually.",
    };
  }
}
