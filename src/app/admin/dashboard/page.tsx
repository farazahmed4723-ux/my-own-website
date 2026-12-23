"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Globe,
  Inbox,
  Kanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  CrmRecord,
  CrmSettings,
  DISCOVERY_CITIES,
  DISCOVERY_INDUSTRIES,
  OutreachDraftRecord,
  PIPELINE_STAGES,
  PipelineStage,
  ProposalRecord,
  ReminderRecord,
  SuppressionEntry,
  WebsiteAuditRecord,
} from "@/lib/crm/types";
import { HorizontalBarChart, TrendMiniChart } from "@/components/crm/CrmCharts";
import {
  AiOutreachPanel,
  FindBusinessesPanel,
  FollowUpsPanel,
  OwnerAiAssistantPanel,
  ProposalsPanel,
  SettingsAndCaslPanel,
  WebsiteAuditsPanel,
} from "@/components/crm/CrmWorkspacePanels";

type NavSection =
  | "overview"
  | "enquiries"
  | "qualified"
  | "pipeline"
  | "discover"
  | "audits"
  | "outreach"
  | "followups"
  | "meetings"
  | "proposals"
  | "clients"
  | "revenue"
  | "analytics"
  | "settings";

type DateRangeKey = "today" | "7d" | "30d" | "90d" | "all" | "custom";

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "enquiries", label: "New Enquiries", icon: Inbox },
  { id: "qualified", label: "Qualified Leads", icon: Sparkles },
  { id: "pipeline", label: "Sales Pipeline", icon: Kanban },
  { id: "discover", label: "Find Businesses", icon: Search },
  { id: "audits", label: "Website Audits", icon: Globe },
  { id: "outreach", label: "AI Outreach", icon: Mail },
  { id: "followups", label: "Follow-ups", icon: Clock },
  { id: "meetings", label: "Meetings", icon: Calendar },
  { id: "proposals", label: "Proposals", icon: FileText },
  { id: "clients", label: "Clients", icon: Users },
  { id: "revenue", label: "Revenue", icon: DollarSign },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const ADMIN_HEADERS = {
  "Content-Type": "application/json",
  "X-Requested-With": "XMLHttpRequest",
};

interface NotificationItem {
  id: string;
  referenceCode: string;
  leadPriority: string;
  status: string;
  subject: string;
  createdAt: string;
}

function formatCad(amount: number): string {
  return `CA$${Math.round(amount || 0).toLocaleString("en-CA")}`;
}

