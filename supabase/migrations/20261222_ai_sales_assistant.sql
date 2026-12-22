-- AI by Faraz Sales Assistant — Editable Knowledge Base & Owner Notification History
-- Run in Supabase SQL Editor before enabling production database sync.
-- Strict RLS: service-role server access only (no public anon read/write).

CREATE TABLE IF NOT EXISTS public.ai_knowledge_entries (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120),
  category TEXT NOT NULL CHECK (
    category IN ('bio', 'service', 'pricing', 'portfolio', 'faq', 'contact', 'policy', 'video_editing')
  ),
  content TEXT NOT NULL CHECK (char_length(content) BETWEEN 10 AND 2200),
  keywords TEXT[] NOT NULL DEFAULT '{}',
  priority SMALLINT NOT NULL DEFAULT 9 CHECK (priority BETWEEN 1 AND 10),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_knowledge_enabled_priority
  ON public.ai_knowledge_entries (enabled, priority DESC, updated_at DESC);

ALTER TABLE public.ai_knowledge_entries ENABLE ROW LEVEL SECURITY;

-- Deny direct anonymous/authenticated browser access; server uses service-role key only.
DROP POLICY IF EXISTS "deny_all_ai_knowledge" ON public.ai_knowledge_entries;
CREATE POLICY "deny_all_ai_knowledge"
  ON public.ai_knowledge_entries
  FOR ALL
  TO anon, authenticated
  USING (FALSE)
  WITH CHECK (FALSE);

CREATE TABLE IF NOT EXISTS public.owner_notification_logs (
  id TEXT PRIMARY KEY,
  reference_code TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  lead_priority TEXT NOT NULL DEFAULT 'medium',
  channels_dispatched TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL CHECK (status IN ('sent', 'retry_queued', 'sandbox_only', 'deduplicated')),
  summary_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_owner_notifications_ref
  ON public.owner_notification_logs (reference_code, created_at DESC);

ALTER TABLE public.owner_notification_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "deny_all_owner_notifications" ON public.owner_notification_logs;
CREATE POLICY "deny_all_owner_notifications"
  ON public.owner_notification_logs
  FOR ALL
  TO anon, authenticated
  USING (FALSE)
  WITH CHECK (FALSE);
