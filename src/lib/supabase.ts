import { createClient, SupabaseClient } from "@supabase/supabase-js";

// In-memory rate limiter (Note: swap to Redis/Upstash KV via distributed adapter before multi-region scaling)
interface RateBucket {
  timestamps: number[];
}

const rateLimitMap = new Map<string, RateBucket>();

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const existing = rateLimitMap.get(key) || { timestamps: [] };
  const active = existing.timestamps.filter((t) => now - t < windowMs);

  if (active.length >= maxRequests) {
    const oldest = active[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateLimitMap.set(key, { timestamps: active });
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  active.push(now);
  rateLimitMap.set(key, { timestamps: active });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
}

/**
 * Extracts client IP preferring trusted host-injected headers (Vercel / reverse proxy).
 */
export function getTrustedClientIp(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0].trim();

  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();

  return "127.0.0.1";
}

// Backwards-compatible export alias
export const getClientIp = getTrustedClientIp;

/**
 * Privileged server-only Supabase admin client.
 * LEAST PRIVILEGE: Strictly requires SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SECRET_KEY.
 * NEVER falls back to NEXT_PUBLIC_SUPABASE_ANON_KEY for privileged admin/lead operations.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "").trim();
  const serviceKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ""
  ).trim();

  if (!url || !serviceKey) return null;

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseAdmin());
}

export async function saveInquiryToSupabase(payload: {
  name: string;
  email: string;
  phone?: string;
  service: string;
  description: string;
  budget?: string;
  source?: string;
  metadata?: Record<string, unknown>;
}): Promise<{ saved: boolean; referenceCode: string }> {
  const referenceCode = `AFB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { saved: false, referenceCode };
  }
  try {
    const { error } = await supabase.from("inquiries").insert([
      {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || null,
        service: payload.service,
        description: payload.description,
        budget: payload.budget || "Quoted in writing",
        source: payload.source || "website",
        metadata: {
          ...(payload.metadata || {}),
          referenceCode,
        },
      },
    ]);
    if (error) {
      console.error("[Supabase saveInquiry error]:", error.message);
      return { saved: false, referenceCode };
    }
    return { saved: true, referenceCode };
  } catch (err) {
    console.error("[Supabase saveInquiry exception]:", err);
    return { saved: false, referenceCode };
  }
}

export async function saveChatInteractionToSupabase(payload: {
  sessionId: string;
  userMessage: string;
  botResponse: string;
  intent: string;
  capturedEmail?: string | null;
  capturedPhone?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<boolean> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from("chat_leads").insert([
      {
        session_id: payload.sessionId,
        user_message: payload.userMessage,
        bot_response: payload.botResponse,
        intent: payload.intent,
        captured_email: payload.capturedEmail || null,
        captured_phone: payload.capturedPhone || null,
        is_hot_lead: Boolean(payload.capturedEmail || payload.capturedPhone),
        metadata: payload.metadata || {},
      },
    ]);
    return !error;
  } catch {
    return false;
  }
}

export async function getBackendHealthStatus() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { configured: false, supabaseConnected: false };
  }
  try {
    const { error } = await supabase.from("inquiries").select("id", { head: true, count: "exact" });
    return { configured: true, supabaseConnected: !error };
  } catch {
    return { configured: true, supabaseConnected: false };
  }
}
