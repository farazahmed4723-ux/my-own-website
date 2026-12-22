import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { getSupabaseAdmin } from "@/lib/supabase";
import { IS_PREVIEW_ENV } from "@/lib/site-config";
import { KNOWLEDGE_BASE } from "./knowledge";
import { KnowledgeCategory, KnowledgeChunk } from "./types";

export interface CustomKnowledgeEntry {
  id: string;
  title: string;
  category: KnowledgeCategory;
  content: string;
  keywords: string[];
  priority: number;
  enabled: boolean;
  updatedAt: string;
  createdAt: string;
}

const ALLOWED_CATEGORIES: KnowledgeCategory[] = [
  "bio",
  "service",
  "pricing",
  "portfolio",
  "faq",
  "contact",
  "policy",
  "video_editing",
];

const MAX_CUSTOM_ENTRIES = 60;
const MAX_TITLE_LEN = 120;
const MAX_CONTENT_LEN = 2200;
const MAX_KEYWORDS = 20;

const PRIVATE_SECRET_PATTERN =
  /(SUPABASE_SERVICE_ROLE_KEY|ADMIN_SECRET_KEY|GEMINI_API_KEY|OPENAI_API_KEY|ANTHROPIC_API_KEY|RESEND_API_KEY|TELEGRAM_BOT_TOKEN|BEGIN PRIVATE KEY|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z\-_]{30,})/i;

function getSandboxKnowledgePath(): string {
  return (
    process.env.KNOWLEDGE_SANDBOX_FILE ||
    path.join(os.tmpdir(), "aibyfaraz-prelaunch-sandbox-knowledge.json")
  );
}

function readSandboxEntries(): CustomKnowledgeEntry[] {
  const file = getSandboxKnowledgePath();
  if (!fs.existsSync(file)) return [];
  try {
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomKnowledgeEntry[]) : [];
  } catch {
    return [];
  }
}

function writeSandboxEntries(entries: CustomKnowledgeEntry[]) {
  const file = getSandboxKnowledgePath();
  fs.writeFileSync(file, JSON.stringify(entries, null, 2), "utf8");
}

export function validateKnowledgeInput(input: {
  id?: string;
  title?: string;
  category?: string;
  content?: string;
  keywords?: string[] | string;
  priority?: number;
  enabled?: boolean;
}): { ok: true; data: Omit<CustomKnowledgeEntry, "createdAt" | "updatedAt"> } | { ok: false; error: string } {
  const title = String(input.title || "").trim();
  const content = String(input.content || "").trim();
  const category = String(input.category || "faq").trim() as KnowledgeCategory;

  if (title.length < 3 || title.length > MAX_TITLE_LEN) {
    return { ok: false, error: `Title must be between 3 and ${MAX_TITLE_LEN} characters.` };
  }
  if (content.length < 10 || content.length > MAX_CONTENT_LEN) {
    return { ok: false, error: `Content must be between 10 and ${MAX_CONTENT_LEN} characters.` };
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    return { ok: false, error: "Invalid knowledge category." };
  }
  if (PRIVATE_SECRET_PATTERN.test(title) || PRIVATE_SECRET_PATTERN.test(content)) {
    return {
      ok: false,
      error: "Rejected: knowledge entries must never contain API keys, secrets, or private credentials.",
    };
  }

  let rawKeywords: string[] = [];
  if (Array.isArray(input.keywords)) {
    rawKeywords = input.keywords.map((k) => String(k || "").trim().toLowerCase()).filter(Boolean);
  } else if (typeof input.keywords === "string") {
    rawKeywords = input.keywords
      .split(",")
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);
  }
  const uniqueKeywords = Array.from(new Set(rawKeywords)).slice(0, MAX_KEYWORDS);

  const priorityNum = Number(input.priority ?? 9);
  const priority = Number.isFinite(priorityNum)
    ? Math.max(1, Math.min(10, Math.round(priorityNum)))
    : 9;

  const cleanId = input.id
    ? String(input.id)
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, "")
        .slice(0, 64)
    : `kb_${crypto.randomBytes(6).toString("hex")}`;

  return {
    ok: true,
    data: {
      id: cleanId || `kb_${crypto.randomBytes(6).toString("hex")}`,
      title,
      category,
      content,
      keywords: uniqueKeywords,
      priority,
      enabled: input.enabled !== false,
    },
  };
}

