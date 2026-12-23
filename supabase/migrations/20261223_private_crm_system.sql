-- =============================================================================
-- AI by Faraz — Phase 5 Private CRM, Lead Intelligence & Outreach System
-- Strict Owner-Only Access: RLS enabled on every table with NO public policies.
-- Only server-side Next.js API routes using SUPABASE_SERVICE_ROLE_KEY may access.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.crm_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  record_type TEXT NOT NULL CHECK (record_type IN ('inbound_lead', 'outbound_prospect')),
  pipeline_stage TEXT NOT NULL DEFAULT 'New Enquiry' CHECK (
    pipeline_stage IN (
      'New Enquiry',
      'Researched Prospect',
      'Needs Review',
      'Qualified',
      'Contacted',
      'Replied',
      'Meeting Scheduled',
      'Proposal Sent',
      'Negotiation',
      'Won',
      'Lost',
      'Do Not Contact'
    )
  ),
  customer_name TEXT NOT NULL DEFAULT '',
  business_name TEXT NOT NULL DEFAULT '',
  business_email TEXT,
  phone TEXT,
  industry TEXT NOT NULL DEFAULT 'Other',
  city TEXT NOT NULL DEFAULT 'Toronto',
  website_url TEXT,
  source_url TEXT,
  enquiry_source TEXT NOT NULL DEFAULT 'manual',
  requested_services TEXT[] NOT NULL DEFAULT '{}',
  project_requirements TEXT NOT NULL DEFAULT '',
  budget_label TEXT,
  timeline_label TEXT,
  score_total INTEGER NOT NULL DEFAULT 0 CHECK (score_total >= 0 AND score_total <= 100),
  score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  manual_score_adjustment INTEGER NOT NULL DEFAULT 0,
  casl_compliance JSONB NOT NULL DEFAULT '{}'::jsonb,
  estimated_value_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  proposal_value_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  confirmed_value_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  deposits_received_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  mrr_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  actual_paid_cad NUMERIC(12,2) NOT NULL DEFAULT 0,
  owner_notes TEXT NOT NULL DEFAULT '',
  next_follow_up_at TIMESTAMPTZ,
  meeting_scheduled_at TIMESTAMPTZ,
  communication_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  status_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_records_type_stage ON public.crm_records (record_type, pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_crm_records_created ON public.crm_records (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crm_records_email ON public.crm_records (LOWER(business_email));

CREATE TABLE IF NOT EXISTS public.crm_audits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES public.crm_records(id) ON DELETE SET NULL,
  website_url TEXT NOT NULL,
  final_url TEXT,
  http_status INTEGER,
  response_time_ms INTEGER,
  observed_facts JSONB NOT NULL DEFAULT '{}'::jsonb,
  what_they_do_well TEXT[] NOT NULL DEFAULT '{}',
  opportunities JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommendations JSONB NOT NULL DEFAULT '[]'::jsonb,
  confidence_level TEXT NOT NULL DEFAULT 'medium' CHECK (confidence_level IN ('high', 'medium', 'low')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES public.crm_records(id) ON DELETE CASCADE,
  draft_type TEXT NOT NULL CHECK (
    draft_type IN (
      'personalized_email',
      'short_intro_email',
      'linkedin_message',
      'website_improvement_proposal',
      'follow_up_email',
      'meeting_intro'
    )
  ),
  subject TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'archived')),
  casl_check JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES public.crm_records(id) ON DELETE SET NULL,
  proposal_code TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  business_name TEXT NOT NULL,
  title TEXT NOT NULL,
  project_overview TEXT NOT NULL,
  identified_requirements TEXT[] NOT NULL DEFAULT '{}',
  recommended_solution TEXT NOT NULL,
  project_scope TEXT[] NOT NULL DEFAULT '{}',
  deliverables TEXT[] NOT NULL DEFAULT '{}',
  estimated_timeline TEXT NOT NULL,
  owner_approved_pricing_cad NUMERIC(12,2),
  pricing_note TEXT NOT NULL DEFAULT 'Owner to confirm final CAD pricing before sharing externally.',
  payment_milestones TEXT[] NOT NULL DEFAULT '{}',
  revision_terms TEXT NOT NULL DEFAULT 'Two rounds of reasonable revisions included before launch.',
  next_steps TEXT NOT NULL DEFAULT 'Approve scope in writing and confirm start date.',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'reviewed', 'shared', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id UUID REFERENCES public.crm_records(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  preset_label TEXT NOT NULL DEFAULT 'custom',
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'snoozed', 'completed', 'stopped')),
  stop_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_suppression_list (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identifier_type TEXT NOT NULL CHECK (identifier_type IN ('email', 'domain', 'phone')),
  normalized_value TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL DEFAULT 'do_not_contact',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.crm_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable strict Row Level Security (no public/anon policies -> service role only)
ALTER TABLE public.crm_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_suppression_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_settings ENABLE ROW LEVEL SECURITY;
