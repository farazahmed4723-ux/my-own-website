"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mail,
  Printer,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  CrmRecord,
  CrmSettings,
  DISCOVERY_CITIES,
  DISCOVERY_INDUSTRIES,
  DRAFT_TYPES,
  DiscoveryCandidate,
  DraftType,
  OutreachDraftRecord,
  ProposalRecord,
  ReminderRecord,
  SuppressionEntry,
  WebsiteAuditRecord,
} from "@/lib/crm/types";

const ADMIN_HEADERS = {
  "Content-Type": "application/json",
  "X-Requested-With": "XMLHttpRequest",
};

export function FindBusinessesPanel({
  googlePlacesConfigured,
  onSavedProspect,
  onRunAuditUrl,
}: {
  googlePlacesConfigured: boolean;
  onSavedProspect: () => Promise<void>;
  onRunAuditUrl: (url: string, industry: string, recordId?: string) => void;
}) {
  const [industry, setIndustry] = useState<string>(DISCOVERY_INDUSTRIES[0]);
  const [city, setCity] = useState<string>(DISCOVERY_CITIES[0]);
  const [websiteFilter, setWebsiteFilter] = useState<"all" | "has_website" | "no_website">("all");
  const [limit, setLimit] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [candidates, setCandidates] = useState<DiscoveryCandidate[]>([]);
  const [savingIdx, setSavingIdx] = useState<number | null>(null);
  const [savedNames, setSavedNames] = useState<Record<string, boolean>>({});

  const runDiscovery = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/crm/discover", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ industry, city, websiteFilter, limit }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || data.notice || "Discovery request failed.");
        setCandidates([]);
      } else {
        setCandidates(data.candidates || []);
        setNotice(data.notice || "");
      }
    } catch {
      setError("Network error running permitted business discovery.");
    } finally {
      setLoading(false);
    }
  };

  const saveCandidate = async (c: DiscoveryCandidate, idx: number) => {
    setSavingIdx(idx);
    try {
      const res = await fetch("/api/admin/crm", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({
          recordType: "outbound_prospect",
          pipelineStage: "Researched Prospect",
          businessName: c.businessName,
          industry: c.industry,
          city: c.city,
          websiteUrl: c.officialWebsite,
          sourceUrl: c.sourceUrl,
          enquirySource: `Find Potential Clients (${c.sourceProvider})`,
          requestedServices: [c.recommendedService],
          projectRequirements: c.identifiedOpportunities.join(" "),
        }),
      });
      if (res.ok) {
        setSavedNames((prev) => ({ ...prev, [c.businessName]: true }));
        await onSavedProspect();
      }
    } finally {
      setSavingIdx(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-ink">Find Potential Clients</h2>
            <p className="text-sm text-muted mt-1">
              Discover Toronto &amp; GTA businesses from permitted public directories. Never guesses emails; researched prospects stay strictly separate from inbound leads.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-band text-cobalt border border-line">
            {googlePlacesConfigured
              ? "Provider: Google Places API (New)"
              : "Provider: OpenStreetMap Overpass (Free ODbL)"}
          </span>
        </div>

        <form onSubmit={runDiscovery} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <label className="text-xs font-semibold text-muted space-y-1">
            <span>Industry</span>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              {DISCOVERY_INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold text-muted space-y-1">
            <span>GTA City</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              {DISCOVERY_CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="text-xs font-semibold text-muted space-y-1">
            <span>Website Filter</span>
            <select
              value={websiteFilter}
              onChange={(e) =>
                setWebsiteFilter(e.target.value as "all" | "has_website" | "no_website")
              }
              className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              <option value="all">All listings</option>
              <option value="has_website">Has website</option>
              <option value="no_website">No website listed</option>
            </select>
          </label>

          <label className="text-xs font-semibold text-muted space-y-1">
            <span>Results</span>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              {[5, 10, 15, 20].map((n) => (
                <option key={n} value={n}>{n} businesses</option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full !min-h-[44px] !text-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{loading ? "Searching..." : "Search Directory"}</span>
            </button>
          </div>
        </form>

        {notice && (
          <p className="text-xs text-muted bg-band rounded-[9px] px-3.5 py-2.5 border border-line">
            {notice}
          </p>
        )}
        {error && (
          <p className="text-sm font-semibold text-[var(--afb-error)]">{error}</p>
        )}
      </div>

      {candidates.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {candidates.map((c, idx) => (
            <article key={`${c.businessName}-${idx}`} className="surface-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cobalt">
                    {c.industry} · {c.city}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-ink">{c.businessName}</h3>
                </div>
                <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-band text-muted shrink-0">
                  {c.websiteAvailability === "has_website" ? "Has website" : "No site listed"}
                </span>
              </div>

              <div className="text-xs text-muted space-y-1">
                {c.officialWebsite && (
                  <p className="truncate">
                    <strong className="text-ink">Website:</strong>{" "}
                    <a
                      href={c.officialWebsite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cobalt underline"
                    >
                      {c.officialWebsite}
                    </a>
                  </p>
                )}
                <p>
                  <strong className="text-ink">Recommended service:</strong> {c.recommendedService}
                </p>
                <p>
                  <strong className="text-ink">Source:</strong>{" "}
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cobalt underline inline-flex items-center gap-1"
                  >
                    <span>Public listing ({c.researchDate})</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-line">
                <button
                  type="button"
                  disabled={savingIdx === idx || savedNames[c.businessName]}
                  onClick={() => saveCandidate(c, idx)}
                  className="btn-primary !min-h-[40px] !px-3.5 !text-xs"
                >
                  {savedNames[c.businessName] ? "Saved as Prospect" : "Save Prospect to CRM"}
                </button>
                {c.officialWebsite && (
                  <button
                    type="button"
                    onClick={() => onRunAuditUrl(c.officialWebsite!, c.industry)}
                    className="btn-secondary !min-h-[40px] !px-3.5 !text-xs"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Analyze Website</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function WebsiteAuditsPanel({
  audits,
  initialUrl,
  initialIndustry,
  onAuditSaved,
}: {
  audits: WebsiteAuditRecord[];
  initialUrl?: string;
  initialIndustry?: string;
  onAuditSaved: () => Promise<void>;
}) {
  const [url, setUrl] = useState(initialUrl || "");
  const [industry, setIndustry] = useState(initialIndustry || "HVAC companies");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeAudit, setActiveAudit] = useState<WebsiteAuditRecord | null>(audits[0] || null);

  React.useEffect(() => {
    if (initialUrl) setUrl(initialUrl);
    if (initialIndustry) setIndustry(initialIndustry);
  }, [initialUrl, initialIndustry]);

  const runAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/crm/audit", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ websiteUrl: url, industry }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not analyze website.");
      } else {
        setActiveAudit(data.audit);
        await onAuditSaved();
      }
    } catch {
      setError("Network error running public website audit.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">Analyze Business Website</h2>
          <p className="text-sm text-muted mt-1">
            Non-invasive public HTML review of mobile readiness, quote/booking cues, SEO metadata, and navigation links. Strictly blocks private/internal IPs (SSRF-safe) and never submits forms or chats.
          </p>
        </div>

        <form onSubmit={runAudit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example-gta-business.ca"
            className="md:col-span-6 min-h-[44px] px-3.5 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          />
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="md:col-span-3 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            {DISCOVERY_INDUSTRIES.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={loading}
            className="md:col-span-3 btn-primary !min-h-[44px] !text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
            <span>{loading ? "Analyzing..." : "Analyze Website"}</span>
          </button>
        </form>

        {error && <p className="text-sm font-semibold text-[var(--afb-error)]">{error}</p>}
      </div>

      {activeAudit && (
        <div className="surface-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cobalt">
                Observed Public Audit · Confidence: {activeAudit.confidenceLevel}
              </p>
              <h3 className="font-heading text-lg font-bold text-ink break-all">
                {activeAudit.finalUrl || activeAudit.websiteUrl}
              </h3>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-band text-ink">
              HTTP {activeAudit.httpStatus ?? "—"} · {activeAudit.responseTimeMs ?? "—"} ms
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="space-y-2">
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-ink">
                What they are doing well
              </h4>
              <ul className="space-y-1.5 text-sm text-muted">
                {activeAudit.whatTheyDoWell.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-ink">
                Verified improvement opportunities
              </h4>
              {activeAudit.opportunities.length === 0 ? (
                <p className="text-sm text-muted">No obvious public homepage issues detected.</p>
              ) : (
                <ul className="space-y-2.5 text-sm">
                  {activeAudit.opportunities.map((opp, idx) => (
                    <li key={idx} className="p-3 rounded-[10px] bg-band border border-line">
                      <div className="flex items-center justify-between gap-2">
                        <strong className="text-ink">{opp.title}</strong>
                        <span className="text-[11px] font-bold uppercase text-cobalt">
                          {opp.confidence}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-1">Observed: {opp.observed}</p>
                      <p className="text-xs text-ink mt-0.5">{opp.impact}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-line">
            <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-ink">
              Recommended AI by Faraz services
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeAudit.recommendations.map((rec, idx) => (
                <div key={idx} className="p-4 rounded-[10px] border border-line bg-paper space-y-1">
                  <p className="font-heading font-bold text-cobalt text-sm">{rec.service}</p>
                  <p className="text-xs text-muted"><strong>Observed:</strong> {rec.observed}</p>
                  <p className="text-xs text-ink"><strong>Why relevant:</strong> {rec.whyRelevant}</p>
                  <p className="text-xs text-muted"><strong>Info needed:</strong> {rec.additionalInfoNeeded}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-muted italic">{activeAudit.caveat}</p>
        </div>
      )}

      {audits.length > 0 && (
        <div className="surface-card p-5 space-y-2">
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
            Recent Saved Audits ({audits.length})
          </h3>
          <div className="divide-y divide-line">
            {audits.slice(0, 10).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActiveAudit(a)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:text-cobalt cursor-pointer text-sm"
              >
                <span className="truncate font-semibold text-ink">{a.websiteUrl}</span>
                <span className="text-xs text-muted shrink-0">
                  {a.opportunities.length} opportunities · {a.createdAt.slice(0, 10)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AiOutreachPanel({
  records,
  drafts,
  onChanged,
}: {
  records: CrmRecord[];
  drafts: OutreachDraftRecord[];
  onChanged: () => Promise<void>;
}) {
  const [recordId, setRecordId] = useState(records[0]?.id || "");
  const [draftType, setDraftType] = useState<DraftType>("personalized_email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingDraft, setEditingDraft] = useState<OutreachDraftRecord | null>(drafts[0] || null);

  const selectedRecord = records.find((r) => r.id === recordId);

  const generateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/crm/outreach", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ recordId, draftType }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || "Could not generate draft.");
      } else {
        setEditingDraft(data.draft);
        await onChanged();
      }
    } catch {
      setError("Network error generating outreach draft.");
    } finally {
      setLoading(false);
    }
  };

  const updateDraftStatus = async (status: "draft" | "approved" | "archived") => {
    if (!editingDraft) return;
    const res = await fetch("/api/admin/crm/outreach", {
      method: "PATCH",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        id: editingDraft.id,
        subject: editingDraft.subject,
        body: editingDraft.body,
        status,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setEditingDraft(data.draft);
      await onChanged();
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">AI Personalized Outreach (Draft-Only)</h2>
          <p className="text-sm text-muted mt-1">
            Generates respectful Canadian-English drafts grounded strictly in verified observations. Messages are NEVER auto-sent and generating a draft never marks a lead as Contacted.
          </p>
        </div>

        <form onSubmit={generateDraft} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <select
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            className="md:col-span-5 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            <option value="">Select a business / enquiry...</option>
            {records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.businessName || r.customerName} ({r.recordType === "inbound_lead" ? "Inbound" : "Prospect"} · {r.city})
              </option>
            ))}
          </select>

          <select
            value={draftType}
            onChange={(e) => setDraftType(e.target.value as DraftType)}
            className="md:col-span-4 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            {DRAFT_TYPES.map((d) => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>

          <button
            type="submit"
            disabled={loading || !recordId}
            className="md:col-span-3 btn-primary !min-h-[44px] !text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Generate Draft</span>
          </button>
        </form>

        {selectedRecord && !selectedRecord.casl.outreachEligible && (
          <div className="p-3.5 rounded-[10px] border border-amber-500/40 bg-amber-500/10 text-xs text-ink space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
              <span>CASL Outreach Gate: Drafts allowed for review, external sending BLOCKED until resolved:</span>
            </p>
            <ul className="list-disc pl-5 space-y-0.5 text-muted">
              {selectedRecord.casl.blockReasons.map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
        )}

        {error && <p className="text-sm font-semibold text-[var(--afb-error)]">{error}</p>}
      </div>

      {editingDraft && (
        <div className="surface-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cobalt">
                {editingDraft.businessName} · Status: {editingDraft.status.toUpperCase()}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateDraftStatus("draft")}
                className="btn-secondary !min-h-[38px] !px-3 !text-xs"
              >
                Save Edits
              </button>
              <button
                type="button"
                onClick={() => updateDraftStatus("approved")}
                className="btn-primary !min-h-[38px] !px-3 !text-xs"
              >
                Mark Approved (Manual Send)
              </button>
            </div>
          </div>

          <input
            type="text"
            value={editingDraft.subject}
            onChange={(e) => setEditingDraft({ ...editingDraft, subject: e.target.value })}
            className="w-full min-h-[44px] px-3.5 rounded-[9px] border border-control-border bg-paper text-ink font-semibold text-sm"
          />

          <textarea
            rows={10}
            value={editingDraft.body}
            onChange={(e) => setEditingDraft({ ...editingDraft, body: e.target.value })}
            className="w-full p-3.5 rounded-[9px] border border-control-border bg-paper text-ink text-sm leading-relaxed font-mono"
          />
        </div>
      )}

      {drafts.length > 0 && (
        <div className="surface-card p-5 space-y-2">
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
            Saved Draft History ({drafts.length})
          </h3>
          <div className="divide-y divide-line">
            {drafts.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setEditingDraft(d)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-sm cursor-pointer hover:text-cobalt"
              >
                <span className="font-semibold text-ink truncate">
                  {d.businessName} — {d.subject}
                </span>
                <span className="text-xs uppercase font-bold text-cobalt shrink-0">
                  {d.status}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProposalsPanel({
  records,
  proposals,
  onChanged,
}: {
  records: CrmRecord[];
  proposals: ProposalRecord[];
  onChanged: () => Promise<void>;
}) {
  const [recordId, setRecordId] = useState(records[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState<ProposalRecord | null>(proposals[0] || null);

  const createProposal = async () => {
    if (!recordId) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/crm/proposals", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ recordId }),
      });
      const data = await res.json();
      if (res.ok && data.proposal) {
        setActive(data.proposal);
        await onChanged();
      }
    } finally {
      setLoading(false);
    }
  };

  const saveProposal = async (statusOverride?: ProposalRecord["status"]) => {
    if (!active) return;
    const res = await fetch("/api/admin/crm/proposals", {
      method: "PATCH",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        ...active,
        status: statusOverride || active.status,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setActive(data.proposal);
      await onChanged();
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4 print:hidden">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">AI-Assisted Proposal Generator</h2>
          <p className="text-sm text-muted mt-1">
            Creates editable branded AI by Faraz proposals. Never invents prices or contractual commitments — owner sets final CAD pricing before export or sharing.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            className="flex-1 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            <option value="">Select client / prospect...</option>
            {records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.businessName || r.customerName} ({r.industry} · {r.city})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={loading || !recordId}
            onClick={createProposal}
            className="btn-primary !min-h-[44px] !text-sm"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>Generate Proposal Draft</span>
          </button>
        </div>
      </div>

      {active && (
        <div className="surface-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-line">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cobalt">
                AI by Faraz · Proposal {active.proposalCode} · Status: {active.status}
              </p>
              <input
                type="text"
                value={active.title}
                onChange={(e) => setActive({ ...active, title: e.target.value })}
                className="font-heading text-xl sm:text-2xl font-bold text-ink bg-transparent border-b border-transparent focus:border-cobalt w-full mt-1"
              />
              <p className="text-sm text-muted mt-1">
                Prepared for {active.clientName} ({active.businessName}) · Toronto, ON
              </p>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <button
                type="button"
                onClick={() => saveProposal("reviewed")}
                className="btn-primary !min-h-[40px] !px-3.5 !text-xs"
              >
                Save Proposal
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-secondary !min-h-[40px] !px-3.5 !text-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="space-y-1 text-xs font-semibold text-muted">
              <span>Owner-Approved Pricing (CAD) — Leave blank until confirmed</span>
              <input
                type="number"
                min={0}
                value={active.ownerApprovedPricingCad ?? ""}
                onChange={(e) =>
                  setActive({
                    ...active,
                    ownerApprovedPricingCad:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Enter confirmed CAD amount"
                className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm font-bold"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-muted">
              <span>Estimated Timeline</span>
              <input
                type="text"
                value={active.estimatedTimeline}
                onChange={(e) => setActive({ ...active, estimatedTimeline: e.target.value })}
                className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs font-semibold text-muted">
            <span>Project Overview</span>
            <textarea
              rows={3}
              value={active.projectOverview}
              onChange={(e) => setActive({ ...active, projectOverview: e.target.value })}
              className="w-full p-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            />
          </label>

          <label className="block space-y-1 text-xs font-semibold text-muted">
            <span>Recommended Solution</span>
            <textarea
              rows={3}
              value={active.recommendedSolution}
              onChange={(e) => setActive({ ...active, recommendedSolution: e.target.value })}
              className="w-full p-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-[10px] bg-band border border-line space-y-2">
              <strong className="text-ink">Deliverables</strong>
              <ul className="list-disc pl-5 space-y-1 text-muted">
                {active.deliverables.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-[10px] bg-band border border-line space-y-2">
              <strong className="text-ink">Payment Milestones &amp; Revisions</strong>
              <ul className="list-disc pl-5 space-y-1 text-muted">
                {active.paymentMilestones.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
              <p className="text-xs text-muted pt-1">{active.revisionTerms}</p>
            </div>
          </div>
        </div>
      )}

      {proposals.length > 0 && (
        <div className="surface-card p-5 space-y-2 print:hidden">
          <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-muted">
            Proposal History ({proposals.length})
          </h3>
          <div className="divide-y divide-line">
            {proposals.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p)}
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left text-sm cursor-pointer hover:text-cobalt"
              >
                <span className="font-semibold text-ink truncate">
                  {p.proposalCode} · {p.title}
                </span>
                <span className="text-xs font-bold text-cobalt shrink-0">
                  {p.ownerApprovedPricingCad !== null
                    ? `CA$${p.ownerApprovedPricingCad.toLocaleString("en-CA")}`
                    : "Unpriced draft"}{" "}
                  · {p.status}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function FollowUpsPanel({
  records,
  reminders,
  onChanged,
}: {
  records: CrmRecord[];
  reminders: ReminderRecord[];
  onChanged: () => Promise<void>;
}) {
  const [recordId, setRecordId] = useState(records[0]?.id || "");
  const [presetDays, setPresetDays] = useState<number>(3);
  const [customDate, setCustomDate] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [error, setError] = useState<string>("");

  const addReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/crm/reminders", {
      method: "POST",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        recordId,
        presetDays: customDate ? undefined : presetDays,
        customDueAt: customDate ? new Date(customDate).toISOString() : undefined,
        note,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || "Could not schedule reminder.");
    } else {
      setNote("");
      setCustomDate("");
      await onChanged();
    }
  };

  const updateReminder = async (
    id: string,
    status: "snoozed" | "completed" | "stopped"
  ) => {
    await fetch("/api/admin/crm/reminders", {
      method: "PATCH",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ id, status, snoozeDays: 3 }),
    });
    await onChanged();
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-ink">Private Follow-up Reminders</h2>
          <p className="text-sm text-muted mt-1">
            Internal reminders only — never auto-sends messages. Automatically stops when a customer declines, unsubscribes, is closed, or marked Do Not Contact.
          </p>
        </div>

        <form onSubmit={addReminder} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <select
            value={recordId}
            onChange={(e) => setRecordId(e.target.value)}
            className="md:col-span-4 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            <option value="">Select lead / prospect...</option>
            {records.map((r) => (
              <option key={r.id} value={r.id}>
                {r.businessName || r.customerName} ({r.pipelineStage})
              </option>
            ))}
          </select>

          <select
            value={presetDays}
            onChange={(e) => setPresetDays(Number(e.target.value))}
            className="md:col-span-2 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            <option value={1}>After 1 day</option>
            <option value={3}>After 3 days</option>
            <option value={7}>After 7 days</option>
            <option value={14}>After 14 days</option>
          </select>

          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="md:col-span-2 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          />

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Reminder note..."
            className="md:col-span-2 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          />

          <button
            type="submit"
            disabled={!recordId}
            className="md:col-span-2 btn-primary !min-h-[44px] !text-sm"
          >
            <Clock className="w-4 h-4" />
            <span>Add Reminder</span>
          </button>
        </form>
        {error && <p className="text-sm font-semibold text-[var(--afb-error)]">{error}</p>}
      </div>

      <div className="surface-card p-5 space-y-3">
        <h3 className="font-heading text-base font-bold text-ink">Scheduled Reminders</h3>
        {reminders.length === 0 ? (
          <p className="text-sm text-muted py-4">No follow-up reminders scheduled yet.</p>
        ) : (
          <div className="divide-y divide-line">
            {reminders.map((rem) => (
              <div
                key={rem.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="font-heading font-bold text-ink text-sm">
                    {rem.businessName}{" "}
                    <span className="text-xs font-semibold uppercase text-cobalt ml-1">
                      [{rem.status}]
                    </span>
                  </p>
                  <p className="text-xs text-muted">
                    Due {rem.dueAt.slice(0, 10)} · {rem.note}
                    {rem.stopReason ? ` · ${rem.stopReason}` : ""}
                  </p>
                </div>
                {(rem.status === "pending" || rem.status === "snoozed") && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, "snoozed")}
                      className="btn-secondary !min-h-[36px] !px-3 !text-xs"
                    >
                      Snooze +3d
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, "completed")}
                      className="btn-primary !min-h-[36px] !px-3 !text-xs"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReminder(rem.id, "stopped")}
                      className="text-xs font-semibold text-muted hover:text-ink underline px-2 cursor-pointer"
                    >
                      Stop
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function OwnerAiAssistantPanel() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);

  const PRESETS = [
    "Show me today's qualified leads.",
    "Which customers need follow-up?",
    "What is my current sales pipeline value?",
    "Show me potential clients in Mississauga.",
  ];

  const ask = async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setLoading(true);
    setQuestion("");
    try {
      const res = await fetch("/api/admin/crm/assistant", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ question: clean }),
      });
      const data = await res.json();
      setHistory((prev) => [
        { q: clean, a: data.answer || data.error || "No response returned." },
        ...prev,
      ]);
    } catch {
      setHistory((prev) => [
        { q: clean, a: "Network error querying private CRM assistant." },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface-card p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-cobalt" />
          <h3 className="font-heading text-base font-bold text-ink">
            Private Owner AI Sales Assistant (Read-Only)
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-muted">
          Grounded in live CRM records only
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => ask(p)}
            disabled={loading}
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-band hover:border-cobalt border border-line text-ink cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(question);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about leads, follow-ups, industries, or pipeline value..."
          className="flex-1 min-h-[44px] px-3.5 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="btn-primary !min-h-[44px] !px-4 !text-sm"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>

      {history.length > 0 && (
        <div className="space-y-3 max-h-72 overflow-y-auto pt-2 border-t border-line">
          {history.map((item, i) => (
            <div key={i} className="space-y-1 text-sm">
              <p className="font-semibold text-cobalt">You: {item.q}</p>
              <p className="text-ink whitespace-pre-line bg-band p-3 rounded-[10px] text-xs sm:text-sm leading-relaxed">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SettingsAndCaslPanel({
  settings,
  suppressions,
  storageMode,
  onChanged,
}: {
  settings: CrmSettings;
  suppressions: SuppressionEntry[];
  storageMode: "supabase" | "sandbox";
  onChanged: () => Promise<void>;
}) {
  const [form, setForm] = useState<CrmSettings>(settings);
  const [savedMsg, setSavedMsg] = useState("");
  const [supType, setSupType] = useState<"email" | "domain" | "phone">("email");
  const [supVal, setSupVal] = useState("");
  const [supReason, setSupReason] = useState("Unsubscribed / Do Not Contact");

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg("");
    const res = await fetch("/api/admin/crm", {
      method: "PATCH",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ action: "update_settings", settings: form }),
    });
    if (res.ok) {
      setSavedMsg("Settings saved securely.");
      await onChanged();
    }
  };

  const addSuppression = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supVal.trim()) return;
    const res = await fetch("/api/admin/crm", {
      method: "PATCH",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        action: "add_suppression",
        identifierType: supType,
        value: supVal,
        reason: supReason,
      }),
    });
    if (res.ok) {
      setSupVal("");
      await onChanged();
    }
  };

  return (
    <div className="space-y-6">
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-xl font-bold text-ink">
              CASL Compliance, Cost Controls &amp; Settings
            </h2>
            <p className="text-sm text-muted mt-1">
              Outreach defaults strictly to manual draft-only mode. Storage mode:{" "}
              <strong className="text-ink uppercase">{storageMode}</strong>.
            </p>
          </div>
          <a
            href="/admin/chatbot"
            className="btn-secondary !min-h-[40px] !px-3.5 !text-xs"
          >
            Open Chatbot Knowledge Console
          </a>
        </div>

        <form onSubmit={saveSettings} className="space-y-4">
          <label className="block space-y-1 text-xs font-semibold text-muted">
            <span>
              Approved Compliant Business Mailing Address (CASL required for commercial emails — NEVER enter a private home address)
            </span>
            <input
              type="text"
              value={form.compliantBusinessMailingAddress}
              onChange={(e) =>
                setForm({ ...form, compliantBusinessMailingAddress: e.target.value })
              }
              placeholder="e.g. PO Box or Registered Commercial Virtual Office, Toronto, ON"
              className="w-full min-h-[44px] px-3.5 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 text-xs font-semibold text-muted">
              <span>Daily Discovery Limit</span>
              <input
                type="number"
                min={1}
                max={50}
                value={form.dailyDiscoveryLimit}
                onChange={(e) =>
                  setForm({ ...form, dailyDiscoveryLimit: Number(e.target.value) })
                }
                className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-muted">
              <span>Daily Website Audit Limit</span>
              <input
                type="number"
                min={1}
                max={50}
                value={form.dailyAuditLimit}
                onChange={(e) =>
                  setForm({ ...form, dailyAuditLimit: Number(e.target.value) })
                }
                className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </label>
            <label className="space-y-1 text-xs font-semibold text-muted">
              <span>Daily AI Draft Limit</span>
              <input
                type="number"
                min={1}
                max={100}
                value={form.dailyAiDraftLimit}
                onChange={(e) =>
                  setForm({ ...form, dailyAiDraftLimit: Number(e.target.value) })
                }
                className="w-full min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button type="submit" className="btn-primary !min-h-[44px] !text-sm">
              Save CRM Settings
            </button>
            {savedMsg && <span className="text-xs font-semibold text-emerald-600">{savedMsg}</span>}
          </div>
        </form>
      </div>

      {/* CASL Suppression List */}
      <div className="surface-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="font-heading text-lg font-bold text-ink">
            CASL Suppression / Do-Not-Contact List ({suppressions.length})
          </h3>
        </div>

        <form onSubmit={addSuppression} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <select
            value={supType}
            onChange={(e) => setSupType(e.target.value as "email" | "domain" | "phone")}
            className="md:col-span-2 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          >
            <option value="email">Email</option>
            <option value="domain">Domain</option>
            <option value="phone">Phone</option>
          </select>
          <input
            type="text"
            value={supVal}
            onChange={(e) => setSupVal(e.target.value)}
            placeholder="name@company.ca or company.ca"
            className="md:col-span-4 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          />
          <input
            type="text"
            value={supReason}
            onChange={(e) => setSupReason(e.target.value)}
            className="md:col-span-4 min-h-[44px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
          />
          <button type="submit" className="md:col-span-2 btn-secondary !min-h-[44px] !text-sm">
            <Mail className="w-4 h-4" />
            <span>Suppress</span>
          </button>
        </form>

        {suppressions.length > 0 && (
          <div className="divide-y divide-line text-sm">
            {suppressions.map((s) => (
              <div key={s.id} className="py-2 flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-ink">
                  [{s.identifierType}] {s.normalizedValue}
                </span>
                <span className="text-xs text-muted">
                  {s.reason} · {s.recordedAt.slice(0, 10)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