export async function listCustomKnowledgeEntries(): Promise<{
  entries: CustomKnowledgeEntry[];
  storageMode: "supabase" | "sandbox";
}> {
  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data, error } = await supabase
        .from("ai_knowledge_entries")
        .select("id, title, category, content, keywords, priority, enabled, created_at, updated_at")
        .order("updated_at", { ascending: false })
        .limit(MAX_CUSTOM_ENTRIES);
      if (!error && Array.isArray(data)) {
        const mapped: CustomKnowledgeEntry[] = data.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          category: (ALLOWED_CATEGORIES.includes(row.category as KnowledgeCategory)
            ? row.category
            : "faq") as KnowledgeCategory,
          content: String(row.content),
          keywords: Array.isArray(row.keywords) ? row.keywords.map(String) : [],
          priority: Number(row.priority || 9),
          enabled: row.enabled !== false,
          createdAt: String(row.created_at || new Date().toISOString()),
          updatedAt: String(row.updated_at || new Date().toISOString()),
        }));
        return { entries: mapped, storageMode: "supabase" };
      }
    } catch {
      // Fall through safely if table not yet migrated
    }
  }

  if (IS_PREVIEW_ENV) {
    return { entries: readSandboxEntries(), storageMode: "sandbox" };
  }

  return { entries: [], storageMode: "supabase" };
}

export async function upsertCustomKnowledgeEntry(
  input: Omit<CustomKnowledgeEntry, "createdAt" | "updatedAt">
): Promise<{
  saved: boolean;
  entry?: CustomKnowledgeEntry;
  storageMode: "supabase" | "sandbox";
  error?: string;
}> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseAdmin();

  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { data, error } = await supabase
        .from("ai_knowledge_entries")
        .upsert(
          [
            {
              id: input.id,
              title: input.title,
              category: input.category,
              content: input.content,
              keywords: input.keywords,
              priority: input.priority,
              enabled: input.enabled,
              updated_at: nowIso,
            },
          ],
          { onConflict: "id" }
        )
        .select("id, title, category, content, keywords, priority, enabled, created_at, updated_at")
        .single();

      if (error || !data) {
        return {
          saved: false,
          storageMode: "supabase",
          error: "Could not persist knowledge entry to Supabase (confirm ai_knowledge_entries table exists).",
        };
      }
      return {
        saved: true,
        storageMode: "supabase",
        entry: {
          id: String(data.id),
          title: String(data.title),
          category: data.category as KnowledgeCategory,
          content: String(data.content),
          keywords: Array.isArray(data.keywords) ? data.keywords.map(String) : [],
          priority: Number(data.priority || 9),
          enabled: data.enabled !== false,
          createdAt: String(data.created_at || nowIso),
          updatedAt: String(data.updated_at || nowIso),
        },
      };
    } catch {
      return {
        saved: false,
        storageMode: "supabase",
        error: "Supabase connection failed while saving knowledge entry.",
      };
    }
  }

  if (IS_PREVIEW_ENV) {
    try {
      const existing = readSandboxEntries();
      const idx = existing.findIndex((e) => e.id === input.id);
      if (idx < 0 && existing.length >= MAX_CUSTOM_ENTRIES) {
        return {
          saved: false,
          storageMode: "sandbox",
          error: `Maximum of ${MAX_CUSTOM_ENTRIES} custom knowledge entries reached.`,
        };
      }
      const entry: CustomKnowledgeEntry = {
        ...input,
        createdAt: idx >= 0 ? existing[idx].createdAt : nowIso,
        updatedAt: nowIso,
      };
      if (idx >= 0) existing[idx] = entry;
      else existing.unshift(entry);
      writeSandboxEntries(existing);
      return { saved: true, entry, storageMode: "sandbox" };
    } catch {
      return { saved: false, storageMode: "sandbox", error: "Failed to write sandbox knowledge store." };
    }
  }

  return {
    saved: false,
    storageMode: "supabase",
    error: "Database service-role credentials are not configured.",
  };
}

