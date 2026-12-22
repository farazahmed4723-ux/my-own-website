import crypto from "node:crypto";
import { IS_PREVIEW_ENV } from "@/lib/site-config";

export const ADMIN_COOKIE_NAME = "afb_owner_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

// Ephemeral fallback secret ONLY for local sandbox preview if ADMIN_SESSION_SECRET is unset
const EPHEMERAL_SANDBOX_SECRET = crypto.randomBytes(32).toString("hex");

function getSigningSecret(): string | null {
  const configured = (process.env.ADMIN_SESSION_SECRET || "").trim();
  if (configured.length >= 32) return configured;
  if (IS_PREVIEW_ENV) return EPHEMERAL_SANDBOX_SECRET;
  return null;
}

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies dedicated owner admin credentials.
 * - NEVER accepts database secrets (SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY).
 * - NEVER accepts credentials in URL query strings.
 * - Fails closed in production if ADMIN_OWNER_PASSWORD_SHA256 / ADMIN_SECRET_KEY is not configured.
 */
export function verifyOwnerCredentials(submittedPasscode: string): {
  ok: boolean;
  reason?: string;
} {
  const clean = String(submittedPasscode || "").trim();
  if (clean.length < 8 || clean.length > 256) {
    return { ok: false, reason: "Invalid credentials." };
  }

  const configuredHash = (process.env.ADMIN_OWNER_PASSWORD_SHA256 || "").trim().toLowerCase();
  const configuredSecret = (process.env.ADMIN_SECRET_KEY || "").trim();

  if (configuredHash && /^[a-f0-9]{64}$/.test(configuredHash)) {
    const ok = safeEqualHex(sha256Hex(clean), configuredHash);
    return ok ? { ok: true } : { ok: false, reason: "Invalid credentials." };
  }

  if (configuredSecret.length >= 16) {
    const ok = safeEqualHex(sha256Hex(clean), sha256Hex(configuredSecret));
    return ok ? { ok: true } : { ok: false, reason: "Invalid credentials." };
  }

  if (IS_PREVIEW_ENV) {
    const sandboxPass = (process.env.SANDBOX_ADMIN_PASSCODE || "sandbox-owner-preview-only").trim();
    const ok = safeEqualHex(sha256Hex(clean), sha256Hex(sandboxPass));
    return ok ? { ok: true } : { ok: false, reason: "Invalid sandbox credentials." };
  }

  return {
    ok: false,
    reason: "Owner admin authentication is not configured on this server.",
  };
}

export interface AdminSessionPayload {
  role: "owner";
  iat: number;
  exp: number;
  nonce: string;
}

export function createAdminSessionToken(): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    role: "owner",
    iat: now,
    exp: now + SESSION_TTL_SECONDS,
    nonce: crypto.randomBytes(12).toString("hex"),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function verifyAdminRequest(request: Request): {
  authenticated: boolean;
  session?: AdminSessionPayload;
} {
  const secret = getSigningSecret();
  if (!secret) return { authenticated: false };

  const cookies = parseCookieHeader(request.headers.get("cookie"));
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token || !token.includes(".")) return { authenticated: false };

  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return { authenticated: false };

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  if (!safeEqualHex(sig, expectedSig)) return { authenticated: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSessionPayload;
    const now = Math.floor(Date.now() / 1000);
    if (parsed.role !== "owner" || typeof parsed.exp !== "number" || parsed.exp <= now) {
      return { authenticated: false };
    }
    return { authenticated: true, session: parsed };
  } catch {
    return { authenticated: false };
  }
}

/**
 * CSRF protection for mutating admin requests (POST/DELETE):
 * Requires matching Origin or Referer host when browser headers are present.
 */
export function verifyAdminCsrf(request: Request): boolean {
  const host = (request.headers.get("host") || "").toLowerCase();
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      return originHost === host;
    } catch {
      return false;
    }
  }

  if (referer) {
    try {
      const refHost = new URL(referer).host.toLowerCase();
      return refHost === host;
    } catch {
      return false;
    }
  }

  // Require explicit custom header if neither Origin nor Referer is provided (non-browser API call)
  return request.headers.get("x-requested-with") === "XMLHttpRequest";
}

export function buildAdminSessionCookieHeader(token: string): string {
  const parts = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (process.env.NODE_ENV === "production" && !IS_PREVIEW_ENV) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

export function buildClearAdminCookieHeader(): string {
  return `${ADMIN_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export const PRIVATE_NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow",
} as const;
