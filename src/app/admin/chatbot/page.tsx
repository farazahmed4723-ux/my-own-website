"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  Check,
  Edit3,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";

interface SalesLeadProfile {
  businessName?: string;
  location?: string;
  projectRequirements?: string;
  budget?: string;
  intentTier?: string;
  leadPriority?: string;
  conversationSummary?: string;
  recommendedNextAction?: string;
  sessionId?: string;
}

interface QueueLead {
  referenceCode: string;
  state: string;
  mode: string;
  services: string[];
  trade: string;
  purpose: string;
  timeframe: string;
  name: string;
  contactType: string;
  normalizedContact: string;
  sourcePage: string;
  marketingConsent: boolean;
  notificationStatus: string;
  notificationSentAt?: string | null;
  notificationChannels?: string[];
  salesProfile?: SalesLeadProfile | null;
  storageMode: string;
  createdAt: string;
}

interface OwnerNotificationLogEntry {
  id: string;
  referenceCode: string;
  idempotencyKey: string;
  leadPriority: string;
  channelsDispatched: string[];
  status: string;
  subject: string;
  summaryText: string;
  createdAt: string;
}

interface CustomKnowledgeEntry {
  id: string;
  title: string;
  category: string;
  content: string;
  keywords: string[];
  priority: number;
  enabled: boolean;
  updatedAt: string;
  createdAt: string;
}

interface SyncedKnowledgeSummary {
  id: string;
  title: string;
  category: string;
  keywordsCount: number;
  preview: string;
}

interface ChatbotStats {
  totalInteractions: number;
  totalHotLeads: number;
  knowledgeChunksCount: number;
  syncedKnowledgeCount?: number;
  customKnowledgeCount?: number;
}

const KNOWLEDGE_CATEGORIES = [
  { value: "service", label: "Services & Solutions" },
  { value: "pricing", label: "Pricing Policies" },
  { value: "bio", label: "Founder & Business Profile" },
  { value: "portfolio", label: "Portfolio & Case Studies" },
  { value: "video_editing", label: "Video Editing" },
  { value: "faq", label: "FAQs & Process" },
  { value: "policy", label: "Approved Terms & Guardrails" },
  { value: "contact", label: "Contact & Availability" },
];

type AdminTab = "leads" | "knowledge" | "notifications";

/**
 * Owner-only AI Sales Assistant Administration, Editable Knowledge Base & Lead Approval Queue.
 * - Authenticated strictly via HttpOnly SameSite=Strict session cookie (/api/admin/session).
 * - Zero credentials stored in localStorage, sessionStorage, or URL query parameters.
 */
