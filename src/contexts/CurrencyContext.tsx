// src/contexts/CurrencyContext.tsx
// Currency context with flag support, localStorage persistence, and BC coin integration

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useUser } from "./UserContext";
import { supabase, isSupabaseConfigured } from "@/integrations/supabase/client";

type SupportedCurrency =
  | "BC" // Bor Coins - internal platform currency
  | "ALL" | "DZD" | "ARS" | "AUD" | "AZN" | "BHD" | "BDT" | "BYN" | "BZD" | "BMD"
  | "BOB" | "BAM" | "BRL" | "BGN" | "CAD" | "CLP" | "CNY" | "COP" | "CRC" | "HRK"
  | "CZK" | "DKK" | "DOP" | "EGP" | "EUR" | "FJD" | "GEL" | "GBP" | "GTQ" | "HKD"
  | "HUF" | "ISK" | "INR" | "IDR" | "IRR" | "IQD" | "ILS" | "JMD" | "JPY" | "JOD"
  | "KZT" | "KES" | "KWD" | "KGS" | "LAK" | "LBP" | "MKD" | "MYR" | "MUR" | "MXN"
  | "MDL" | "MAD" | "MZN" | "NAD" | "NPR" | "TWD" | "NZD" | "NIO" | "NGN" | "NOK"
  | "OMR" | "PKR" | "PAB" | "PYG" | "PEN" | "PHP" | "PLN" | "QAR" | "RON" | "RUB"
  | "SAR" | "RSD" | "SGD" | "ZAR" | "KRW" | "SSP" | "LKR" | "SEK" | "CHF" | "TJS"
  | "TZS" | "THB" | "TTD" | "TND" | "TRY" | "UGX" | "UAH" | "AED" | "USD" | "UYU"
  | "UZS" | "VES" | "VND" | "YER" | "ZMW" | "ZWL";

interface Currency {
  code: SupportedCurrency;
  symbol: string;
  name: string;
  flag: string;
  decimals?: number;
}

