import { ChatMessage, AIProviderName, AIProviderConfig } from "./types";
import { buildSystemPrompt } from "./systemPrompt";
import { CustomKnowledgeEntry } from "./knowledgeStore";
import { SalesQualificationState } from "./salesQualification";

export interface ActiveProviderStatus {
  provider: AIProviderName;
  model: string;
  hasKey: boolean;
  availableProviders: {
    gemini: boolean;
    openai: boolean;
    anthropic: boolean;
  };
}

/**
 * Detects available server-side AI credentials and selects the active provider.
 * Priority: Gemini -> OpenAI -> Anthropic -> Multilingual Verified Knowledge Engine
 */
export function getActiveProviderConfig(): AIProviderConfig {
  const forced = process.env.AI_PROVIDER?.toLowerCase() as AIProviderName | undefined;

  const geminiKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GOOGLE_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;

  if (forced === "gemini" && geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
    };
  }
  if (forced === "openai" && openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }
  if (forced === "anthropic" && anthropicKey) {
    return {
      provider: "anthropic",
      apiKey: anthropicKey,
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-20241022",
    };
  }

  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL || "gemini-flash-lite-latest",
    };
  }
  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }
  if (anthropicKey) {
    return {
      provider: "anthropic",
      apiKey: anthropicKey,
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-20241022",
    };
  }

  return {
    provider: "fallback",
    model: "verified-multilingual-knowledge-engine-v3",
  };
}

export function getProviderHealth(): ActiveProviderStatus {
  const config = getActiveProviderConfig();
  const geminiKey = Boolean(
    process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GOOGLE_API_KEY
  );
  const openaiKey = Boolean(process.env.OPENAI_API_KEY);
  const anthropicKey = Boolean(process.env.ANTHROPIC_API_KEY);

  return {
    provider: config.provider,
    model: config.model || "default",
    hasKey: Boolean(config.apiKey),
    availableProviders: {
      gemini: geminiKey,
      openai: openaiKey,
      anthropic: anthropicKey,
    },
  };
}

/**
 * Universal Streaming Generator
 * Yields string text tokens from the active LLM provider or falls back safely
 * to the grounded multilingual knowledge engine on outage/missing credentials.
 */
export async function* streamAIResponse(
  messages: ChatMessage[],
  knowledgeContext: string,
  options?: {
    qualification?: SalesQualificationState;
    matchedCustomEntries?: CustomKnowledgeEntry[];
  }
): AsyncGenerator<string, void, unknown> {
  const config = getActiveProviderConfig();
  const systemPrompt = buildSystemPrompt(knowledgeContext, options?.qualification);

  if (config.provider === "gemini" && config.apiKey) {
    try {
      yield* streamGemini(
        messages,
        systemPrompt,
        config.apiKey,
        config.model || "gemini-flash-lite-latest"
      );
      return;
    } catch (err) {
      console.warn("[AI Provider] Gemini stream failed, falling back:", err);
    }
  }

  if (config.provider === "openai" && config.apiKey) {
    try {
      yield* streamOpenAI(messages, systemPrompt, config.apiKey, config.model || "gpt-4o-mini");
      return;
    } catch (err) {
      console.warn("[AI Provider] OpenAI stream failed, falling back:", err);
    }
  }

  if (config.provider === "anthropic" && config.apiKey) {
    try {
      yield* streamAnthropic(
        messages,
        systemPrompt,
        config.apiKey,
        config.model || "claude-3-5-haiku-20241022"
      );
      return;
    } catch (err) {
      console.warn("[AI Provider] Anthropic stream failed, falling back:", err);
    }
  }

  yield* streamKnowledgeFallback(messages, options?.qualification, options?.matchedCustomEntries);
}

