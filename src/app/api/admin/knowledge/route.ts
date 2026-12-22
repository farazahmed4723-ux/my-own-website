import { NextResponse } from "next/server";
import {
  PRIVATE_NO_STORE_HEADERS,
  verifyAdminCsrf,
  verifyAdminRequest,
} from "@/lib/admin-auth";
import {
  deleteCustomKnowledgeEntry,
  listCustomKnowledgeEntries,
  upsertCustomKnowledgeEntry,
  validateKnowledgeInput,
} from "@/lib/ai/knowledgeStore";
import { KNOWLEDGE_BASE } from "@/lib/ai/knowledge";

export const dynamic = "force-dynamic";

/**
 * Owner-only Editable Knowledge Base API.
 * - Authenticated strictly via HttpOnly owner session cookie.
 * - Synchronized website chunks are returned read-only alongside owner-editable custom entries.
 */
export async function GET(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  const { entries, storageMode } = await listCustomKnowledgeEntries();
  const syncedSummary = KNOWLEDGE_BASE.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    keywordsCount: c.keywords.length,
    preview: c.content.slice(0, 160),
  }));

  return NextResponse.json(
    {
      success: true,
      storageMode,
      syncedCount: KNOWLEDGE_BASE.length,
      customCount: entries.length,
      customEntries: entries,
      syncedSummary,
    },
    { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      title?: string;
      category?: string;
      content?: string;
      keywords?: string[] | string;
      priority?: number;
      enabled?: boolean;
    };

    const validated = validateKnowledgeInput(body);
    if (!validated.ok) {
      return NextResponse.json(
        { success: false, error: validated.error },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const result = await upsertCustomKnowledgeEntry(validated.data);
    if (!result.saved) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to save knowledge entry." },
        { status: 503, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        storageMode: result.storageMode,
        entry: result.entry,
      },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = verifyAdminRequest(request);
  if (!auth.authenticated) {
    return NextResponse.json(
      { success: false, error: "Unauthorized." },
      { status: 401, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
  if (!verifyAdminCsrf(request)) {
    return NextResponse.json(
      { success: false, error: "Invalid request origin." },
      { status: 403, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await request.json()) as { id?: string; confirm?: boolean };
    if (body.confirm !== true || !body.id) {
      return NextResponse.json(
        { success: false, error: "Both id and confirm: true are required." },
        { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    const result = await deleteCustomKnowledgeEntry(body.id);
    if (!result.deleted) {
      return NextResponse.json(
        { success: false, error: result.error || "Delete failed." },
        { status: 404, headers: PRIVATE_NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { success: true, id: body.id, storageMode: result.storageMode },
      { status: 200, headers: PRIVATE_NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid delete payload." },
      { status: 400, headers: PRIVATE_NO_STORE_HEADERS }
    );
  }
}