interface CurrencyContextType {
  currency: SupportedCurrency;
  loading: boolean;
  setCurrency: (c: SupportedCurrency) => Promise<void>;
  formatPrice: (price: number, currencyCode?: SupportedCurrency) => string;
  getCurrencyInfo: (code: SupportedCurrency) => Currency | undefined;
  currencies: Currency[];
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const CURRENCY_STORAGE_KEY = "bor_preferred_currency";

// Currencies with country flags
const currencies: Currency[] = [
  // Bor Coins - Platform internal currency (1 BC = $0.01 USD, stored as integers)
  { code: "BC", symbol: "🪙", name: "Bor Coins", flag: "🪙", decimals: 0 },
  // Major currencies first
  { code: "USD", symbol: "$", name: "United States Dollar", flag: "🇺🇸" },
  { code: "EUR", symbol: "€", name: "Euro", flag: "🇪🇺" },
  { code: "GBP", symbol: "£", name: "British Pound Sterling", flag: "🇬🇧" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen", flag: "🇯🇵", decimals: 0 },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan", flag: "🇨🇳" },
  { code: "INR", symbol: "₹", name: "Indian Rupee", flag: "🇮🇳" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", flag: "🇨🇦" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar", flag: "🇦🇺" },
  { code: "CHF", symbol: "Fr", name: "Swiss Franc", flag: "🇨🇭" },
  // Alphabetical by code
  { code: "AED", symbol: "د.إ", name: "United Arab Emirates Dirham", flag: "🇦🇪" },
  { code: "ALL", symbol: "L", name: "Albanian Lek", flag: "🇦🇱" },
  { code: "ARS", symbol: "$", name: "Argentine Peso", flag: "🇦🇷" },
  { code: "AZN", symbol: "₼", name: "Azerbaijani Manat", flag: "🇦🇿" },
  { code: "BAM", symbol: "KM", name: "Bosnia-Herzegovina Convertible Mark", flag: "🇧🇦" },
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka", flag: "🇧🇩" },
  { code: "BGN", symbol: "лв", name: "Bulgarian Lev", flag: "🇧🇬" },
  { code: "BHD", symbol: "BD", name: "Bahraini Dinar", flag: "🇧🇭" },
  { code: "BMD", symbol: "$", name: "Bermudian Dollar", flag: "🇧🇲" },
  { code: "BOB", symbol: "Bs.", name: "Bolivian Boliviano", flag: "🇧🇴" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real", flag: "🇧🇷" },
  { code: "BYN", symbol: "Br", name: "Belarusian Ruble", flag: "🇧🇾" },
  { code: "BZD", symbol: "BZ$", name: "Belize Dollar", flag: "🇧🇿" },
  { code: "CLP", symbol: "$", name: "Chilean Peso", flag: "🇨🇱", decimals: 0 },
  { code: "COP", symbol: "$", name: "Colombian Peso", flag: "🇨🇴" },
  { code: "CRC", symbol: "₡", name: "Costa Rican Colón", flag: "🇨🇷" },
  { code: "CZK", symbol: "Kč", name: "Czech Koruna", flag: "🇨🇿" },
  { code: "DKK", symbol: "kr", name: "Danish Krone", flag: "🇩🇰" },
  { code: "DOP", symbol: "RD$", name: "Dominican Peso", flag: "🇩🇴" },
  { code: "DZD", symbol: "دج", name: "Algerian Dinar", flag: "🇩🇿" },
  { code: "EGP", symbol: "£", name: "Egyptian Pound", flag: "🇪🇬" },
  { code: "FJD", symbol: "$", name: "Fijian Dollar", flag: "🇫🇯" },
  { code: "GEL", symbol: "₾", name: "Georgian Lari", flag: "🇬🇪" },
  { code: "GTQ", symbol: "Q", name: "Guatemalan Quetzal", flag: "🇬🇹" },
  { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar", flag: "🇭🇰" },
  { code: "HRK", symbol: "kn", name: "Croatian Kuna", flag: "🇭🇷" },
  { code: "HUF", symbol: "Ft", name: "Hungarian Forint", flag: "🇭🇺", decimals: 0 },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah", flag: "🇮🇩", decimals: 0 },
  { code: "ILS", symbol: "₪", name: "Israeli New Shekel", flag: "🇮🇱" },
  { code: "IQD", symbol: "ع.د", name: "Iraqi Dinar", flag: "🇮🇶" },
  { code: "IRR", symbol: "﷼", name: "Iranian Rial", flag: "🇮🇷", decimals: 0 },
  { code: "ISK", symbol: "kr", name: "Icelandic Króna", flag: "🇮🇸", decimals: 0 },
  { code: "JMD", symbol: "J$", name: "Jamaican Dollar", flag: "🇯🇲" },
  { code: "JOD", symbol: "JD", name: "Jordanian Dinar", flag: "🇯🇴" },
  { code: "KES", symbol: "KSh", name: "Kenyan Shilling", flag: "🇰🇪" },
  { code: "KGS", symbol: "с", name: "Kyrgyzstani Som", flag: "🇰🇬" },
  { code: "KRW", symbol: "₩", name: "South Korean Won", flag: "🇰🇷", decimals: 0 },
  { code: "KWD", symbol: "KD", name: "Kuwaiti Dinar", flag: "🇰🇼" },
  { code: "KZT", symbol: "₸", name: "Kazakhstani Tenge", flag: "🇰🇿" },
  { code: "LAK", symbol: "₭", name: "Laotian Kip", flag: "🇱🇦", decimals: 0 },
  { code: "LBP", symbol: "ل.ل", name: "Lebanese Pound", flag: "🇱🇧" },
  { code: "LKR", symbol: "₨", name: "Sri Lankan Rupee", flag: "🇱🇰" },
  { code: "MAD", symbol: "DH", name: "Moroccan Dirham", flag: "🇲🇦" },
  { code: "MDL", symbol: "L", name: "Moldovan Leu", flag: "🇲🇩" },
  { code: "MKD", symbol: "ден", name: "Macedonian Denar", flag: "🇲🇰" },
  { code: "MUR", symbol: "₨", name: "Mauritian Rupee", flag: "🇲🇺" },
  { code: "MXN", symbol: "$", name: "Mexican Peso", flag: "🇲🇽" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit", flag: "🇲🇾" },
  { code: "MZN", symbol: "MT", name: "Mozambican Metical", flag: "🇲🇿" },
  { code: "NAD", symbol: "$", name: "Namibian Dollar", flag: "🇳🇦" },
  { code: "NGN", symbol: "₦", name: "Nigerian Naira", flag: "🇳🇬" },
  { code: "NIO", symbol: "C$", name: "Nicaraguan Córdoba", flag: "🇳🇮" },
  { code: "NOK", symbol: "kr", name: "Norwegian Krone", flag: "🇳🇴" },
  { code: "NPR", symbol: "₨", name: "Nepalese Rupee", flag: "🇳🇵" },
  { code: "NZD", symbol: "$", name: "New Zealand Dollar", flag: "🇳🇿" },
  { code: "OMR", symbol: "ر.ع.", name: "Omani Rial", flag: "🇴🇲" },
  { code: "PAB", symbol: "B/.", name: "Panamanian Balboa", flag: "🇵🇦" },
  { code: "PEN", symbol: "S/.", name: "Peruvian Sol", flag: "🇵🇪" },
  { code: "PHP", symbol: "₱", name: "Philippine Peso", flag: "🇵🇭" },
  { code: "PKR", symbol: "₨", name: "Pakistani Rupee", flag: "🇵🇰" },
  { code: "PLN", symbol: "zł", name: "Polish Złoty", flag: "🇵🇱" },
  { code: "PYG", symbol: "₲", name: "Paraguayan Guarani", flag: "🇵🇾", decimals: 0 },
  { code: "QAR", symbol: "ر.ق", name: "Qatari Rial", flag: "🇶🇦" },
  { code: "RON", symbol: "lei", name: "Romanian Leu", flag: "🇷🇴" },
  { code: "RSD", symbol: "дин", name: "Serbian Dinar", flag: "🇷🇸" },
  { code: "RUB", symbol: "₽", name: "Russian Ruble", flag: "🇷🇺" },
  { code: "SAR", symbol: "ر.س", name: "Saudi Riyal", flag: "🇸🇦" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona", flag: "🇸🇪" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar", flag: "🇸🇬" },
  { code: "SSP", symbol: "£", name: "South Sudanese Pound", flag: "🇸🇸" },
  { code: "THB", symbol: "฿", name: "Thai Baht", flag: "🇹🇭" },
  { code: "TJS", symbol: "ЅМ", name: "Tajikistani Somoni", flag: "🇹🇯" },
  { code: "TND", symbol: "د.ت", name: "Tunisian Dinar", flag: "🇹🇳" },
  { code: "TRY", symbol: "₺", name: "Turkish Lira", flag: "🇹🇷" },
  { code: "TTD", symbol: "TT$", name: "Trinidad and Tobago Dollar", flag: "🇹🇹" },
  { code: "TWD", symbol: "NT$", name: "New Taiwan Dollar", flag: "🇹🇼" },
  { code: "TZS", symbol: "TSh", name: "Tanzanian Shilling", flag: "🇹🇿" },
  { code: "UAH", symbol: "₴", name: "Ukrainian Hryvnia", flag: "🇺🇦" },
  { code: "UGX", symbol: "USh", name: "Ugandan Shilling", flag: "🇺🇬", decimals: 0 },
  { code: "UYU", symbol: "$U", name: "Uruguayan Peso", flag: "🇺🇾" },
  { code: "UZS", symbol: "лв", name: "Uzbekistan Som", flag: "🇺🇿" },
  { code: "VES", symbol: "Bs.", name: "Venezuelan Bolívar", flag: "🇻🇪" },
  { code: "VND", symbol: "₫", name: "Vietnamese Dong", flag: "🇻🇳", decimals: 0 },
  { code: "YER", symbol: "﷼", name: "Yemeni Rial", flag: "🇾🇪" },
  { code: "ZAR", symbol: "R", name: "South African Rand", flag: "🇿🇦" },
  { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha", flag: "🇿🇲" },
  { code: "ZWL", symbol: "$", name: "Zimbabwean Dollar", flag: "🇿🇼" }
];

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [currency, setCurrencyState] = useState<SupportedCurrency>("USD");
  const [loading, setLoading] = useState(true);

  // Load currency from localStorage on mount, then from user preferences
  const loadCurrency = useCallback(async () => {
    setLoading(true);
    
    try {
      // First check localStorage for guest users
      const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (stored && currencies.some(c => c.code === stored)) {
        setCurrencyState(stored as SupportedCurrency);
      }

      // If logged in, try to load from user preferences in DB
      if (profile && isSupabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from('user_preferences')
            .select('preferred_currency')
            .eq('user_id', profile.id)
            .single();

          if (!error && data?.preferred_currency) {
            const dbCurrency = data.preferred_currency as SupportedCurrency;
            if (currencies.some(c => c.code === dbCurrency)) {
              setCurrencyState(dbCurrency);
              localStorage.setItem(CURRENCY_STORAGE_KEY, dbCurrency);
            }
          }
        } catch {
          // user_preferences table might not exist yet, use localStorage
        }
      }
    } catch (err) {
      console.warn('[CurrencyContext] Failed to load currency preference:', err);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  const setCurrency = async (c: SupportedCurrency) => {
    // Validate currency
    if (!currencies.some(curr => curr.code === c)) {
      console.warn('[CurrencyContext] Invalid currency code:', c);
      return;
    }

    setCurrencyState(c);
    
    // Always store in localStorage
    localStorage.setItem(CURRENCY_STORAGE_KEY, c);

    // If logged in, also save to database
    if (profile && isSupabaseConfigured) {
      try {
        await supabase
          .from('user_preferences')
          .upsert({
            user_id: profile.id,
            preferred_currency: c,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'user_id'
          });
      } catch (err) {
        // Silently fail DB save - localStorage is the fallback
        console.warn('[CurrencyContext] Failed to save currency to DB:', err);
      }
    }
  };

  const getCurrencyInfo = useCallback((code: SupportedCurrency): Currency | undefined => {
    return currencies.find(c => c.code === code);
  }, []);

  const formatPrice = useCallback((price: number, currencyCode?: SupportedCurrency) => {
    const code = currencyCode || currency;
    const currencyInfo = currencies.find(c => c.code === code);
    
    if (!currencyInfo) {
      return `$${price.toFixed(2)}`;
    }

    // Handle different decimal places (JPY, KRW, etc. have 0 decimals)
    const decimals = currencyInfo.decimals ?? 2;
    const formattedValue = price.toFixed(decimals);

    // Special handling for BC (Bor Coins)
    if (code === 'BC') {
      return `${formattedValue} BC`;
    }

    return `${currencyInfo.symbol}${formattedValue}`;
  }, [currency]);

  useEffect(() => {
    loadCurrency();
  }, [loadCurrency]);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        loading,
        setCurrency,
        formatPrice,
        getCurrencyInfo,
        currencies,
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

export { currencies, type Currency, type SupportedCurrency };
