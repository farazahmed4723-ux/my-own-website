"use client";

import React from "react";

export interface ChartDatum {
  label: string;
  value: number;
  sublabel?: string;
}

export function HorizontalBarChart({
  title,
  data,
  valuePrefix = "",
  emptyMessage = "No real records in this period yet.",
}: {
  title: string;
  data: ChartDatum[];
  valuePrefix?: string;
  emptyMessage?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className="surface-card p-5 space-y-3.5">
      <h3 className="font-heading text-base font-bold text-ink">{title}</h3>
      {data.length === 0 ? (
        <p className="text-sm text-muted py-4">{emptyMessage}</p>
      ) : (
        <div className="space-y-2.5">
          {data.slice(0, 8).map((item) => {
            const pct = Math.max(4, Math.round((item.value / max) * 100));
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-ink truncate">{item.label}</span>
                  <span className="font-bold text-cobalt tabular-nums shrink-0">
                    {valuePrefix}
                    {item.value.toLocaleString("en-CA")}
                    {item.sublabel ? ` · ${item.sublabel}` : ""}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-band overflow-hidden">
                  <div
                    className="h-full rounded-full bg-cobalt transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function TrendMiniChart({
  title,
  points,
  valuePrefix = "",
  emptyMessage = "No activity recorded in this date window.",
}: {
  title: string;
  points: { label: string; value: number }[];
  valuePrefix?: string;
  emptyMessage?: string;
}) {
  const total = points.reduce((s, p) => s + p.value, 0);
  const max = Math.max(1, ...points.map((p) => p.value));

  return (
    <div className="surface-card p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-base font-bold text-ink">{title}</h3>
        <span className="text-xs font-bold text-cobalt tabular-nums">
          Total: {valuePrefix}
          {total.toLocaleString("en-CA")}
        </span>
      </div>

      {total === 0 ? (
        <p className="text-sm text-muted py-6">{emptyMessage}</p>
      ) : (
        <div className="pt-2">
          <div className="h-32 flex items-end gap-1.5 sm:gap-2">
            {points.map((p) => {
              const hPct = Math.max(6, Math.round((p.value / max) * 100));
              return (
                <div
                  key={p.label}
                  className="flex-1 flex flex-col items-center justify-end gap-1 h-full min-w-0"
                  title={`${p.label}: ${valuePrefix}${p.value.toLocaleString("en-CA")}`}
                >
                  <span className="text-[10px] font-semibold text-muted tabular-nums">
                    {p.value > 0 ? p.value : ""}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-[6px] bg-cobalt/85 hover:bg-cobalt transition-colors"
                      style={{ height: `${hPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-muted truncate max-w-full">
                    {p.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