export default function AdminChatbotPage() {
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(true);
  const [passcode, setPasscode] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");

  const [leads, setLeads] = useState<QueueLead[]>([]);
  const [notifications, setNotifications] = useState<OwnerNotificationLogEntry[]>([]);
  const [stats, setStats] = useState<ChatbotStats | null>(null);
  const [approvalLinkMap, setApprovalLinkMap] = useState<Record<string, string>>({});

  // Editable Knowledge Base state
  const [customEntries, setCustomEntries] = useState<CustomKnowledgeEntry[]>([]);
  const [syncedSummary, setSyncedSummary] = useState<SyncedKnowledgeSummary[]>([]);
  const [kbStorageMode, setKbStorageMode] = useState<string>("sandbox");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kbTitle, setKbTitle] = useState<string>("");
  const [kbCategory, setKbCategory] = useState<string>("service");
  const [kbKeywords, setKbKeywords] = useState<string>("");
  const [kbContent, setKbContent] = useState<string>("");
  const [kbPriority, setKbPriority] = useState<number>(9);
  const [kbEnabled, setKbEnabled] = useState<boolean>(true);
  const [kbSaving, setKbSaving] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const [leadsRes, chatRes, kbRes] = await Promise.all([
        fetch("/api/admin/leads", { cache: "no-store", credentials: "same-origin" }),
        fetch("/api/admin/chatbot", { cache: "no-store", credentials: "same-origin" }),
        fetch("/api/admin/knowledge", { cache: "no-store", credentials: "same-origin" }),
      ]);
      if (leadsRes.status === 401 || chatRes.status === 401 || kbRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (leadsRes.ok) {
        const lj = (await leadsRes.json()) as {
          leads?: QueueLead[];
          notifications?: OwnerNotificationLogEntry[];
        };
        setLeads(lj.leads || []);
        setNotifications(lj.notifications || []);
      }
      if (chatRes.ok) {
        const cj = (await chatRes.json()) as { stats?: ChatbotStats };
        setStats(cj.stats || null);
      }
      if (kbRes.ok) {
        const kj = (await kbRes.json()) as {
          storageMode?: string;
          customEntries?: CustomKnowledgeEntry[];
          syncedSummary?: SyncedKnowledgeSummary[];
        };
        setKbStorageMode(kj.storageMode || "sandbox");
        setCustomEntries(kj.customEntries || []);
        setSyncedSummary(kj.syncedSummary || []);
      }
    } catch {
      setErrorMsg("Could not load owner console data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session", {
          cache: "no-store",
          credentials: "same-origin",
        });
        if (res.ok) {
          setAuthenticated(true);
          await loadData();
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Sign-in failed.");
        return;
      }
      setPasscode("");
      setAuthenticated(true);
      await loadData();
    } catch {
      setErrorMsg("Network error signing in.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", {
      method: "DELETE",
      credentials: "same-origin",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    setAuthenticated(false);
    setLeads([]);
    setNotifications([]);
    setCustomEntries([]);
    setStats(null);
    setApprovalLinkMap({});
  };

  const handleLeadDecision = async (
    referenceCode: string,
    action: "approve" | "reject" | "cancel"
  ) => {
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({ referenceCode, action }),
    });
    const data = (await res.json()) as {
      success?: boolean;
      error?: string;
      approvalPath?: string;
    };
    if (!res.ok || !data.success) {
      setErrorMsg(data.error || "Action failed.");
      return;
    }
    if (data.approvalPath) {
      setApprovalLinkMap((prev) => ({ ...prev, [referenceCode]: data.approvalPath! }));
    }
    setStatusMsg(`Updated ${referenceCode} (${action}).`);
    await loadData();
  };

  const resetKbForm = () => {
    setEditingId(null);
    setKbTitle("");
    setKbCategory("service");
    setKbKeywords("");
    setKbContent("");
    setKbPriority(9);
    setKbEnabled(true);
  };

  const startEditEntry = (entry: CustomKnowledgeEntry) => {
    setEditingId(entry.id);
    setKbTitle(entry.title);
    setKbCategory(entry.category);
    setKbKeywords(entry.keywords.join(", "));
    setKbContent(entry.content);
    setKbPriority(entry.priority);
    setKbEnabled(entry.enabled);
    setActiveTab("knowledge");
  };

  const handleSaveKnowledge = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setKbSaving(true);
    try {
      const res = await fetch("/api/admin/knowledge", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          title: kbTitle,
          category: kbCategory,
          keywords: kbKeywords,
          content: kbContent,
          priority: kbPriority,
          enabled: kbEnabled,
        }),
      });
      const data = (await res.json()) as { success?: boolean; error?: string };
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Failed to save knowledge entry.");
        return;
      }
      setStatusMsg(editingId ? "Knowledge entry updated live." : "Knowledge entry added live.");
      resetKbForm();
      await loadData();
    } catch {
      setErrorMsg("Network error saving knowledge entry.");
    } finally {
      setKbSaving(false);
    }
  };

  const handleDeleteKnowledge = async (id: string) => {
    setErrorMsg("");
    setStatusMsg("");
    const res = await fetch("/api/admin/knowledge", {
      method: "DELETE",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify({ id, confirm: true }),
    });
    const data = (await res.json()) as { success?: boolean; error?: string };
    if (!res.ok || !data.success) {
      setErrorMsg(data.error || "Failed to delete entry.");
      return;
    }
    if (editingId === id) resetKbForm();
    setStatusMsg("Knowledge entry removed.");
    await loadData();
  };

  if (checking) {
    return (
      <div className="surface-paper py-16 px-4 text-center text-sm text-muted">
        Checking owner session...
      </div>
    );
  }

  return (
    <div className="surface-paper py-12 px-4 sm:px-6" data-clarity-mask="true">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-cobalt" aria-hidden="true" />
            <div>
              <h1 className="font-heading text-2xl font-bold text-ink">
                AI by Faraz — Owner Sales Console
              </h1>
              <p className="text-xs text-muted">
                Private no-store admin view · Lead approval queue, editable knowledge base &amp; alerts
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authenticated && (
              <>
                <button
                  type="button"
                  onClick={loadData}
                  disabled={loading}
                  className="btn-secondary !min-h-[40px] !px-3 !text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary !min-h-[40px] !px-3 !text-xs"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign out</span>
                </button>
              </>
            )}
            <Link href="/" className="text-xs font-semibold text-cobalt underline underline-offset-4">
              Return to site
            </Link>
          </div>
        </div>

        {!authenticated ? (
          <div className="max-w-md mx-auto surface-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-ink">
              <Lock className="w-5 h-5 text-cobalt" aria-hidden="true" />
              <h2 className="font-heading text-lg font-bold">Owner sign-in required</h2>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="owner-passcode" className="block text-sm font-bold text-ink mb-1">
                  Owner admin passcode
                </label>
                <input
                  id="owner-passcode"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter owner passcode"
                  className="w-full min-h-[46px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                />
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-semibold text-[var(--afb-error)]">
                  {errorMsg}
                </p>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full !text-sm">
                {loading ? "Signing in..." : "Unlock owner console"}
              </button>
            </form>

            <p className="text-xs text-muted">
              Configured server-side via <code>ADMIN_OWNER_PASSWORD_SHA256</code> or{" "}
              <code>ADMIN_SECRET_KEY</code> + <code>ADMIN_SESSION_SECRET</code>.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {errorMsg && (
              <div
                role="alert"
                className="p-3 rounded-[10px] border border-[var(--afb-error)] text-sm text-[var(--afb-error)]"
              >
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div
                role="status"
                className="p-3 rounded-[10px] border border-cobalt/40 bg-band text-sm font-semibold text-ink"
              >
                {statusMsg}
              </div>
            )}

            {/* KPI Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="surface-card p-4">
                <p className="text-xs text-muted font-semibold">Qualified Leads</p>
                <p className="font-heading text-2xl font-bold text-ink mt-1">{leads.length}</p>
              </div>
              <div className="surface-card p-4">
                <p className="text-xs text-muted font-semibold">Owner Alerts Logged</p>
                <p className="font-heading text-2xl font-bold text-ink mt-1">
                  {notifications.length}
                </p>
              </div>
              <div className="surface-card p-4">
                <p className="text-xs text-muted font-semibold">Synced Site Chunks</p>
                <p className="font-heading text-2xl font-bold text-ink mt-1">
                  {stats?.syncedKnowledgeCount ?? syncedSummary.length}
                </p>
              </div>
              <div className="surface-card p-4">
                <p className="text-xs text-muted font-semibold">Custom Admin Entries</p>
                <p className="font-heading text-2xl font-bold text-ink mt-1">
                  {customEntries.length}
                </p>
              </div>
            </div>

            {/* Admin Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-line pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("leads")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-bold cursor-pointer ${
                  activeTab === "leads"
                    ? "bg-cobalt text-[var(--afb-on-action)]"
                    : "surface-card text-ink hover:border-cobalt"
                }`}
              >
                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Qualified Leads ({leads.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("knowledge")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-bold cursor-pointer ${
                  activeTab === "knowledge"
                    ? "bg-cobalt text-[var(--afb-on-action)]"
                    : "surface-card text-ink hover:border-cobalt"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Editable Knowledge Base ({customEntries.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notifications")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[9px] text-xs font-bold cursor-pointer ${
                  activeTab === "notifications"
                    ? "bg-cobalt text-[var(--afb-on-action)]"
                    : "surface-card text-ink hover:border-cobalt"
                }`}
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Owner Notifications ({notifications.length})</span>
              </button>
            </div>

            {/* TAB 1: QUALIFIED LEADS & OWNER APPROVAL QUEUE */}
            {activeTab === "leads" && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold text-ink">
                    Qualified Lead Review Queue
                  </h2>
                  <p className="text-xs text-muted">
                    No price, contract, or appointment is confirmed until you click Approve.
                  </p>
                </div>

                {leads.length === 0 ? (
                  <p className="surface-card p-6 text-sm text-muted">
                    No verified lead requests in the queue yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {leads.map((lead) => {
                      const sp = lead.salesProfile;
                      const priority = (sp?.leadPriority || "medium").toUpperCase();
                      return (
                        <div
                          key={lead.referenceCode}
                          className="surface-card p-5 flex flex-col gap-3"
                        >
                          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                            <div className="space-y-1.5 text-sm">
                              <div className="flex flex-wrap items-center gap-2">
                                <strong className="font-heading text-ink text-base">
                                  {lead.name}
                                </strong>
                                {sp?.businessName && (
                                  <span className="text-xs font-semibold text-muted">
                                    ({sp.businessName})
                                  </span>
                                )}
                                <span className="text-xs font-mono text-cobalt">
                                  {lead.referenceCode}
                                </span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-band text-ink">
                                  {lead.state}
                                </span>
                                <span className="text-[11px] font-bold px-2 py-0.5 rounded border border-cobalt/40 text-cobalt">
                                  {priority} PRIORITY
                                </span>
                                <span className="text-[11px] px-2 py-0.5 rounded border border-line text-muted">
                                  {lead.mode}
                                </span>
                              </div>

                              <p className="text-ink font-medium">
                                {lead.trade}
                                {sp?.location ? ` · ${sp.location}` : ""} ·{" "}
                                {lead.services.join(" + ")} · {lead.timeframe}
                                {sp?.budget ? ` · Budget: ${sp.budget}` : ""}
                              </p>

                              <p className="text-xs text-muted">
                                {lead.contactType}: <strong>{lead.normalizedContact}</strong> ·
                                Source: {lead.sourcePage} · Notify: {lead.notificationStatus}
                                {lead.notificationChannels && lead.notificationChannels.length > 0
                                  ? ` (${lead.notificationChannels.join(", ")})`
                                  : ""}
                              </p>

                              {sp?.conversationSummary && (
                                <p className="text-xs text-muted bg-band/70 p-2.5 rounded-[8px] border border-line">
                                  <strong className="text-ink">Summary:</strong>{" "}
                                  {sp.conversationSummary}
                                </p>
                              )}

                              {sp?.recommendedNextAction && (
                                <p className="text-xs text-cobalt font-medium">
                                  <strong>Next action:</strong> {sp.recommendedNextAction}
                                </p>
                              )}

                              {approvalLinkMap[lead.referenceCode] && (
                                <p className="text-xs text-cobalt font-mono break-all pt-1">
                                  One-time approval link: {approvalLinkMap[lead.referenceCode]}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {lead.state === "verified_pending_review" && (
                                <button
                                  type="button"
                                  onClick={() => handleLeadDecision(lead.referenceCode, "approve")}
                                  className="btn-primary !min-h-[40px] !px-3 !text-xs"
                                >
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Approve</span>
                                </button>
                              )}
                              {lead.state !== "rejected" && lead.state !== "cancelled" && (
                                <button
                                  type="button"
                                  onClick={() => handleLeadDecision(lead.referenceCode, "reject")}
                                  className="btn-secondary !min-h-[40px] !px-3 !text-xs"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Reject</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* TAB 2: EDITABLE BUSINESS KNOWLEDGE BASE */}
            {activeTab === "knowledge" && (
              <section className="space-y-6">
                <div className="surface-card p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-lg font-bold text-ink">
                        {editingId ? "Edit Knowledge Entry" : "Add Business Knowledge Entry"}
                      </h2>
                      <p className="text-xs text-muted">
                        Updates sync immediately into AI by Faraz Assistant without modifying code
                        (Store: {kbStorageMode}). Never paste API keys or private credentials.
                      </p>
                    </div>
                    {editingId && (
                      <button
                        type="button"
                        onClick={resetKbForm}
                        className="btn-secondary !min-h-[36px] !px-3 !text-xs"
                      >
                        Cancel edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveKnowledge} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="kb-title"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          Entry Title
                        </label>
                        <input
                          id="kb-title"
                          type="text"
                          required
                          minLength={3}
                          maxLength={120}
                          value={kbTitle}
                          onChange={(e) => setKbTitle(e.target.value)}
                          placeholder="e.g., Holiday Support Hours or New Video Package Scope"
                          className="w-full min-h-[42px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="kb-category"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          Category
                        </label>
                        <select
                          id="kb-category"
                          value={kbCategory}
                          onChange={(e) => setKbCategory(e.target.value)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                        >
                          {KNOWLEDGE_CATEGORIES.map((c) => (
                            <option key={c.value} value={c.value}>
                              {c.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="kb-keywords"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          Trigger Keywords (comma-separated, EN / Urdu / Roman Urdu)
                        </label>
                        <input
                          id="kb-keywords"
                          type="text"
                          value={kbKeywords}
                          onChange={(e) => setKbKeywords(e.target.value)}
                          placeholder="e.g., retainer, monthly support, maintenance, support hours"
                          className="w-full min-h-[42px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="kb-priority"
                          className="block text-xs font-bold text-ink mb-1"
                        >
                          Priority (1–10)
                        </label>
                        <input
                          id="kb-priority"
                          type="number"
                          min={1}
                          max={10}
                          value={kbPriority}
                          onChange={(e) => setKbPriority(Number(e.target.value) || 9)}
                          className="w-full min-h-[42px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="kb-content" className="block text-xs font-bold text-ink mb-1">
                        Verified Business Fact / Answer Guidance
                      </label>
                      <textarea
                        id="kb-content"
                        required
                        minLength={10}
                        maxLength={2200}
                        rows={4}
                        value={kbContent}
                        onChange={(e) => setKbContent(e.target.value)}
                        placeholder="Write clear, truthful facts the assistant can share with customers..."
                        className="w-full px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink cursor-pointer">
                        <input
                          type="checkbox"
                          checked={kbEnabled}
                          onChange={(e) => setKbEnabled(e.target.checked)}
                          className="w-4 h-4 accent-[var(--afb-cobalt)]"
                        />
                        <span>Active in live AI Sales Assistant</span>
                      </label>

                      <button
                        type="submit"
                        disabled={kbSaving}
                        className="btn-primary !min-h-[42px] !px-4 !text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {kbSaving
                            ? "Saving..."
                            : editingId
                            ? "Update knowledge entry"
                            : "Save to knowledge base"}
                        </span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Custom Entries List */}
                <div className="space-y-3">
                  <h3 className="font-heading text-base font-bold text-ink">
                    Custom Owner Knowledge Entries ({customEntries.length})
                  </h3>
                  {customEntries.length === 0 ? (
                    <p className="surface-card p-5 text-sm text-muted">
                      No custom admin entries added yet. The assistant is currently using all{" "}
                      {syncedSummary.length} auto-synchronized website modules below.
                    </p>
                  ) : (
                    customEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="surface-card p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="font-heading text-ink">{entry.title}</strong>
                            <span className="text-[11px] px-2 py-0.5 rounded bg-band text-ink font-semibold">
                              {entry.category}
                            </span>
                            <span className="text-[11px] text-muted">
                              {entry.enabled ? "Active" : "Paused"} · Priority {entry.priority}
                            </span>
                          </div>
                          <p className="text-xs text-muted whitespace-pre-line">{entry.content}</p>
                          {entry.keywords.length > 0 && (
                            <p className="text-[11px] text-cobalt">
                              Keywords: {entry.keywords.join(", ")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditEntry(entry)}
                            className="btn-secondary !min-h-[36px] !px-2.5 !text-xs"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteKnowledge(entry.id)}
                            className="btn-secondary !min-h-[36px] !px-2.5 !text-xs text-[var(--afb-error)]"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Read-only Auto-Synced Website Content */}
                <div className="space-y-2">
                  <h3 className="font-heading text-base font-bold text-ink">
                    Auto-Synchronized Website Content ({syncedSummary.length} modules)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {syncedSummary.map((item) => (
                      <div key={item.id} className="surface-card p-3.5 text-xs space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <strong className="text-ink truncate">{item.title}</strong>
                          <span className="px-1.5 py-0.5 rounded bg-band text-muted shrink-0">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-muted line-clamp-2">{item.preview}…</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* TAB 3: REAL-TIME OWNER NOTIFICATIONS LOG */}
            {activeTab === "notifications" && (
              <section className="space-y-4">
                <div>
                  <h2 className="font-heading text-xl font-bold text-ink">
                    Real-Time Owner Notification Log
                  </h2>
                  <p className="text-xs text-muted">
                    Deduplicated alerts dispatched after durable lead persistence (Email, Telegram,
                    WhatsApp Business, or Sandbox log in preview).
                  </p>
                </div>

                {notifications.length === 0 ? (
                  <p className="surface-card p-6 text-sm text-muted">
                    No owner notifications dispatched yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div key={n.id} className="surface-card p-4 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-sm font-heading text-ink">{n.subject}</strong>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-band font-semibold text-ink">
                              {n.status}
                            </span>
                            <span className="font-mono text-cobalt">{n.referenceCode}</span>
                          </div>
                        </div>
                        <p className="text-muted">
                          Channels: {n.channelsDispatched.join(", ") || "none"} · Sent:{" "}
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                        <pre className="whitespace-pre-wrap font-sans text-xs text-ink bg-band/60 p-3 rounded-[8px] border border-line">
                          {n.summaryText}
                        </pre>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
