"use client";

import React from "react";
import { TradeProfile } from "@/data/trades";

interface ExampleConversationProps {
  trade: TradeProfile;
}

/**
 * Clean labelled message-thread visual showing how missed calls become booked jobs.
 * Clearly labelled "Example conversation — not a real customer."
 */
export default function ExampleConversation({ trade }: ExampleConversationProps) {
  return (
    <div className="bg-white border border-line rounded-card overflow-hidden">
      {/* Mandatory honest top label */}
      <div className="px-5 py-3.5 bg-band border-b border-line flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gold shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-navy">
            Example conversation — not a real customer.
          </span>
        </div>
        <span className="text-xs font-medium text-muted">{trade.exampleTitle}</span>
      </div>

      {/* Message thread with timestamps */}
      <div className="p-5 sm:p-6 space-y-4">
        {trade.exampleMessages.map((msg, idx) => {
          if (msg.sender === "system") {
            return (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-btn bg-band border border-line text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-teal">
                    {msg.time}
                  </span>
                  {msg.label && (
                    <span className="font-semibold text-navy">— {msg.label}</span>
                  )}
                </div>
                <span className="text-muted text-sm">{msg.text}</span>
              </div>
            );
          }

          const isBusiness = msg.sender === "business";
          return (
            <div
              key={idx}
              className={`flex flex-col ${isBusiness ? "items-start" : "items-end"}`}
            >
              <div className="flex items-center gap-2 text-xs text-muted mb-1 px-1">
                <span className="font-mono font-medium">{msg.time}</span>
                {msg.label ? (
                  <span>— {msg.label}</span>
                ) : (
                  <span>— {isBusiness ? "Your business number" : "Caller"}</span>
                )}
              </div>
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-card px-4 py-3 text-sm sm:text-[15px] leading-relaxed ${
                  isBusiness
                    ? "bg-teal-soft text-navy border border-teal/25"
                    : "bg-navy text-white"
                }`}
              >
                {msg.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
