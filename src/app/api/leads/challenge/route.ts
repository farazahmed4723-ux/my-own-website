import { NextResponse } from "next/server";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";
import { createHumanVerificationChallenge } from "@/lib/lead-gate";
import { checkRateLimit, getTrustedClientIp } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * Issues Step 2 human verification challenge configuration.
 * - Returns Cloudflare Turnstile siteKey when Turnstile is configured on the server.
 * - Otherwise returns a server-signed, single-use, time-bounded human verification challenge.
 */
export async function GET(request: Request) {
  const ip = getTrustedClientIp(request);
  const rate = checkRateLimit(`challenge:${ip}`, 40, 10 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many verification requests. Please wait ${rate.retryAfterSec} seconds.`,
      },
      {
        status: 429,
        headers: {
          ...PRIVATE_NO_STORE_HEADERS,
          "Retry-After": String(rate.retryAfterSec),
        },
      }
    );
  }

  const challenge = createHumanVerificationChallenge();
  return NextResponse.json(
    {
      success: true,
      ...challenge,
    },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}
