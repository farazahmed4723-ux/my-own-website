import { NextResponse } from "next/server";
import {
  buildAdminSessionCookieHeader,
  buildClearAdminCookieHeader,
  createAdminSessionToken,
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
  verifyOwnerCredentials,
} from "@/lib/admin-auth";
import { checkRateLimit, getTrustedClientIp } from "@/lib/supabase";

export async function GET(request: Request) {
  const auth = verifyAdminRequest(request);
  return NextResponse.json(
    { authenticated: auth.authenticated },
    { status: auth.authenticated ? 200 : 401, headers: PRIVATE_NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  const ip = getTrustedClientIp(request);
  const rate = checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many login attempts. Wait ${rate.retryAfterSec}s.` },
      {
        status: 429,
        headers: { ...PRIVATE_NO_STORE_HEADERS, "Retry-After": String(rate.retryAfterSec) },
      }
    );
  }

  try {
    const rawText = await request.text();
    if (rawText.length > 1024) {
      return NextResponse.json(
        { success: false, error: "Request body too large." },
        { status: 413, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }
    const body = JSON.parse(rawText) as { passcode?: string };
    const check = verifyOwnerCredentials(String(body.passcode || ""));
    if (!check.ok) {
      return NextResponse.json(
        { success: false, error: check.reason || "Unauthorized." },
        { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const token = createAdminSessionToken();
    if (!token) {
      return NextResponse.json(
        { success: false, error: "Admin session signing is not configured." },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, authenticated: true },
      {
        status: 200,
        headers: {
          ...PRIVATE_NO_STORE_HEADERS,
          "Set-Cookie": buildAdminSessionCookieHeader(token),
        },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
  return NextResponse.json(
    { success: true, authenticated: false },
    {
      status: 200,
      headers: {
        ...PRIVATE_NO_STORE_HEADERS,
        "Set-Cookie": buildClearAdminCookieHeader(),
      },
    }
  );
}
