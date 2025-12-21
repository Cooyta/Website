// src/contexts/CurrencyContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useUser } from "./UserContext";
import { supabase } from "@/integrations/supabase/client";

type SupportedCurrency = "USD" | "EUR" | "MKD" | "GBP";

interface Currency {
  code: SupportedCurrency;
  symbol: string;
}

interface CurrencyContextType {
  currency: SupportedCurrency;
  loading: boolean;
  setCurrency: (c: SupportedCurrency) => Promise<void>;
  formatPrice: (price: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const currencies: Currency[] = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "MKD", symbol: "ден" },
  { code: "GBP", symbol: "£" },
];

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

    // TODO: Load from proper user preferences storage
    // For now, default to USD
    setCurrencyState("USD");

    setLoading(false);
  };

  const setCurrency = async (c: SupportedCurrency) => {
    if (!profile) {
      setCurrencyState(c);
      return;
    }

    // TODO: Implement proper user preferences storage
    // For now, just update local state
    setCurrencyState(c);
  };

  const formatPrice = (price: number) => {
    const currencyInfo = currencies.find(c => c.code === currency) || currencies[0];
    return `${currencyInfo.symbol}${price.toFixed(2)}`;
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
        formatPrice,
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

export { currencies, type Currency };