export default function PrivateAdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [section, setSection] = useState<NavSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Date filters
  const [dateRange, setDateRange] = useState<DateRangeKey>("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  // CRM State
  const [records, setRecords] = useState<CrmRecord[]>([]);
  const [audits, setAudits] = useState<WebsiteAuditRecord[]>([]);
  const [drafts, setDrafts] = useState<OutreachDraftRecord[]>([]);
  const [proposals, setProposals] = useState<ProposalRecord[]>([]);
  const [reminders, setReminders] = useState<ReminderRecord[]>([]);
  const [suppressions, setSuppressions] = useState<SuppressionEntry[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [settings, setSettings] = useState<CrmSettings | null>(null);
  const [storageMode, setStorageMode] = useState<"supabase" | "sandbox">("sandbox");
  const [googlePlacesConfigured, setGooglePlacesConfigured] = useState(false);

  // Filters & interactive selection
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "inbound_lead" | "outbound_prospect">("all");
  const [selectedRecord, setSelectedRecord] = useState<CrmRecord | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [auditPrefill, setAuditPrefill] = useState<{ url: string; industry: string }>({
    url: "",
    industry: "HVAC companies",
  });

  // Manual enquiry creation modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({
    recordType: "inbound_lead" as "inbound_lead" | "outbound_prospect",
    customerName: "",
    businessName: "",
    businessEmail: "",
    phone: "",
    industry: "HVAC companies",
    city: "Toronto",
    websiteUrl: "",
    service: "AI Front Desk",
    projectRequirements: "",
    estimatedValueCad: "",
  });

  const loadCrmData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/crm", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (res.ok && data.success) {
        setRecords(data.records || []);
        setAudits(data.audits || []);
        setDrafts(data.drafts || []);
        setProposals(data.proposals || []);
        setReminders(data.reminders || []);
        setSuppressions(data.suppressions || []);
        setNotifications(data.notifications || []);
        setSettings(data.settings || null);
        setStorageMode(data.storageMode || "sandbox");
        setGooglePlacesConfigured(Boolean(data.googlePlacesConfigured));

        setSelectedRecord((prev) => {
          if (!prev) return null;
          return (data.records || []).find((r: CrmRecord) => r.id === prev.id) || null;
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session", { cache: "no-store" });
        const ok = res.ok;
        setAuthenticated(ok);
        if (ok) {
          await loadCrmData();
        }
      } finally {
        setAuthChecked(true);
      }
    })();
  }, [loadCrmData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: ADMIN_HEADERS,
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Invalid owner credentials.");
      } else {
        setPasscode("");
        setAuthenticated(true);
        await loadCrmData();
      }
    } catch {
      setAuthError("Network error signing in.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", {
      method: "DELETE",
      headers: ADMIN_HEADERS,
    });
    setAuthenticated(false);
    setRecords([]);
  };

  // Date-filtered records for Overview & Analytics
  const dateFilteredRecords = useMemo(() => {
    if (dateRange === "all") return records;
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    return records.filter((r) => {
      const t = new Date(r.createdAt).getTime();
      if (Number.isNaN(t)) return true;
      if (dateRange === "today") return now - t <= dayMs;
      if (dateRange === "7d") return now - t <= 7 * dayMs;
      if (dateRange === "30d") return now - t <= 30 * dayMs;
      if (dateRange === "90d") return now - t <= 90 * dayMs;
      if (dateRange === "custom") {
        const afterStart = !customStart || t >= new Date(`${customStart}T00:00:00Z`).getTime();
        const beforeEnd = !customEnd || t <= new Date(`${customEnd}T23:59:59Z`).getTime();
        return afterStart && beforeEnd;
      }
      return true;
    });
  }, [records, dateRange, customStart, customEnd]);

  // Real computed metrics (NEVER fabricated)
  const metrics = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const inbound = dateFilteredRecords.filter((r) => r.recordType === "inbound_lead");
    const prospects = dateFilteredRecords.filter((r) => r.recordType === "outbound_prospect");
    const newToday = inbound.filter((r) => now - new Date(r.createdAt).getTime() <= dayMs).length;
    const newWeek = inbound.filter((r) => now - new Date(r.createdAt).getTime() <= 7 * dayMs).length;
    const qualified = dateFilteredRecords.filter(
      (r) => r.score.total >= 60 || r.pipelineStage === "Qualified"
    ).length;
    const pendingFollowUps = reminders.filter(
      (rem) => rem.status === "pending" || rem.status === "snoozed"
    ).length;
    const meetings = dateFilteredRecords.filter(
      (r) => r.pipelineStage === "Meeting Scheduled" || Boolean(r.meetingScheduledAt)
    ).length;
    const won = dateFilteredRecords.filter((r) => r.pipelineStage === "Won");
    const pipelineEst = dateFilteredRecords
      .filter((r) => !["Won", "Lost", "Do Not Contact"].includes(r.pipelineStage))
      .reduce((sum, r) => sum + (r.estimatedValueCad || 0), 0);
    const proposalVal = proposals.reduce((s, p) => s + (p.ownerApprovedPricingCad || 0), 0);
    const confirmedRev = dateFilteredRecords.reduce((s, r) => s + (r.confirmedValueCad || 0), 0);
    const depositsRev = dateFilteredRecords.reduce((s, r) => s + (r.depositsReceivedCad || 0), 0);
    const paidRev = dateFilteredRecords.reduce((s, r) => s + (r.actualPaidCad || 0), 0);
    const mrr = dateFilteredRecords.reduce((s, r) => s + (r.mrrCad || 0), 0);
    const outstanding = Math.max(0, confirmedRev - paidRev);
    const convRate =
      inbound.length > 0 ? Math.round((won.length / inbound.length) * 100) : 0;

    return {
      newToday,
      newWeek,
      inboundCount: inbound.length,
      prospectsCount: prospects.length,
      qualified,
      pendingFollowUps,
      meetings,
      proposalsCount: proposals.length,
      wonCount: won.length,
      pipelineEst,
      proposalVal,
      confirmedRev,
      depositsRev,
      paidRev,
      mrr,
      outstanding,
      convRate,
    };
  }, [dateFilteredRecords, reminders, proposals]);

  // Aggregations for Charts
  const charts = useMemo(() => {
    const countBy = (fn: (r: CrmRecord) => string[]) => {
      const map = new Map<string, number>();
      for (const r of dateFilteredRecords) {
        for (const k of fn(r)) {
          const clean = k.trim() || "Unspecified";
          map.set(clean, (map.get(clean) || 0) + 1);
        }
      }
      return Array.from(map.entries())
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value);
    };

    const sumCadBy = (fn: (r: CrmRecord) => string) => {
      const map = new Map<string, number>();
      for (const r of dateFilteredRecords) {
        const val = r.confirmedValueCad || r.estimatedValueCad || 0;
        if (val <= 0) continue;
        const k = fn(r) || "Other";
        map.set(k, (map.get(k) || 0) + val);
      }
      return Array.from(map.entries())
        .map(([label, value]) => ({ label, value }))
        .sort((a, b) => b.value - a.value);
    };

    // 7-day lead trend
    const trendPoints: { label: string; value: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const count = records.filter((r) => r.createdAt.slice(0, 10) === key).length;
      trendPoints.push({ label: key.slice(5), value: count });
    }

    return {
      byService: countBy((r) => (r.requestedServices.length ? r.requestedServices : ["General"])),
      byIndustry: countBy((r) => [r.industry]),
      byCity: countBy((r) => [r.city]),
      bySource: countBy((r) => [r.enquirySource]),
      byStage: countBy((r) => [r.pipelineStage]),
      revenueByIndustry: sumCadBy((r) => r.industry),
      revenueByCity: sumCadBy((r) => r.city),
      trendPoints,
    };
  }, [dateFilteredRecords, records]);

  const filteredList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (typeFilter !== "all" && r.recordType !== typeFilter) return false;
      if (!q) return true;
      return (
        r.businessName.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.industry.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.referenceCode.toLowerCase().includes(q) ||
        (r.businessEmail || "").toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, typeFilter]);

  const moveStage = async (record: CrmRecord, newStage: PipelineStage) => {
    if (record.pipelineStage === newStage) return;
    await fetch("/api/admin/crm", {
      method: "POST",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        ...record,
        pipelineStage: newStage,
      }),
    });
    await loadCrmData();
  };

  const saveRecordUpdate = async (updated: CrmRecord, addNote?: string) => {
    await fetch("/api/admin/crm", {
      method: "POST",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({ ...updated, addNote }),
    });
    await loadCrmData();
  };

  const handleAddManualRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/crm", {
      method: "POST",
      headers: ADMIN_HEADERS,
      body: JSON.stringify({
        recordType: newLeadForm.recordType,
        pipelineStage:
          newLeadForm.recordType === "outbound_prospect"
            ? "Researched Prospect"
            : "New Enquiry",
        customerName: newLeadForm.customerName,
        businessName: newLeadForm.businessName || newLeadForm.customerName,
        businessEmail: newLeadForm.businessEmail || null,
        phone: newLeadForm.phone || null,
        industry: newLeadForm.industry,
        city: newLeadForm.city,
        websiteUrl: newLeadForm.websiteUrl || null,
        requestedServices: [newLeadForm.service],
        projectRequirements: newLeadForm.projectRequirements,
        estimatedValueCad: Number(newLeadForm.estimatedValueCad) || 0,
        enquirySource:
          newLeadForm.recordType === "inbound_lead"
            ? "Manual Direct Enquiry"
            : "Manual Research",
      }),
    });
    if (res.ok) {
      setShowAddModal(false);
      setNewLeadForm({
        recordType: "inbound_lead",
        customerName: "",
        businessName: "",
        businessEmail: "",
        phone: "",
        industry: "HVAC companies",
        city: "Toronto",
        websiteUrl: "",
        service: "AI Front Desk",
        projectRequirements: "",
        estimatedValueCad: "",
      });
      await loadCrmData();
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center surface-paper p-6">
        <p className="text-sm font-semibold text-muted">Verifying owner session...</p>
      </div>
    );
  }

  // OWNER-ONLY SIGN-IN GATE (Completely separate from customer /login)
  if (!authenticated) {
    return (
      <div data-surface="light" className="min-h-[75vh] surface-band flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md surface-card p-6 sm:p-8 space-y-5 shadow-card-hover">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-[12px] bg-cobalt text-white grid place-items-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-cobalt">
                Private Owner CRM
              </p>
              <h1 className="font-heading text-2xl font-bold text-ink">
                AI by Faraz Dashboard
              </h1>
            </div>
          </div>

          <p className="text-sm text-muted leading-relaxed">
            Restricted owner-only console separated from customer accounts. Sign in with your dedicated owner admin passcode.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block space-y-1.5 text-sm font-semibold text-ink">
              <span>Owner Passcode</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter owner admin passcode"
                className="w-full min-h-[46px] px-3.5 rounded-[10px] border border-control-border bg-paper text-ink text-sm"
              />
            </label>

            {authError && (
              <p role="alert" className="text-sm font-semibold text-[var(--afb-error)]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="btn-primary w-full !min-h-[46px]"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{authSubmitting ? "Signing in..." : "Sign In to Owner CRM"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div data-surface="light" className="min-h-screen surface-band">
      {/* Top CRM Action Bar */}
      <div className="surface-paper border-b border-line px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle CRM navigation"
            className="lg:hidden w-10 h-10 rounded-[9px] border border-line grid place-items-center text-ink cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <h1 className="font-heading text-lg sm:text-xl font-bold text-ink leading-tight">
              AI by Faraz — Private CRM
            </h1>
            <p className="text-xs text-muted">
              Owner Workspace · Storage: {storageMode.toUpperCase()} · Draft-Only CASL Mode
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="btn-primary !min-h-[40px] !px-3.5 !text-xs sm:!text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Enquiry</span>
          </button>
          <button
            type="button"
            onClick={loadCrmData}
            disabled={loading}
            className="btn-secondary !min-h-[40px] !px-3 !text-xs"
            title="Refresh live CRM data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-secondary !min-h-[40px] !px-3 !text-xs"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row">
        {/* Sidebar Navigation (Desktop persistent, Mobile collapsible) */}
        <aside
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } lg:block w-full lg:w-[236px] shrink-0 surface-paper border-b lg:border-b-0 lg:border-r border-line p-3 print:hidden`}
        >
          <nav aria-label="CRM sections" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2.5 min-h-[42px] px-3 rounded-[10px] text-sm font-semibold text-left transition-colors cursor-pointer ${
                    active
                      ? "bg-cobalt text-[var(--afb-on-action)]"
                      : "text-ink hover:bg-band hover:text-cobalt"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 space-y-6">
          {/* Date Filter Bar on Overview / Analytics / Revenue */}
          {(section === "overview" || section === "analytics" || section === "revenue") && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    ["today", "Today"],
                    ["7d", "Last 7 days"],
                    ["30d", "Last 30 days"],
                    ["90d", "Last 90 days"],
                    ["all", "All time"],
                    ["custom", "Custom"],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDateRange(k)}
                    className={`min-h-[36px] px-3 rounded-full text-xs font-bold border cursor-pointer ${
                      dateRange === k
                        ? "bg-cobalt text-[var(--afb-on-action)] border-cobalt"
                        : "bg-paper text-ink border-line hover:border-cobalt"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              {dateRange === "custom" && (
                <div className="flex items-center gap-2 text-xs">
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="min-h-[36px] px-2 rounded-[8px] border border-control-border bg-paper text-ink"
                  />
                  <span className="text-muted">to</span>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="min-h-[36px] px-2 rounded-[8px] border border-control-border bg-paper text-ink"
                  />
                </div>
              )}
            </div>
          )}

          {/* 1. OVERVIEW */}
          {section === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
                {[
                  { label: "New Enquiries Today", value: String(metrics.newToday) },
                  { label: "New Enquiries (7d)", value: String(metrics.newWeek) },
                  { label: "Qualified Leads", value: String(metrics.qualified) },
                  { label: "Prospects Discovered", value: String(metrics.prospectsCount) },
                  { label: "Pending Follow-ups", value: String(metrics.pendingFollowUps) },
                  { label: "Scheduled Meetings", value: String(metrics.meetings) },
                  { label: "Proposals Created", value: String(metrics.proposalsCount) },
                  { label: "Clients Acquired", value: String(metrics.wonCount) },
                  { label: "Pipeline Value (Est.)", value: formatCad(metrics.pipelineEst) },
                  { label: "Confirmed Revenue", value: formatCad(metrics.confirmedRev) },
                  { label: "Collected Payments", value: formatCad(metrics.paidRev) },
                  { label: "Conversion Rate", value: `${metrics.convRate}%` },
                ].map((kpi) => (
                  <div key={kpi.label} className="surface-card p-4 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted leading-snug">
                      {kpi.label}
                    </p>
                    <p className="font-heading text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <OwnerAiAssistantPanel />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <TrendMiniChart title="Lead & Prospect Activity (Last 7 Days)" points={charts.trendPoints} />
                <HorizontalBarChart title="Enquiries by Service" data={charts.byService} />
                <HorizontalBarChart title="Records by Industry" data={charts.byIndustry} />
                <HorizontalBarChart title="Records by City" data={charts.byCity} />
              </div>

              {/* Internal Notifications Log */}
              <div className="surface-card p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-cobalt" />
                  <h3 className="font-heading text-base font-bold text-ink">
                    Recent Owner Notifications ({notifications.length})
                  </h3>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-sm text-muted">
                    No internal notifications logged yet. New website enquiries, qualified AI chats, and delivery alerts appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-line text-sm">
                    {notifications.slice(0, 8).map((n) => (
                      <div key={n.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-ink">{n.subject}</span>
                          <span className="text-xs text-muted ml-2">({n.referenceCode})</span>
                        </div>
                        <span className="text-xs font-bold uppercase text-cobalt">
                          {n.leadPriority} · {n.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. NEW ENQUIRIES / 3. QUALIFIED LEADS / 9. MEETINGS / 11. CLIENTS */}
          {(section === "enquiries" ||
            section === "qualified" ||
            section === "meetings" ||
            section === "clients") && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold text-ink">
                    {section === "enquiries"
                      ? "Inbound Enquiries"
                      : section === "qualified"
                      ? "Qualified Leads (Score ≥ 60)"
                      : section === "meetings"
                      ? "Scheduled Meetings"
                      : "Won Clients"}
                  </h2>
                  <p className="text-xs text-muted">
                    Inbound website/chatbot enquiries stay strictly separate from researched outbound prospects.
                  </p>
                </div>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, business, city..."
                  className="min-h-[40px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-sm w-full sm:w-64"
                />
              </div>

              {(() => {
                const list = filteredList.filter((r) => {
                  if (section === "enquiries") return r.recordType === "inbound_lead";
                  if (section === "qualified") return r.score.total >= 60 || r.pipelineStage === "Qualified";
                  if (section === "meetings")
                    return r.pipelineStage === "Meeting Scheduled" || Boolean(r.meetingScheduledAt);
                  if (section === "clients") return r.pipelineStage === "Won";
                  return true;
                });

                if (list.length === 0) {
                  return (
                    <div className="surface-card p-8 text-center space-y-2">
                      <Briefcase className="w-8 h-8 text-muted mx-auto" />
                      <p className="font-heading font-bold text-ink">No records in this view yet</p>
                      <p className="text-sm text-muted">
                        Real submissions from aibyfaraz.com or saved CRM records will appear here automatically.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {list.map((r) => (
                      <div
                        key={r.id}
                        className="surface-card p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-band text-cobalt">
                              {r.recordType === "inbound_lead" ? "Inbound Lead" : "Researched Prospect"}
                            </span>
                            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full border border-line text-ink">
                              {r.pipelineStage}
                            </span>
                            <span className="text-xs font-bold text-cobalt">
                              Score: {r.score.total}/100 ({r.score.tier})
                            </span>
                          </div>
                          <h3 className="font-heading text-base sm:text-lg font-bold text-ink">
                            {r.businessName || r.customerName}
                            {r.customerName && r.businessName && r.customerName !== r.businessName
                              ? ` — ${r.customerName}`
                              : ""}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted">
                            {r.industry} · {r.city} · Source: {r.enquirySource} ·{" "}
                            {r.requestedServices.join(", ") || "General"}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Change stage for ${r.businessName}`}
                            value={r.pipelineStage}
                            onChange={(e) => moveStage(r, e.target.value as PipelineStage)}
                            className="min-h-[38px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink text-xs font-semibold"
                          >
                            {PIPELINE_STAGES.map((st) => (
                              <option key={st} value={st}>{st}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(r)}
                            className="btn-secondary !min-h-[38px] !px-3 !text-xs"
                          >
                            Open Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* 4. KANBAN SALES PIPELINE */}
          {section === "pipeline" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-xl font-bold text-ink">CRM Sales Pipeline (12 Stages)</h2>
                  <p className="text-xs text-muted">
                    Drag cards between stages on desktop or open any card to update stage, score, CASL consent, and CAD value.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={typeFilter}
                    onChange={(e) =>
                      setTypeFilter(e.target.value as "all" | "inbound_lead" | "outbound_prospect")
                    }
                    className="min-h-[40px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-xs font-semibold"
                  >
                    <option value="all">All records</option>
                    <option value="inbound_lead">Inbound Leads Only</option>
                    <option value="outbound_prospect">Researched Prospects Only</option>
                  </select>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter pipeline..."
                    className="min-h-[40px] px-3 rounded-[9px] border border-control-border bg-paper text-ink text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-3 overflow-x-auto pb-4">
                {PIPELINE_STAGES.map((stage) => {
                  const stageCards = filteredList.filter((r) => r.pipelineStage === stage);
                  return (
                    <div
                      key={stage}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (!draggingId) return;
                        const found = records.find((r) => r.id === draggingId);
                        if (found) moveStage(found, stage);
                        setDraggingId(null);
                      }}
                      className="w-[260px] shrink-0 rounded-[14px] border border-line surface-paper p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                        <span className="font-heading text-xs font-bold uppercase tracking-wider text-ink">
                          {stage}
                        </span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-band text-cobalt">
                          {stageCards.length}
                        </span>
                      </div>

                      {stageCards.length === 0 ? (
                        <p className="text-xs text-muted py-4 text-center">Empty</p>
                      ) : (
                        <div className="space-y-2">
                          {stageCards.map((card) => (
                            <div
                              key={card.id}
                              draggable
                              onDragStart={() => setDraggingId(card.id)}
                              onClick={() => setSelectedRecord(card)}
                              className="p-3 rounded-[10px] border border-line bg-band/50 hover:border-cobalt cursor-pointer space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-1 text-[10px] font-bold uppercase">
                                <span className="text-cobalt">
                                  {card.recordType === "inbound_lead" ? "Inbound" : "Prospect"}
                                </span>
                                <span className="text-ink">{card.score.total}/100</span>
                              </div>
                              <p className="font-heading text-sm font-bold text-ink leading-snug">
                                {card.businessName || card.customerName}
                              </p>
                              <p className="text-[11px] text-muted">
                                {card.industry} · {card.city}
                              </p>
                              {card.estimatedValueCad > 0 && (
                                <p className="text-[11px] font-bold text-cobalt">
                                  Est: {formatCad(card.estimatedValueCad)}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. FIND BUSINESSES */}
          {section === "discover" && (
            <FindBusinessesPanel
              googlePlacesConfigured={googlePlacesConfigured}
              onSavedProspect={loadCrmData}
              onRunAuditUrl={(url, ind) => {
                setAuditPrefill({ url, industry: ind });
                setSection("audits");
              }}
            />
          )}

          {/* 6. WEBSITE AUDITS */}
          {section === "audits" && (
            <WebsiteAuditsPanel
              audits={audits}
              initialUrl={auditPrefill.url}
              initialIndustry={auditPrefill.industry}
              onAuditSaved={loadCrmData}
            />
          )}

          {/* 7. AI OUTREACH */}
          {section === "outreach" && (
            <AiOutreachPanel records={records} drafts={drafts} onChanged={loadCrmData} />
          )}

          {/* 8. FOLLOW-UPS */}
          {section === "followups" && (
            <FollowUpsPanel records={records} reminders={reminders} onChanged={loadCrmData} />
          )}

          {/* 10. PROPOSALS */}
          {section === "proposals" && (
            <ProposalsPanel records={records} proposals={proposals} onChanged={loadCrmData} />
          )}

          {/* 12. REVENUE (PRIVATE CAD TRACKING) */}
          {section === "revenue" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-heading text-xl font-bold text-ink">
                  Private Revenue Tracking (CAD)
                </h2>
                <p className="text-xs text-muted">
                  Strictly separates estimated opportunity pipeline from confirmed contracts and actual collected payments. Never exposed publicly.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {[
                  { label: "Estimated Pipeline", value: formatCad(metrics.pipelineEst) },
                  { label: "Proposal Value", value: formatCad(metrics.proposalVal) },
                  { label: "Confirmed Project Value", value: formatCad(metrics.confirmedRev) },
                  { label: "Deposits Received", value: formatCad(metrics.depositsRev) },
                  { label: "Actual Paid Revenue", value: formatCad(metrics.paidRev) },
                  { label: "Outstanding Balances", value: formatCad(metrics.outstanding) },
                  { label: "Monthly Recurring (MRR)", value: formatCad(metrics.mrr) },
                  { label: "Inbound Conversion Rate", value: `${metrics.convRate}%` },
                ].map((c) => (
                  <div key={c.label} className="surface-card p-4 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      {c.label}
                    </p>
                    <p className="font-heading text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
                      {c.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <HorizontalBarChart
                  title="Opportunity & Confirmed Value by Industry (CAD)"
                  data={charts.revenueByIndustry}
                  valuePrefix="CA$"
                />
                <HorizontalBarChart
                  title="Opportunity & Confirmed Value by City (CAD)"
                  data={charts.revenueByCity}
                  valuePrefix="CA$"
                />
              </div>
            </div>
          )}

          {/* 13. ANALYTICS */}
          {section === "analytics" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <TrendMiniChart title="Lead Generation Trend (7 Days)" points={charts.trendPoints} />
              <HorizontalBarChart title="Enquiries by Service" data={charts.byService} />
              <HorizontalBarChart title="Leads & Prospects by Industry" data={charts.byIndustry} />
              <HorizontalBarChart title="Leads & Prospects by City" data={charts.byCity} />
              <HorizontalBarChart title="Acquisition Sources" data={charts.bySource} />
              <HorizontalBarChart title="Pipeline Funnel by Stage" data={charts.byStage} />
            </div>
          )}

          {/* 14. SETTINGS */}
          {section === "settings" && settings && (
            <SettingsAndCaslPanel
              settings={settings}
              suppressions={suppressions}
              storageMode={storageMode}
              onChanged={loadCrmData}
            />
          )}
        </main>
      </div>

      {/* RECORD DETAIL DRAWER */}
      {selectedRecord && (
        <RecordDetailModal
          record={selectedRecord}
          onClose={() => setSelectedRecord(null)}
          onSave={saveRecordUpdate}
          onRunAudit={(url, ind) => {
            setSelectedRecord(null);
            setAuditPrefill({ url, industry: ind });
            setSection("audits");
          }}
        />
      )}

      {/* ADD MANUAL ENQUIRY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="surface-card w-full max-w-lg max-h-[90dvh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-ink">Add CRM Record Manually</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-9 h-9 rounded-full hover:bg-band grid place-items-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddManualRecord} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newLeadForm.recordType}
                  onChange={(e) =>
                    setNewLeadForm({
                      ...newLeadForm,
                      recordType: e.target.value as "inbound_lead" | "outbound_prospect",
                    })
                  }
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                >
                  <option value="inbound_lead">Inbound Enquiry</option>
                  <option value="outbound_prospect">Researched Prospect</option>
                </select>
                <select
                  value={newLeadForm.city}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                >
                  {DISCOVERY_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Business name *"
                value={newLeadForm.businessName}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, businessName: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
              />
              <input
                type="text"
                placeholder="Customer / Contact name"
                value={newLeadForm.customerName}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, customerName: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Business email"
                  value={newLeadForm.businessEmail}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, businessEmail: e.target.value })}
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                />
                <input
                  type="tel"
                  placeholder="Phone (voluntary)"
                  value={newLeadForm.phone}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newLeadForm.industry}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, industry: e.target.value })}
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                >
                  {DISCOVERY_INDUSTRIES.map((i) => (
                    <option key={i} value={i}>{i}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder="Est. value (CAD)"
                  value={newLeadForm.estimatedValueCad}
                  onChange={(e) =>
                    setNewLeadForm({ ...newLeadForm, estimatedValueCad: e.target.value })
                  }
                  className="min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
                />
              </div>
              <input
                type="url"
                placeholder="Official website URL (optional)"
                value={newLeadForm.websiteUrl}
                onChange={(e) => setNewLeadForm({ ...newLeadForm, websiteUrl: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-[8px] border border-control-border bg-paper text-ink"
              />
              <textarea
                rows={3}
                placeholder="Project requirements or notes..."
                value={newLeadForm.projectRequirements}
                onChange={(e) =>
                  setNewLeadForm({ ...newLeadForm, projectRequirements: e.target.value })
                }
                className="w-full p-3 rounded-[8px] border border-control-border bg-paper text-ink"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn-secondary !min-h-[42px] !px-4 !text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary !min-h-[42px] !px-4 !text-sm">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function RecordDetailModal({
  record,
  onClose,
  onSave,
  onRunAudit,
}: {
  record: CrmRecord;
  onClose: () => void;
  onSave: (rec: CrmRecord, addNote?: string) => Promise<void>;
  onRunAudit: (url: string, industry: string) => void;
}) {
  const [draft, setDraft] = useState<CrmRecord>(record);
  const [newNote, setNewNote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(draft, newNote);
      setNewNote("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex justify-end">
      <div className="surface-paper w-full max-w-xl h-full overflow-y-auto p-5 sm:p-6 space-y-5 border-l border-line">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-line">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-cobalt">
              {draft.referenceCode} · {draft.recordType === "inbound_lead" ? "Inbound Lead" : "Researched Prospect"}
            </p>
            <h2 className="font-heading text-xl font-bold text-ink">
              {draft.businessName || draft.customerName}
            </h2>
            <p className="text-xs text-muted">
              {draft.industry} · {draft.city} · Source: {draft.enquirySource}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-band grid place-items-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Score Breakdown (Transparent 0-100 + Manual Adjustment) */}
        <div className="surface-band rounded-[12px] p-4 border border-line space-y-2">
          <div className="flex items-center justify-between">
            <strong className="font-heading text-sm text-ink">
              Lead Score: {draft.score.total}/100 ({draft.score.tier})
            </strong>
            <label className="text-xs font-semibold text-muted flex items-center gap-1.5">
              <span>Manual adj:</span>
              <input
                type="number"
                min={-50}
                max={50}
                value={draft.score.manualAdjustment}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    score: { ...draft.score, manualAdjustment: Number(e.target.value) || 0 },
                  })
                }
                className="w-16 px-2 py-1 rounded border border-control-border bg-paper text-ink text-xs"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-muted">
            <span>Service fit: {draft.score.serviceRelevance}/30</span>
            <span>Need: {draft.score.confirmedNeed}/25</span>
            <span>Intent: {draft.score.purchaseIntent}/25</span>
            <span>Market: {draft.score.targetMarket}/10</span>
            <span>Timeline: {draft.score.timelineReadiness}/10</span>
          </div>
        </div>

        {/* CASL Compliance Gate */}
        <div className="rounded-[12px] p-4 border border-line bg-paper space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <strong className="text-ink uppercase tracking-wider">CASL Outreach Eligibility</strong>
            <span
              className={`font-bold px-2 py-0.5 rounded-full ${
                draft.casl.outreachEligible
                  ? "bg-emerald-500/15 text-emerald-700"
                  : "bg-amber-500/15 text-amber-700"
              }`}
            >
              {draft.casl.outreachEligible ? "Eligible (Manual Review)" : "Blocked"}
            </span>
          </div>
          <p className="text-muted">
            Consent: <strong>{draft.casl.consentStatus}</strong> · {draft.casl.consentBasis}
          </p>
          {draft.casl.blockReasons.length > 0 && (
            <ul className="list-disc pl-4 text-muted space-y-0.5">
              {draft.casl.blockReasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          )}
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.casl.doNotContact}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  pipelineStage: e.target.checked ? "Do Not Contact" : draft.pipelineStage,
                  casl: { ...draft.casl, doNotContact: e.target.checked, optOut: e.target.checked },
                })
              }
            />
            <span className="font-semibold text-ink">Mark Do Not Contact / Opted Out</span>
          </label>
        </div>

        {/* Stage, Contact & CAD Financials */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1 font-semibold text-muted">
            <span>Pipeline Stage</span>
            <select
              value={draft.pipelineStage}
              onChange={(e) =>
                setDraft({ ...draft, pipelineStage: e.target.value as PipelineStage })
              }
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            >
              {PIPELINE_STAGES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 font-semibold text-muted">
            <span>Scheduled Meeting (optional)</span>
            <input
              type="date"
              value={draft.meetingScheduledAt ? draft.meetingScheduledAt.slice(0, 10) : ""}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  meetingScheduledAt: e.target.value ? new Date(e.target.value).toISOString() : null,
                })
              }
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            />
          </label>

          <label className="space-y-1 font-semibold text-muted">
            <span>Estimated Opportunity (CAD)</span>
            <input
              type="number"
              min={0}
              value={draft.estimatedValueCad}
              onChange={(e) =>
                setDraft({ ...draft, estimatedValueCad: Number(e.target.value) || 0 })
              }
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            />
          </label>

          <label className="space-y-1 font-semibold text-muted">
            <span>Confirmed Project Value (CAD)</span>
            <input
              type="number"
              min={0}
              value={draft.confirmedValueCad}
              onChange={(e) =>
                setDraft({ ...draft, confirmedValueCad: Number(e.target.value) || 0 })
              }
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            />
          </label>

          <label className="space-y-1 font-semibold text-muted">
            <span>Deposits / Actual Paid (CAD)</span>
            <input
              type="number"
              min={0}
              value={draft.actualPaidCad}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  actualPaidCad: Number(e.target.value) || 0,
                  depositsReceivedCad: Number(e.target.value) || 0,
                })
              }
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            />
          </label>

          <label className="space-y-1 font-semibold text-muted">
            <span>Monthly Recurring (MRR CAD)</span>
            <input
              type="number"
              min={0}
              value={draft.mrrCad}
              onChange={(e) => setDraft({ ...draft, mrrCad: Number(e.target.value) || 0 })}
              className="w-full min-h-[40px] px-2.5 rounded-[8px] border border-control-border bg-paper text-ink"
            />
          </label>
        </div>

        <label className="block space-y-1 text-xs font-semibold text-muted">
          <span>Owner Notes</span>
          <textarea
            rows={3}
            value={draft.ownerNotes}
            onChange={(e) => setDraft({ ...draft, ownerNotes: e.target.value })}
            className="w-full p-3 rounded-[8px] border border-control-border bg-paper text-ink text-sm"
          />
        </label>

        <label className="block space-y-1 text-xs font-semibold text-muted">
          <span>Log New Communication / Internal Note</span>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="e.g. Sent discovery summary after call..."
            className="w-full min-h-[40px] px-3 rounded-[8px] border border-control-border bg-paper text-ink text-sm"
          />
        </label>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="btn-primary !min-h-[42px] !px-4 !text-sm"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
          {draft.websiteUrl && (
            <button
              type="button"
              onClick={() => onRunAudit(draft.websiteUrl!, draft.industry)}
              className="btn-secondary !min-h-[42px] !px-3.5 !text-xs"
            >
              <Globe className="w-4 h-4" />
              <span>Audit Website</span>
            </button>
          )}
        </div>

        {/* History */}
        {draft.communicationHistory.length > 0 && (
          <div className="pt-3 border-t border-line space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              Communication &amp; Activity Log
            </h3>
            <ul className="space-y-1.5 text-xs text-muted">
              {draft.communicationHistory.slice(-8).reverse().map((c) => (
                <li key={c.id} className="p-2.5 rounded-[8px] bg-band">
                  <strong className="text-ink">{c.at.slice(0, 10)} · {c.channel}:</strong> {c.summary}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
