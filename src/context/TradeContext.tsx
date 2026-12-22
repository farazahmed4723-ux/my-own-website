"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface BookingFocusRequest {
  services?: string[];
  trade?: string;
  whatsapp?: boolean;
  sampleRef?: string;
  nonce: number;
}

interface TradeContextValue {
  /** Deliberately chosen trade by the visitor — stays empty until chosen */
  selectedTrade: string;
  setSelectedTrade: (tradeId: string, _emitEvent?: boolean) => void;
  /** Active example trade shown in the homepage conversation demo (defaults to HVAC) */
  demoTrade: string;
  setDemoTrade: (tradeId: string) => void;
  selectedNeed: string;
  setSelectedNeed: (need: string) => void;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
  isFormFocused: boolean;
  setIsFormFocused: (focused: boolean) => void;
  isBookingInView: boolean;
  setIsBookingInView: (inView: boolean) => void;
  bookingRequest: BookingFocusRequest | null;
  triggerBookingFlow: (opts?: {
    service?: string;
    services?: string[];
    trade?: string;
    whatsapp?: boolean;
    sampleRef?: string;
  }) => void;
}

const TradeContext = createContext<TradeContextValue>({
  selectedTrade: "",
  setSelectedTrade: () => {},
  demoTrade: "hvac",
  setDemoTrade: () => {},
  selectedNeed: "",
  setSelectedNeed: () => {},
  isChatOpen: false,
  setIsChatOpen: () => {},
  isFormFocused: false,
  setIsFormFocused: () => {},
  isBookingInView: false,
  setIsBookingInView: () => {},
  bookingRequest: null,
  triggerBookingFlow: () => {},
});

const STORAGE_KEY = "aibyfaraz_selected_trade_v2";

export function TradeProvider({ children }: { children: React.ReactNode }) {
  const [selectedTrade, setTradeState] = useState<string>("");
  const [demoTrade, setDemoTradeState] = useState<string>("hvac");
  const [selectedNeed, setSelectedNeed] = useState<string>("");
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isFormFocused, setIsFormFocused] = useState<boolean>(false);
  const [isBookingInView, setIsBookingInView] = useState<boolean>(false);
  const [bookingRequest, setBookingRequest] = useState<BookingFocusRequest | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("trade");
      if (fromUrl) {
        const clean = fromUrl.trim();
        setTradeState(clean);
        setDemoTradeState(clean.toLowerCase());
        sessionStorage.setItem(STORAGE_KEY, clean);
        return;
      }
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        setTradeState(saved);
        setDemoTradeState(saved.toLowerCase());
      }
    } catch {
      // Unavailable storage — remain fully usable in memory
    }
  }, []);

  const setSelectedTrade = useCallback((tradeId: string) => {
    setTradeState(tradeId);
    if (tradeId) {
      setDemoTradeState(tradeId.toLowerCase());
    }
    try {
      if (tradeId) {
        sessionStorage.setItem(STORAGE_KEY, tradeId);
      }
    } catch {
      // Storage unavailable
    }
  }, []);

  const setDemoTrade = useCallback((tradeId: string) => {
    setDemoTradeState(tradeId);
  }, []);

  const triggerBookingFlow = useCallback(
    (opts?: {
      service?: string;
      services?: string[];
      trade?: string;
      whatsapp?: boolean;
      sampleRef?: string;
    }) => {
      const services = opts?.services ?? (opts?.service ? [opts.service] : undefined);
      setIsChatOpen(false);
      setBookingRequest({
        services,
        trade: opts?.trade,
        whatsapp: Boolean(opts?.whatsapp),
        sampleRef: opts?.sampleRef,
        nonce: Date.now(),
      });
    },
    []
  );

  return (
    <TradeContext.Provider
      value={{
        selectedTrade,
        setSelectedTrade,
        demoTrade,
        setDemoTrade,
        selectedNeed,
        setSelectedNeed,
        isChatOpen,
        setIsChatOpen,
        isFormFocused,
        setIsFormFocused,
        isBookingInView,
        setIsBookingInView,
        bookingRequest,
        triggerBookingFlow,
      }}
    >
      {children}
    </TradeContext.Provider>
  );
}

export function useTrade() {
  return useContext(TradeContext);
}
