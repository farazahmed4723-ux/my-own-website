import { NextResponse } from "next/server";
import { verifyApprovedLeadAccess } from "@/lib/lead-gate";
import { PRIVATE_NO_STORE_HEADERS } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const ref = url.searchParams.get("ref") || "";
  const token = url.searchParams.get("token") || "";

  const result = await verifyApprovedLeadAccess(ref, token);
  if (!result.approved || !result.lead) {
    return NextResponse.json(
      { approved: false, error: result.reason || "Unauthorized." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      approved: true,
      lead: result.lead,
    },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}