// ---------------------------------------------------------------------------
// 1. Google Gemini Streaming Implementation
// ---------------------------------------------------------------------------
async function* streamGemini(
  messages: ChatMessage[],
  systemPrompt: string,
  apiKey: string,
  model: string
): AsyncGenerator<string, void, unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`;

  const contents = messages
    .filter((m) => m.role === "user" || m.role === "assistant")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(22_000),
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 550,
        topP: 0.85,
      },
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Gemini API Error (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const jsonStr = trimmed.replace(/^data:\s*/, "").trim();
      if (jsonStr === "[DONE]") return;
      try {
        const parsed = JSON.parse(jsonStr);
        const parts = parsed?.candidates?.[0]?.content?.parts;
        if (Array.isArray(parts)) {
          for (const p of parts) {
            if (p.text) yield p.text;
          }
        }
      } catch {
        // partial chunk
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 2. OpenAI Streaming Implementation
// ---------------------------------------------------------------------------
async function* streamOpenAI(
  messages: ChatMessage[],
  systemPrompt: string,
  apiKey: string,
  model: string
): AsyncGenerator<string, void, unknown> {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(22_000),
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages
          .filter((m) => m.role === "user" || m.role === "assistant")
          .map((m) => ({ role: m.role, content: m.content })),
      ],
      temperature: 0.3,
      max_tokens: 500,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`OpenAI API Error (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const dataStr = trimmed.replace(/^data:\s*/, "").trim();
      if (dataStr === "[DONE]") return;
      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content;
        if (delta) yield delta;
      } catch {
        // partial chunk
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 3. Anthropic Claude Streaming Implementation
// ---------------------------------------------------------------------------
async function* streamAnthropic(
  messages: ChatMessage[],
  systemPrompt: string,
  apiKey: string,
  model: string
): AsyncGenerator<string, void, unknown> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    signal: AbortSignal.timeout(22_000),
    body: JSON.stringify({
      model,
      system: systemPrompt,
      messages: messages
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role, content: m.content })),
      max_tokens: 500,
      temperature: 0.3,
      stream: true,
    }),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Anthropic API Error (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) continue;
      const dataStr = trimmed.replace(/^data:\s*/, "").trim();
      try {
        const parsed = JSON.parse(dataStr);
        if (parsed.type === "content_block_delta" && parsed.delta?.text) {
          yield parsed.delta.text;
        }
      } catch {
        // ignore
      }
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Multilingual Grounded Knowledge Engine Fallback (English / Urdu / Roman Urdu)
// ---------------------------------------------------------------------------
function detectLanguage(text: string): "urdu" | "roman_urdu" | "english" {
  if (/[\u0600-\u06FF]/.test(text)) return "urdu";
  const lower = text.toLowerCase();
  const romanMarkers = [
    "salam",
    "assalam",
    "kya",
    "kia",
    "hai",
    "hain",
    "kitna",
    "kharcha",
    "qeemat",
    "paisay",
    "banwani",
    "banwana",
    "chahiye",
    "chahie",
    "kaise",
    "kese",
    "kaam",
    "mujhe",
    "mjhe",
    "aap",
    "ap ",
    "krna",
    "karna",
    "btao",
    "batao",
    "bataiye",
    "rabta",
    "waqt",
  ];
  const matches = romanMarkers.filter((m) => lower.includes(m)).length;
  return matches >= 1 ? "roman_urdu" : "english";
}

