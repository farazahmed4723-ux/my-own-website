"use client";

import React from "react";
import { Bot, Film, Globe, MapPin } from "lucide-react";
import {
  AI_CAPABILITY_OPTIONS,
  AI_MONTHLY_ENQUIRIES_OPTIONS,
  BUDGET_CAD_OPTIONS,
  GTA_CITY_OPTIONS,
  hasAiService,
  hasVideoService,
  hasWebsiteService,
  VIDEO_COUNT_OPTIONS,
  VIDEO_DURATION_OPTIONS,
  VIDEO_ELEMENT_OPTIONS,
  VIDEO_PLATFORM_OPTIONS,
  VIDEO_STYLE_OPTIONS,
  WEBSITE_FEATURE_OPTIONS,
  WEBSITE_MODE_OPTIONS,
  WEBSITE_PAGE_COUNT_OPTIONS,
  type QuotationDetails,
} from "@/lib/quotation";

interface BookingConditionalFieldsProps {
  services: string[];
  value: QuotationDetails;
  onChange: (next: QuotationDetails) => void;
  getErrorFor: (fieldId: string) => string | undefined;
  clearErrorFor: (fieldId: string) => void;
}

function toggleArrayItem(list: string[] | undefined, item: string): string[] {
  const current = list || [];
  return current.includes(item) ? current.filter((x) => x !== item) : [...current, item];
}

