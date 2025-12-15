// src/contexts/CurrencyContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useUser } from "./UserContext";
import { supabase } from "@/integrations/supabase/client";

type SupportedCurrency = "USD" | "EUR" | "MKD" | "GBP";

interface CurrencyContextType {
  currency: SupportedCurrency;
  loading: boolean;
  setCurrency: (c: SupportedCurrency) => Promise<void>;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [currency, setCurrencyState] = useState<SupportedCurrency>("USD");
  const [loading, setLoading] = useState(true);

  const loadCurrency = async () => {
    if (!profile) {
      setCurrencyState("USD");
      setLoading(false);
      return;
    }

    setLoading(true);

    const saved = profile?.metadata?.preferred_currency as SupportedCurrency | undefined;

    if (saved) {
      setCurrencyState(saved);
    }

    setLoading(false);
  };

  const setCurrency = async (c: SupportedCurrency) => {
    if (!profile) {
      setCurrencyState(c);
      return;
    }

    await supabase
      .from("profiles")
      .update({
        metadata: {
          ...(profile.metadata ?? {}),
          preferred_currency: c,
        },
      })
      .eq("id", profile.id);

    setCurrencyState(c);
  };

  useEffect(() => {
    loadCurrency();
  }, [profile]);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        loading,
        setCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextType {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used inside CurrencyProvider");
  }
  return ctx;
}