async function* streamKnowledgeFallback(
  messages: ChatMessage[],
  qualification?: SalesQualificationState,
  matchedCustomEntries?: CustomKnowledgeEntry[]
): AsyncGenerator<string, void, unknown> {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const q = lastUserMsg.toLowerCase();
  const lang = detectLanguage(lastUserMsg);

  // Check if an owner-edited custom knowledge entry directly matches the latest query
  const directCustomMatch = (matchedCustomEntries || []).find((entry) => {
    const titleWords = entry.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 4);
    const kwMatch = entry.keywords.some((kw) => kw.length >= 3 && q.includes(kw.toLowerCase()));
    const titleMatch = titleWords.some((w) => q.includes(w));
    return kwMatch || titleMatch;
  });

  const isPrice = /price|cost|quote|budget|how much|rate|kitna|kharcha|qeemat|paisay|قیمت|خرچہ|کتنا/.test(q);
  const isVideo = /video|reel|tiktok|shorts|caption|edit|vfx|masking|b-roll|ویڈیو|ایڈیٹنگ/.test(q);
  const isPortfolio = /portfolio|work|client|example|case study|elite|royal|stn|tabreed|kaam|پروجیکٹ|کام/.test(q);
  const isFrontDesk = /front desk|miss(?:ed)?\s+(?:\w+\s+)?call|text[- ]?back|receptionist|answering|review|مسڈ کال/.test(q);
  const isAgentsOrChat = /chatbot|chat bot|ai agent|email agent|automation|workflow|چیٹ بوٹ/.test(q);
  const isLimo = /limo|chauffeur|limousine|black car/.test(q);
  const isWebsite = /website|web design|wordpress|shopify|woocommerce|site|banwani|ویب سائٹ/.test(q);
  const isTimeline = /how long|timeline|process|steps|weeks|waqt|din/.test(q);
  const isUnverifiedClaim =
    /guarantee|money[- ]?back|refund|walk into|street address|visit your office|office address|yonge|5[- ]?star/i.test(
      q
    );
  const isDental = /dental|dentist|clinic|patient|symptom|medical/.test(q);
  const isServicesOverview =
    !isUnverifiedClaim && /services|what do you do|kya karte|خدمات|\boffer\b/.test(q);
  const isGreeting = /^(hi|hello|hey|salam|assalam|aoa|good morning|good evening)\b/i.test(q.trim());

  let text = "";

  if (directCustomMatch && !isDental && !isUnverifiedClaim) {
    text =
      lang === "urdu"
        ? `فراز کی اپڈیٹ شدہ معلومات (${directCustomMatch.title}):\n${directCustomMatch.content}\n\nاگر آپ مزید تفصیل یا مفت کال چاہتے ہیں تو نیچے بریف شیئر کریں یا /contact پر درخواست دیں۔`
        : lang === "roman_urdu"
        ? `AI by Faraz ki updated maloomat (${directCustomMatch.title}):\n${directCustomMatch.content}\n\nAgar aap apne project par aage badhna chahte hain to apni details share karein ya /contact par free discovery call book karein.`
        : `Here is our latest verified info on ${directCustomMatch.title}:\n${directCustomMatch.content}\n\nIf you'd like Faraz to review your specific project, you can share your project brief below or request a free discovery call at /contact.`;
  } else if (isDental) {
    text =
      lang === "urdu"
        ? "میں AI by Faraz Assistant ہوں۔ ڈینٹل اور کلینک کے لیے فراز ویب سائٹ اور عمومی شیڈولنگ/ریسیپشن انکوائری فلو بناتے ہیں (/industries/dental-clinics)۔ ہم طبی مشورہ نہیں دیتے اور نہ مریض کی علامات یا صحت کی معلومات جمع کرتے ہیں۔ تفصیل کے لیے /contact پر مفت کال بُک کریں۔"
        : lang === "roman_urdu"
        ? "Main AI by Faraz Assistant hoon. Dental aur clinics ke liye Faraz website aur general scheduling enquiry workflows banate hain (/industries/dental-clinics). Hum medical/clinical advice nahi dete aur patient symptoms ya health data collect nahi karte. Free discovery call ke liye /contact par request bhej dein."
        : "I'm AI by Faraz Assistant. For dental and clinic practices, Faraz builds websites and general scheduling/reception enquiry workflows (/industries/dental-clinics). We do not give medical or clinical advice and never collect patient symptoms or health data. Book a free discovery call at /contact to discuss your clinic's setup.";
  } else if (isUnverifiedClaim) {
    text =
      lang === "urdu"
        ? "میں AI by Faraz Assistant ہوں۔ میرے پاس اس مخصوص سوال یا شرائط کی تصدیق شدہ تفصیل موجود نہیں ہے، اس لیے میں غلط اندازہ یا وعدہ نہیں کروں گا۔ براہِ کرم /contact پر مختصر درخواست دیں یا aiguidebyfaraz@gmail.com پر ای میل کریں تاکہ فراز احمد خود آپ کو جواب دیں۔"
        : lang === "roman_urdu"
        ? "Main AI by Faraz Assistant hoon. Mere paas is khaas sawal, guarantee ya walk-in address ki verified detail maujood nahi hai, is liye main koi unverified wada nahi karunga. Aap /contact par request bhejein ya aiguidebyfaraz@gmail.com par email karein — Faraz Ahmed khud confirm kar denge."
        : "I'm AI by Faraz Assistant. I cannot confirm unverified guarantees, discounts, or walk-in office addresses because they are not part of our verified site terms. Please send your question directly to Faraz through /contact or email aiguidebyfaraz@gmail.com so he can confirm personally in writing.";
  } else if (isPrice) {
    text =
      lang === "urdu"
        ? "AI by Faraz میں کوئی فکسڈ پبلک پرائس لسٹ یا خفیہ فیس نہیں ہوتی۔ ہر پروجیکٹ کی قیمت آپ کے صفحات، فیچرز، انٹیگریشنز یا ویڈیو اسکوپ کو دیکھ کر ایک مختصر مفت کال کے بعد تحریری طور پر دی جاتی ہے۔\n\nآپ ہماری ویب سائٹ کاسٹ گائیڈ (/guides/small-business-website-cost-toronto) بھی پڑھ سکتے ہیں یا /contact پر مفت کال کی درخواست دیں۔"
        : lang === "roman_urdu"
        ? "AI by Faraz mein koi public price list ya hidden fees nahi hoti. Har project ka quote ek chhoti free discovery call ke baad aapke pages, features, integrations ya video scope ke hisaab se likh kar (written proposal mein) diya jata hai.\n\nAap hamari cost guide (/guides/small-business-website-cost-toronto) dekh sakte hain ya /contact par free call book kar sakte hain."
        : "Every project at AI by Faraz is quoted individually in writing after a short free discovery call — there is no public price list and no hidden fees. Your quote depends on the pages, features, integrations, or video scope you need.\n\nYou can read our breakdown at /guides/small-business-website-cost-toronto, or request a free discovery call at /contact.";
  } else if (isVideo) {
    text =
      lang === "urdu"
        ? "فراز انسٹاگرام ریلز، ٹک ٹاک اور یوٹیوب شارٹس کے لیے شارٹ فارم ویڈیو ایڈیٹنگ کرتے ہیں (/video-editing) — جس میں کلین کٹس، انگلش اور رومن اردو کیپشنز، آواز کی صفائی، 3D ٹیکسٹ بیہائنڈ سپیکر، ماسکنگ VFX اور اینیمیٹڈ بی-رول شامل ہیں۔\n\nآپ /video-editing پر اصلی Before/After اور 5 مکمل سیمپلز دیکھ سکتے ہیں، اور قیمت کے لیے /contact پر مفت کال کی درخواست دیں۔"
        : lang === "roman_urdu"
        ? "Faraz Instagram Reels, TikTok aur YouTube Shorts ke liye short-form video editing karte hain (/video-editing) — tighter cuts, English aur Roman Urdu captions, audio cleanup, text behind the speaker (3D), masking VFX aur animated B-roll ke saath.\n\nAap /video-editing par real Before/After clips aur 5 samples dekh sakte hain. Apne project ke written quote ke liye /contact par free call book karein."
        : "Faraz edits Instagram Reels, TikToks, and YouTube Shorts (/video-editing) — turning raw phone footage into finished vertical edits with tighter pacing, English or Roman Urdu captions, voice cleanup, 3D text behind the speaker, masking VFX, and animated B-roll.\n\nWatch real before-and-after comparisons on /video-editing, or request a free discovery call at /contact for a written quote.";
  } else if (isPortfolio) {
    text =
      lang === "urdu"
        ? "فراز احمد کے 4 تصدیق شدہ کلائنٹ پروجیکٹس (/portfolio):\n- Elite Class Limo (/portfolio/elite-class-limo) — GTA لگزری شافر ویب سائٹ\n- Royal Twelve Limo (/portfolio/royal-twelve-limo) — ایئرپورٹ کوٹ بکنگ اور AI کونسیئرج پلیٹ فارم\n- STN Trucking Ltd. (/portfolio/stn-trucking-ltd) — کمرشل فلیٹ ویب سائٹ\n- Tabreed Riyadh (/portfolio/tabreed-riyadh) — ریاض میں HVAC سروس پلیٹ فارم\n\nاپنے کاروبار کے لیے /contact پر مفت کال بُک کریں۔"
        : lang === "roman_urdu"
        ? "Faraz Ahmed ke 4 verified real client projects (/portfolio):\n- Elite Class Limo (/portfolio/elite-class-limo) — GTA luxury chauffeur website\n- Royal Twelve Limo (/portfolio/royal-twelve-limo) — airport quote booking aur AI concierge platform\n- STN Trucking Ltd. (/portfolio/stn-trucking-ltd) — commercial fleet website\n- Tabreed Riyadh (/portfolio/tabreed-riyadh) — Riyadh mein HVAC service platform\n\nAap kis kisam ke project ke liye help chahte hain? Free call ke liye /contact visit karein."
        : "Faraz Ahmed's four verified real client projects (/portfolio):\n- Elite Class Limo (/portfolio/elite-class-limo) — luxury chauffeur website in the GTA\n- Royal Twelve Limo (/portfolio/royal-twelve-limo) — airport quote booking & AI concierge platform\n- STN Trucking Ltd. (/portfolio/stn-trucking-ltd) — commercial fleet website\n- Tabreed (/portfolio/tabreed-riyadh) — HVAC service platform in Riyadh\n\nWould you like to discuss a similar build for your business? Request a free discovery call at /contact.";
  } else if (isFrontDesk) {
    text =
      lang === "urdu"
        ? "AI Front Desk (/ai-front-desk) تین چیزوں پر کام کرتا ہے (یہ SMS اور ویب چیٹ سسٹم ہے، لائیو 24/7 وائس کال ایجنٹ نہیں):\n1. مسڈ کال پر آپ کے اپنے بزنس نمبر سے فوری SMS ٹیکسٹ بیک۔\n2. 24/7 AI ویب سائٹ چیٹ جو آپ کی حقیقی معلومات سے جواب دے کر لیڈز محفوظ کرے۔\n3. کام مکمل ہونے کے بعد گوگل ریویو کی شائستہ درخواست۔\n\nمفت کال کے لیے /contact پر جائیں۔"
        : lang === "roman_urdu"
        ? "AI Front Desk (/ai-front-desk) teen cheezon par kaam karta hai (yeh SMS text-back aur website chat system hai, live 24/7 voice call agent nahi):\n1. Missed call par aapke apne number se foran SMS text-back.\n2. 24/7 AI website chat jo aapki real services aur policies se jawab de kar leads capture kare.\n3. Job complete hone ke baad polite Google review request.\n\nAapka business kis trade mein hai? /contact par free call book kar sakte hain."
        : "AI Front Desk (/ai-front-desk) is an automated SMS and website chat system (not a live 24/7 voice call-answering agent) covering three workflows:\n1. Instant missed-call SMS text-back from your own business number.\n2. 24/7 AI website chat trained on your real services and policies with human handover for sensitive requests.\n3. Neutral post-job Google review requests after completed work.\n\nWhat trade is your business in? You can book a free call at /contact.";
  } else if (isLimo) {
    text =
      lang === "roman_urdu"
        ? "Faraz limousine aur chauffeur companies ke liye dedicated B2B booking-request websites banate hain (/services/limo-website-development) — fleet pages, airport quote forms aur AI Front Desk ke saath. Real client proof: Elite Class Limo (/portfolio/elite-class-limo) aur Royal Twelve Limo (/portfolio/royal-twelve-limo). Free call ke liye /contact par request bhejein."
        : "Faraz builds dedicated B2B websites for limousine and chauffeur companies (/services/limo-website-development) with fleet pages, online airport/wedding/corporate quote forms, and optional AI concierge & missed-call text-back. See real client proof at /portfolio/elite-class-limo and /portfolio/royal-twelve-limo, or book a free call at /contact.";
  } else if (isAgentsOrChat) {
    text =
      lang === "roman_urdu"
        ? "Faraz aapke business ke liye practical AI chatbots (/services/ai-chatbots), email-drafting AI agents (/services/ai-agents), aur workflow/CRM automation (/services/ai-automation) banate hain. Har AI assistant apni real identity batata hai aur sensitive ya custom sawal seedha aapko handover karta hai.\n\nFree discovery call ke liye /contact par details share karein."
        : "Faraz builds grounded AI website chatbots (/services/ai-chatbots), approval-first email & intake AI agents (/services/ai-agents), and CRM/lead workflow automation (/services/ai-automation). Every assistant identifies itself as AI and hands custom quotes or sensitive questions straight to your team.\n\nTell me a bit about your workflow, or book a free discovery call at /contact.";
  } else if (isWebsite) {
    text =
      lang === "urdu"
        ? "فراز ٹورنٹو اور GTA کے کاروباروں کے لیے Next.js، WordPress/WooCommerce اور Shopify ویب سائٹس بناتے ہیں (/services/website-development) — موبائل فرسٹ ڈیزائن، صاف کوٹ فارمز اور ٹیکنیکل SEO کے ساتھ۔ عام طور پر 1 سے 2 ہفتوں میں تیار ہو جاتی ہے۔ مفت کال کے لیے /contact پر رابطہ کریں۔"
        : lang === "roman_urdu"
        ? "Faraz Toronto aur GTA businesses ke liye fast, mobile-first websites banate hain — Next.js (/services/website-development), WordPress/WooCommerce (/services/wordpress-development), ya Shopify (/services/ecommerce-solutions) par. Typical timeline 1–2 weeks hota hai.\n\nAap kis business ke liye website banwana chahte hain? Written quote ke liye /contact par free call book karein."
        : "Faraz builds fast, mobile-first business websites in Next.js (/services/website-development), WordPress & WooCommerce (/services/wordpress-development), and Shopify (/services/ecommerce-solutions) with clean quote flows and technical SEO. See real client work at /portfolio or book a free discovery call at /contact.";
  } else if (isTimeline) {
    text =
      lang === "roman_urdu"
        ? "Typical timelines: small business website 1–2 weeks, AI chatbot ya AI Front Desk 1–2 weeks, aur bade custom builds 2–4 weeks. Har project free discovery call, written proposal, private preview link, aur launch support ke 4 steps (/process) se guzarta hai."
        : "Typical timelines are 1–2 weeks for a focused business website, 1–2 weeks for an AI chatbot or AI Front Desk, and 2–4 weeks for larger builds. Every project follows 4 clear steps (/process): free discovery call, written proposal, private preview link, and launch support.";
  } else if (isServicesOverview || isGreeting) {
    text =
      lang === "urdu"
        ? "السلام علیکم! میں AI by Faraz Assistant ہوں (ایک AI اسسٹنٹ، فراز احمد بذاتِ خود نہیں)۔ فراز ٹورنٹو میں تین بنیادی سروسز دیتے ہیں:\n1. بزنس ویب سائٹس (/services/website-development)\n2. AI ایجنٹس، چیٹ بوٹس اور AI Front Desk (/services/ai-agents)\n3. شارٹ فارم ویڈیو ایڈیٹنگ — Reels، TikTok اور Shorts (/video-editing)\n\nمیں آپ کی کس طرح مدد کر سکتا ہوں؟"
        : lang === "roman_urdu"
        ? "Assalam o alaikum! Main AI by Faraz Assistant hoon (ek AI assistant, Faraz personally nahi). Faraz Toronto mein teen core services dete hain:\n1. Business Websites (/services/website-development)\n2. AI Agents, Chatbots & AI Front Desk (/services/ai-agents)\n3. Short-Form Video Editing — Reels, TikTok & Shorts (/video-editing)\n\nAap kis service ya apne business ke baare mein poochhna chahte hain?"
        : "Hi! I'm AI by Faraz Assistant (an AI assistant for Faraz Ahmed in Toronto — not Faraz personally). Faraz specializes in three core services:\n1. Business Websites (/services/website-development)\n2. AI Agents, Chatbots & AI Front Desk (/services/ai-agents)\n3. Short-Form Video Editing for Reels, TikTok & Shorts (/video-editing)\n\nWhat kind of business do you run, or which service would you like to explore?";
  } else {
    // Honest escalation for unknown or specific custom questions
    text =
      lang === "urdu"
        ? "میں AI by Faraz Assistant ہوں۔ میرے پاس اس مخصوص سوال کی تصدیق شدہ تفصیل موجود نہیں ہے، اس لیے میں غلط اندازہ نہیں لگاؤں گا۔ براہِ کرم /contact پر مختصر درخواست دیں یا aiguidebyfaraz@gmail.com پر ای میل کریں تاکہ فراز احمد خود آپ کو جواب دیں۔"
        : lang === "roman_urdu"
        ? "Main AI by Faraz Assistant hoon. Mere paas is khaas sawal ki verified detail maujood nahi hai, is liye main guess nahi karunga. Aap /contact par apna sawal bhej dein ya aiguidebyfaraz@gmail.com par email kar dein — Faraz Ahmed khud aapko jawab denge."
        : "I'm AI by Faraz Assistant. I don't have verified details for that specific question in our site knowledge base, so I don't want to guess. Please send it directly to Faraz through our qualified form at /contact or email aiguidebyfaraz@gmail.com so he can answer personally.";
  }

  // Gently append a personalized, non-pushy sales follow-up when genuine buying intent is detected
  if (
    qualification &&
    !isDental &&
    !isUnverifiedClaim &&
    (qualification.intentTier === "high_intent_buyer" || qualification.intentTier === "potential_buyer")
  ) {
    const contextTags = [
      qualification.businessName || qualification.industry,
      qualification.location,
    ]
      .filter(Boolean)
      .join(" in ");
    const nextMissing = qualification.missingFields.slice(0, 2);

    if (qualification.intentTier === "high_intent_buyer") {
      text +=
        lang === "urdu"
          ? `\n\n${contextTags ? `آپ کے ${contextTags} پروجیکٹ کے لیے ` : ""}اگر آپ آگے بڑھنا چاہتے ہیں تو نیچے "Send brief to Faraz" بٹن پر کلک کریں تاکہ فراز آپ کی تفصیلات دیکھ کر خود منظوری اور تحریری کوٹ بھیج سکیں۔`
          : lang === "roman_urdu"
          ? `\n\n${contextTags ? `Aapke ${contextTags} project ke liye ` : ""}agar aap proceed karna chahte hain to neeche "Send brief to Faraz" button click karein — Faraz khud aapki brief review karke written quote aur call link approve karenge.`
          : `\n\n${contextTags ? `For your ${contextTags} project, ` : ""}you can click "Send brief to Faraz" below so Faraz can personally review your scope and approve next steps (no prices or appointments are committed until Faraz confirms).`;
    } else if (nextMissing.length > 0 && !directCustomMatch) {
      text +=
        lang === "urdu"
          ? `\n\nمزید بہتر مشورے کے لیے اگر مناسب سمجھیں تو اپنا ${nextMissing.join(" اور ")} بتا دیں۔`
          : lang === "roman_urdu"
          ? `\n\nBehtar recommendation ke liye agar aap chahein to apna ${nextMissing.join(" aur ")} share kar dein.`
          : `\n\nTo tailor the recommendation further, feel free to share your ${nextMissing.join(" and ")} whenever you're ready.`;
    }
  }

  const words = text.split(" ");
  for (let i = 0; i < words.length; i++) {
    yield (i === 0 ? "" : " ") + words[i];
    await new Promise((r) => setTimeout(r, 10));
  }
}
