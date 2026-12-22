import { NextResponse } from "next/server";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

/**
 * Minimized public liveness probe.
 * Does not expose database table readiness, private vault names, or provider internals to anonymous callers.
 */
export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}