export async function deleteCustomKnowledgeEntry(id: string): Promise<{
  deleted: boolean;
  storageMode: "supabase" | "sandbox";
  error?: string;
}> {
  const cleanId = String(id || "").trim();
  if (!cleanId) return { deleted: false, storageMode: IS_PREVIEW_ENV ? "sandbox" : "supabase", error: "Missing entry id." };

  const supabase = getSupabaseAdmin();
  if (supabase && !IS_PREVIEW_ENV) {
    try {
      const { error } = await supabase.from("ai_knowledge_entries").delete().eq("id", cleanId);
      if (error) return { deleted: false, storageMode: "supabase", error: "Delete failed in Supabase." };
      return { deleted: true, storageMode: "supabase" };
    } catch {
      return { deleted: false, storageMode: "supabase", error: "Supabase unreachable." };
    }
  }

  if (IS_PREVIEW_ENV) {
    const existing = readSandboxEntries();
    const filtered = existing.filter((e) => e.id !== cleanId);
    if (filtered.length === existing.length) {
      return { deleted: false, storageMode: "sandbox", error: "Knowledge entry not found." };
    }
    writeSandboxEntries(filtered);
    return { deleted: true, storageMode: "sandbox" };
  }

  return { deleted: false, storageMode: "supabase", error: "Database not configured." };
}

/**
 * Merges live website-synchronized knowledge chunks with active owner-editable custom entries.
 * Owner-edited entries receive slightly higher tie-break priority so business updates immediately reflect in replies.
 */
export async function getMergedKnowledgeBase(): Promise<{
  chunks: KnowledgeChunk[];
  syncedCount: number;
  customCount: number;
  customEntries: CustomKnowledgeEntry[];
}> {
  const { entries } = await listCustomKnowledgeEntries();
  const activeCustom = entries.filter((e) => e.enabled);
  const customChunks: KnowledgeChunk[] = activeCustom.map((e) => ({
    id: `custom_${e.id}`,
    title: `${e.title} [Owner Update]`,
    category: e.category,
    content: e.content,
    keywords: e.keywords.length > 0 ? e.keywords : e.title.toLowerCase().split(/\s+/).filter((w) => w.length >= 3),
    priority: Math.min(11, Math.max(1, e.priority + 1)),
  }));

  return {
    chunks: [...customChunks, ...KNOWLEDGE_BASE],
    syncedCount: KNOWLEDGE_BASE.length,
    customCount: activeCustom.length,
    customEntries: activeCustom,
  };
}

export async function retrieveMergedKnowledgeContext(
  query: string,
  topK = 6
): Promise<{
  contextText: string;
  matchedIds: string[];
  matchedCustomEntries: CustomKnowledgeEntry[];
}> {
  const { chunks, customEntries } = await getMergedKnowledgeBase();
  const q = query.toLowerCase();
  const tokens = q
    .split(/[\s,?.!:/\-–—]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const scored = chunks.map((chunk) => {
    let score = 0;
    const isCustom = chunk.id.startsWith("custom_");

    for (const kw of chunk.keywords) {
      if (q.includes(kw)) {
        score += kw.includes(" ") ? 7 : 4;
      } else if (tokens.some((t) => kw.includes(t) || t.includes(kw))) {
        score += 2;
      }
    }

    const titleLower = chunk.title.toLowerCase();
    const contentLower = chunk.content.toLowerCase();
    for (const token of tokens) {
      if (titleLower.includes(token)) score += 2.5;
      if (contentLower.includes(token)) score += 0.9;
    }

    if (isCustom && score > 0) {
      score += 4;
    }

    score += (chunk.priority || 5) * 0.12;
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK);

  const hasBio = top.some((item) => item.chunk.id === "brand_founder_bio");
  const selected = top.map((item) => item.chunk);
  if (!hasBio) {
    const bio = KNOWLEDGE_BASE.find((c) => c.id === "brand_founder_bio");
    if (bio) selected.push(bio);
  }

  const matchedCustomIds = new Set(
    selected.filter((c) => c.id.startsWith("custom_")).map((c) => c.id.replace(/^custom_/, ""))
  );
  const matchedCustomEntries = customEntries.filter((e) => matchedCustomIds.has(e.id));

  const contextText = selected.map((c) => `### ${c.title}\n${c.content}`).join("\n\n");
  return {
    contextText,
    matchedIds: selected.map((c) => c.id),
    matchedCustomEntries,
  };
}