export default function BookingConditionalFields({
  services,
  value,
  onChange,
  getErrorFor,
  clearErrorFor,
}: BookingConditionalFieldsProps) {
  const showWebsite = hasWebsiteService(services);
  const showAi = hasAiService(services);
  const showVideo = hasVideoService(services);
  const showAnySpecific = showWebsite || showAi || showVideo;

  if (services.length === 0) return null;

  const website = value.website || {};
  const ai = value.ai || {};
  const video = value.video || {};

  const updateWebsite = (patch: Partial<NonNullable<QuotationDetails["website"]>>) => {
    onChange({
      ...value,
      website: { ...website, ...patch },
    });
  };

  const updateAi = (patch: Partial<NonNullable<QuotationDetails["ai"]>>) => {
    onChange({
      ...value,
      ai: { ...ai, ...patch },
    });
  };

  const updateVideo = (patch: Partial<NonNullable<QuotationDetails["video"]>>) => {
    onChange({
      ...value,
      video: { ...video, ...patch },
    });
  };

  const pillClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-[9px] border text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer select-none ${
      active
        ? "bg-paper border-cobalt text-cobalt shadow-[inset_0_0_0_1px_var(--afb-blue)]"
        : "bg-paper border-control-border text-ink hover:border-cobalt"
    }`;

  return (
    <div className="space-y-3.5 afb-swap" data-testid="conditional-quotation-blocks">
      {/* 1. WEBSITE DEVELOPMENT CONDITIONAL QUESTIONS */}
      {showWebsite && (
        <div
          id="conditional-website-section"
          className="p-4 rounded-[11px] bg-band border border-line space-y-3.5"
        >
          <div className="flex items-center gap-2 border-b border-line pb-2">
            <Globe className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <h4 className="text-sm font-bold text-ink">Website development details</h4>
            <span className="ml-auto text-[11px] font-semibold text-muted">Optional</span>
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-ink mb-1.5">
              New website or redesign?
            </legend>
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2">
              {WEBSITE_MODE_OPTIONS.map((modeOpt) => {
                const active = website.projectMode === modeOpt;
                return (
                  <button
                    key={modeOpt}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      updateWebsite({ projectMode: active ? "" : modeOpt })
                    }
                    className={`${pillClass(active)} justify-center`}
                  >
                    {modeOpt}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-web-pages" className="block text-xs font-bold text-ink mb-1">
                Approximate number of pages
              </label>
              <select
                id="q-web-pages"
                value={website.pageCount || ""}
                onChange={(e) => updateWebsite({ pageCount: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              >
                <option value="">Choose approximate size</option>
                {WEBSITE_PAGE_COUNT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="q-web-existing-url"
                className="block text-xs font-bold text-ink mb-1"
              >
                Existing website URL <span className="font-normal text-muted">(if any)</span>
              </label>
              {getErrorFor("q-web-existing-url") && (
                <p
                  id="err-q-web-existing-url"
                  className="text-xs font-semibold text-[var(--afb-error)] mb-1"
                >
                  {getErrorFor("q-web-existing-url")}
                </p>
              )}
              <input
                id="q-web-existing-url"
                type="url"
                inputMode="url"
                maxLength={240}
                value={website.existingWebsiteUrl || ""}
                onChange={(e) => {
                  updateWebsite({ existingWebsiteUrl: e.target.value });
                  clearErrorFor("q-web-existing-url");
                }}
                aria-invalid={Boolean(getErrorFor("q-web-existing-url"))}
                aria-describedby={
                  getErrorFor("q-web-existing-url") ? "err-q-web-existing-url" : undefined
                }
                placeholder="https://yourbusiness.com"
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </div>
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-ink mb-1.5">
              Required features (select any that apply)
            </legend>
            <div className="flex flex-wrap gap-2">
              {WEBSITE_FEATURE_OPTIONS.map((feat) => {
                const active = (website.features || []).includes(feat);
                return (
                  <label key={feat} className={pillClass(active)}>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        updateWebsite({
                          features: toggleArrayItem(website.features, feat),
                        })
                      }
                      className="sr-only"
                    />
                    <span>{feat}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="q-web-ref-url" className="block text-xs font-bold text-ink mb-1">
              Reference website URL <span className="font-normal text-muted">(optional style example)</span>
            </label>
            {getErrorFor("q-web-ref-url") && (
              <p
                id="err-q-web-ref-url"
                className="text-xs font-semibold text-[var(--afb-error)] mb-1"
              >
                {getErrorFor("q-web-ref-url")}
              </p>
            )}
            <input
              id="q-web-ref-url"
              type="url"
              inputMode="url"
              maxLength={240}
              value={website.referenceWebsiteUrl || ""}
              onChange={(e) => {
                updateWebsite({ referenceWebsiteUrl: e.target.value });
                clearErrorFor("q-web-ref-url");
              }}
              aria-invalid={Boolean(getErrorFor("q-web-ref-url"))}
              aria-describedby={
                getErrorFor("q-web-ref-url") ? "err-q-web-ref-url" : undefined
              }
              placeholder="https://example-you-like.com"
              className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            />
          </div>
        </div>
      )}

      {/* 2. AI FRONT DESK & AI AGENTS CONDITIONAL QUESTIONS (deduped into 1 clean block) */}
      {showAi && (
        <div
          id="conditional-ai-section"
          className="p-4 rounded-[11px] bg-band border border-line space-y-3.5"
        >
          <div className="flex items-center gap-2 border-b border-line pb-2">
            <Bot className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <h4 className="text-sm font-bold text-ink">AI Front Desk &amp; AI Agents details</h4>
            <span className="ml-auto text-[11px] font-semibold text-muted">Optional</span>
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-ink mb-1.5">
              Which AI capabilities do you need?
            </legend>
            <div className="flex flex-wrap gap-2">
              {AI_CAPABILITY_OPTIONS.map((cap) => {
                const active = (ai.capabilities || []).includes(cap);
                return (
                  <label key={cap} className={pillClass(active)}>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        updateAi({
                          capabilities: toggleArrayItem(ai.capabilities, cap),
                        })
                      }
                      className="sr-only"
                    />
                    <span>{cap}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-ai-software" className="block text-xs font-bold text-ink mb-1">
                Existing business software
              </label>
              <input
                id="q-ai-software"
                type="text"
                maxLength={160}
                value={ai.existingSoftware || ""}
                onChange={(e) => updateAi({ existingSoftware: e.target.value })}
                placeholder="e.g., Google Workspace, Jobber, HubSpot"
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </div>

            <div>
              <label htmlFor="q-ai-volume" className="block text-xs font-bold text-ink mb-1">
                Approximate monthly enquiries
              </label>
              <select
                id="q-ai-volume"
                value={ai.monthlyEnquiries || ""}
                onChange={(e) => updateAi({ monthlyEnquiries: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              >
                <option value="">Choose estimated volume</option>
                {AI_MONTHLY_ENQUIRIES_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 3. VIDEO EDITING CONDITIONAL QUESTIONS */}
      {showVideo && (
        <div
          id="conditional-video-section"
          className="p-4 rounded-[11px] bg-band border border-line space-y-3.5"
        >
          <div className="flex items-center gap-2 border-b border-line pb-2">
            <Film className="w-4 h-4 text-cobalt shrink-0" aria-hidden="true" />
            <h4 className="text-sm font-bold text-ink">Video editing details</h4>
            <span className="ml-auto text-[11px] font-semibold text-muted">Optional</span>
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-ink mb-1.5">
              Target platform(s)
            </legend>
            <div className="flex flex-wrap gap-2">
              {VIDEO_PLATFORM_OPTIONS.map((plat) => {
                const active = (video.platforms || []).includes(plat);
                return (
                  <label key={plat} className={pillClass(active)}>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        updateVideo({
                          platforms: toggleArrayItem(video.platforms, plat),
                        })
                      }
                      className="sr-only"
                    />
                    <span>{plat}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-vid-count" className="block text-xs font-bold text-ink mb-1">
                Number of videos
              </label>
              <select
                id="q-vid-count"
                value={video.videoCount || ""}
                onChange={(e) => updateVideo({ videoCount: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              >
                <option value="">Choose quantity</option>
                {VIDEO_COUNT_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="q-vid-duration" className="block text-xs font-bold text-ink mb-1">
                Typical video duration
              </label>
              <select
                id="q-vid-duration"
                value={video.duration || ""}
                onChange={(e) => updateVideo({ duration: e.target.value })}
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              >
                <option value="">Choose length</option>
                {VIDEO_DURATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="q-vid-style" className="block text-xs font-bold text-ink mb-1">
              Editing style
            </label>
            <select
              id="q-vid-style"
              value={video.editingStyle || ""}
              onChange={(e) => updateVideo({ editingStyle: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              <option value="">Choose preferred style</option>
              {VIDEO_STYLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="block text-xs font-bold text-ink mb-1.5">
              Elements to include
            </legend>
            <div className="flex flex-wrap gap-2">
              {VIDEO_ELEMENT_OPTIONS.map((el) => {
                const active = (video.elements || []).includes(el);
                return (
                  <label key={el} className={pillClass(active)}>
                    <input
                      type="checkbox"
                      checked={active}
                      onChange={() =>
                        updateVideo({
                          elements: toggleArrayItem(video.elements, el),
                        })
                      }
                      className="sr-only"
                    />
                    <span>{el}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="q-vid-ref-url" className="block text-xs font-bold text-ink mb-1">
                Reference video URL <span className="font-normal text-muted">(optional)</span>
              </label>
              {getErrorFor("q-vid-ref-url") && (
                <p
                  id="err-q-vid-ref-url"
                  className="text-xs font-semibold text-[var(--afb-error)] mb-1"
                >
                  {getErrorFor("q-vid-ref-url")}
                </p>
              )}
              <input
                id="q-vid-ref-url"
                type="url"
                inputMode="url"
                maxLength={240}
                value={video.referenceVideoUrl || ""}
                onChange={(e) => {
                  updateVideo({ referenceVideoUrl: e.target.value });
                  clearErrorFor("q-vid-ref-url");
                }}
                aria-invalid={Boolean(getErrorFor("q-vid-ref-url"))}
                aria-describedby={
                  getErrorFor("q-vid-ref-url") ? "err-q-vid-ref-url" : undefined
                }
                placeholder="https://instagram.com/reel/..."
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </div>

            <div>
              <label htmlFor="q-vid-deadline" className="block text-xs font-bold text-ink mb-1">
                Delivery deadline <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="q-vid-deadline"
                type="text"
                maxLength={100}
                value={video.deadline || ""}
                onChange={(e) => updateVideo({ deadline: e.target.value })}
                placeholder="e.g., Next Friday or flexible"
                className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4. SINGLE SHARED OPTIONAL CITY & ESTIMATED BUDGET (CAD) — NEVER REPEATED */}
      {showAnySpecific && (
        <div
          id="conditional-shared-scope"
          className="p-3.5 rounded-[11px] bg-band/60 border border-line grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <div>
            <label
              htmlFor="q-city"
              className="flex items-center gap-1 text-xs font-bold text-ink mb-1"
            >
              <MapPin className="w-3.5 h-3.5 text-cobalt" aria-hidden="true" />
              <span>City / Area</span>
              <span className="font-normal text-muted">(optional)</span>
            </label>
            <select
              id="q-city"
              value={value.city || ""}
              onChange={(e) => onChange({ ...value, city: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              <option value="">Toronto / GTA (default)</option>
              {GTA_CITY_OPTIONS.map((cityOpt) => (
                <option key={cityOpt} value={cityOpt}>
                  {cityOpt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="q-budget-cad" className="block text-xs font-bold text-ink mb-1">
              Optional estimated budget (CAD)
            </label>
            <select
              id="q-budget-cad"
              value={value.budgetCad || ""}
              onChange={(e) => onChange({ ...value, budgetCad: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 rounded-[9px] border border-control-border bg-paper text-ink text-sm"
            >
              <option value="">Prefer to discuss on call</option>
              {BUDGET_CAD_OPTIONS.filter((b) => b !== "Prefer to discuss on call").map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
