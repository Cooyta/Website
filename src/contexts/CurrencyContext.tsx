// src/contexts/CurrencyContext.tsx

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";
import { useUser } from "./UserContext";
import { supabase } from "@/integrations/supabase/client";

type SupportedCurrency =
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
}

interface CurrencyContextType {
  currency: SupportedCurrency;
  loading: boolean;
  setCurrency: (c: SupportedCurrency) => Promise<void>;
  formatPrice: (price: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const currencies: Currency[] = [
  { code: "ALL", symbol: "Leke", name: "Albanian Lek" },
  { code: "DZD", symbol: "دج", name: "Algerian Dinar" },
  { code: "ARS", symbol: "$", name: "Argentine Peso" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
  { code: "AZN", symbol: "₼", name: "Azerbaijani Manat" },
  { code: "BHD", symbol: "BD", name: "Bahraini Dinar" },
  { code: "BDT", symbol: "৳", name: "Bangladeshi Taka" },
  { code: "BYN", symbol: "Br", name: "Belarusian Ruble" },
  { code: "BZD", symbol: "BZ$", name: "Belize Dollar" },
  { code: "BMD", symbol: "$", name: "Bermudian Dollar" },
  { code: "BOB", symbol: "Bs.", name: "Bolivian Boliviano" },
  { code: "BAM", symbol: "KM", name: "Bosnia-Herzegovina Convertible Mark" },
  { code: "BRL", symbol: "R$", name: "Brazilian Real" },
  { code: "BGN", symbol: "лв", name: "Bulgarian Lev" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "CLP", symbol: "$", name: "Chilean Peso" },
  { code: "CNY", symbol: "¥", name: "Chinese Yuan" },
  { code: "COP", symbol: "$", name: "Colombian Peso" },
  { code: "CRC", symbol: "₡", name: "Costa Rican Colón" },
  { code: "HRK", symbol: "kn", name: "Croatian Kuna" },
  { code: "CZK", symbol: "Kč", name: "Czech Koruna" },
  { code: "DKK", symbol: "kr", name: "Danish Krone" },
  { code: "DOP", symbol: "RD$", name: "Dominican Peso" },
  { code: "EGP", symbol: "£", name: "Egyptian Pound" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "FJD", symbol: "$", name: "Fijian Dollar" },
  { code: "GEL", symbol: "₾", name: "Georgian Lari" },
  { code: "GBP", symbol: "£", name: "British Pound Sterling" },
  { code: "GTQ", symbol: "Q", name: "Guatemalan Quetzal" },
  { code: "HKD", symbol: "HK$", name: "Hong Kong Dollar" },
  { code: "HUF", symbol: "Ft", name: "Hungarian Forint" },
  { code: "ISK", symbol: "kr", name: "Icelandic Króna" },
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "IDR", symbol: "Rp", name: "Indonesian Rupiah" },
  { code: "IRR", symbol: "﷼", name: "Iranian Rial" },
  { code: "IQD", symbol: "ع.د", name: "Iraqi Dinar" },
  { code: "ILS", symbol: "₪", name: "Israeli New Shekel" },
  { code: "JMD", symbol: "J$", name: "Jamaican Dollar" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "JOD", symbol: "JD", name: "Jordanian Dinar" },
  { code: "KZT", symbol: "₸", name: "Kazakhstani Tenge" },
  { code: "KES", symbol: "KSh", name: "Kenyan Shilling" },
  { code: "KWD", symbol: "KD", name: "Kuwaiti Dinar" },
  { code: "KGS", symbol: "с", name: "Kyrgyzstani Som" },
  { code: "LAK", symbol: "₭", name: "Laotian Kip" },
  { code: "LBP", symbol: "ل.ل", name: "Lebanese Pound" },
  { code: "MKD", symbol: "ден", name: "Macedonian Denar" },
  { code: "MYR", symbol: "RM", name: "Malaysian Ringgit" },
  { code: "MUR", symbol: "₨", name: "Mauritian Rupee" },
  { code: "MXN", symbol: "$", name: "Mexican Peso" },
  { code: "MDL", symbol: "L", name: "Moldovan Leu" },
  { code: "MAD", symbol: "DH", name: "Moroccan Dirham" },
  { code: "MZN", symbol: "MT", name: "Mozambican Metical" },
  { code: "NAD", symbol: "$", name: "Namibian Dollar" },
  { code: "NPR", symbol: "₨", name: "Nepalese Rupee" },
  { code: "TWD", symbol: "NT$", name: "New Taiwan Dollar" },
  { code: "NZD", symbol: "$", name: "New Zealand Dollar" },
  { code: "NIO", symbol: "C$", name: "Nicaraguan Córdoba" },
  { code: "NGN", symbol: "₦", name: "Nigerian Naira" },
  { code: "NOK", symbol: "kr", name: "Norwegian Krone" },
  { code: "OMR", symbol: "ر.ع.", name: "Omani Rial" },
  { code: "PKR", symbol: "₨", name: "Pakistani Rupee" },
  { code: "PAB", symbol: "B/.", name: "Panamanian Balboa" },
  { code: "PYG", symbol: "₲", name: "Paraguayan Guarani" },
  { code: "PEN", symbol: "S/.", name: "Peruvian Nuevo Sol" },
  { code: "PHP", symbol: "₱", name: "Philippine Peso" },
  { code: "PLN", symbol: "zł", name: "Polish Złoty" },
  { code: "QAR", symbol: "ر.ق", name: "Qatari Rial" },
  { code: "RON", symbol: "lei", name: "Romanian Leu" },
  { code: "RUB", symbol: "₽", name: "Russian Ruble" },
  { code: "SAR", symbol: "ر.س", name: "Saudi Riyal" },
  { code: "RSD", symbol: "дин", name: "Serbian Dinar" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "ZAR", symbol: "R", name: "South African Rand" },
  { code: "KRW", symbol: "₩", name: "South Korean Won" },
  { code: "SSP", symbol: "£", name: "South Sudanese Pound" },
  { code: "LKR", symbol: "₨", name: "Sri Lankan Rupee" },
  { code: "SEK", symbol: "kr", name: "Swedish Krona" },
  { code: "CHF", symbol: "Fr", name: "Swiss Franc" },
  { code: "TJS", symbol: "ЅМ", name: "Tajikistani Somoni" },
  { code: "TZS", symbol: "TSh", name: "Tanzanian Shilling" },
  { code: "THB", symbol: "฿", name: "Thai Baht" },
  { code: "TTD", symbol: "TT$", name: "Trinidad and Tobago Dollar" },
  { code: "TND", symbol: "د.ت", name: "Tunisian Dinar" },
  { code: "TRY", symbol: "₺", name: "Turkish Lira" },
  { code: "UGX", symbol: "USh", name: "Ugandan Shilling" },
  { code: "UAH", symbol: "₴", name: "Ukrainian Hryvnia" },
  { code: "AED", symbol: "د.إ", name: "United Arab Emirates Dirham" },
  { code: "USD", symbol: "$", name: "United States Dollar" },
  { code: "UYU", symbol: "$U", name: "Uruguayan Peso" },
  { code: "UZS", symbol: "лв", name: "Uzbekistan Som" },
  { code: "VES", symbol: "Bs.", name: "Venezuelan Bolívar" },
  { code: "VND", symbol: "₫", name: "Vietnamese Dong" },
  { code: "YER", symbol: "﷼", name: "Yemeni Rial" },
  { code: "ZMW", symbol: "ZK", name: "Zambian Kwacha" },
  { code: "ZWL", symbol: "$", name: "Zimbabwean Dollar" }
] as const;

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const { profile } = useUser();
  const [currency, setCurrencyState] = useState<SupportedCurrency>("USD");
  const [loading, setLoading] = useState(true);

  const loadCurrency = useCallback(async () => {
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
  }, [profile]);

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
  }, [loadCurrency]);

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
