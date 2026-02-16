import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

const SUPPORTED_CURRENCIES = ["USD", "EUR", "GBP", "AED", "CHF", "JPY", "SAR", "QAR"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export const CURRENCY_LABELS: Record<SupportedCurrency, string> = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  AED: "UAE Dirham",
  CHF: "Swiss Franc",
  JPY: "Japanese Yen",
  SAR: "Saudi Riyal",
  QAR: "Qatari Riyal",
};

export const CURRENCY_SYMBOLS: Record<SupportedCurrency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
  CHF: "CHF",
  JPY: "¥",
  SAR: "﷼",
  QAR: "﷼",
};

interface ExchangeRates {
  [key: string]: number;
}

interface CurrencyContextValue {
  selectedCurrency: SupportedCurrency | null; // null = show original
  setSelectedCurrency: (c: SupportedCurrency | null) => void;
  rates: ExchangeRates | null;
  isLoading: boolean;
  convertPrice: (price: number | null | undefined, fromCurrency: string | null | undefined) => number | null;
  formatConvertedPrice: (
    price: number | null | undefined,
    fromCurrency: string | null | undefined,
    metadata?: Record<string, any> | null,
    fallback?: string
  ) => string;
  supportedCurrencies: readonly SupportedCurrency[];
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const CACHE_KEY = "exchange_rates_cache";
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [selectedCurrency, setSelectedCurrency] = useState<SupportedCurrency | null>(() => {
    const saved = localStorage.getItem("preferred_currency");
    return saved && SUPPORTED_CURRENCIES.includes(saved as SupportedCurrency)
      ? (saved as SupportedCurrency)
      : null;
  });
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSetCurrency = useCallback((c: SupportedCurrency | null) => {
    setSelectedCurrency(c);
    if (c) {
      localStorage.setItem("preferred_currency", c);
    } else {
      localStorage.removeItem("preferred_currency");
    }
  }, []);

  useEffect(() => {
    const fetchRates = async () => {
      // Check cache first
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.timestamp < CACHE_DURATION) {
            setRates(parsed.rates);
            return;
          }
        } catch {}
      }

      setIsLoading(true);
      try {
        const res = await fetch("https://open.er-api.com/v6/latest/USD");
        const data = await res.json();
        if (data.rates) {
          setRates(data.rates);
          localStorage.setItem(CACHE_KEY, JSON.stringify({ rates: data.rates, timestamp: Date.now() }));
        }
      } catch (err) {
        console.error("Failed to fetch exchange rates:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRates();
  }, []);

  const convertPrice = useCallback(
    (price: number | null | undefined, fromCurrency: string | null | undefined): number | null => {
      if (!price || !selectedCurrency || !rates) return null;
      const from = (fromCurrency || "USD").toUpperCase();
      if (from === selectedCurrency) return price;
      const fromRate = rates[from];
      const toRate = rates[selectedCurrency];
      if (!fromRate || !toRate) return null;
      return (price / fromRate) * toRate;
    },
    [selectedCurrency, rates]
  );

  const formatConvertedPrice = useCallback(
    (
      price: number | null | undefined,
      fromCurrency: string | null | undefined,
      metadata?: Record<string, any> | null,
      fallback = "Price on request"
    ): string => {
      if (!price) return fallback;

      const from = (fromCurrency || "USD").toUpperCase();
      const target = selectedCurrency;

      // If no conversion selected or same currency, return original
      if (!target || from === target) {
        return formatSinglePrice(price, from, metadata, fallback);
      }

      const converted = convertPrice(price, fromCurrency);
      if (converted === null) {
        return formatSinglePrice(price, from, metadata, fallback);
      }

      const originalStr = formatSinglePrice(price, from, metadata, fallback);
      const convertedStr = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: target,
        maximumFractionDigits: 0,
      }).format(converted);

      const suffix = metadata?.listing_type === "For rent" ? "/month" : "";
      return `${convertedStr}${suffix} (${originalStr})`;
    },
    [selectedCurrency, convertPrice]
  );

  return (
    <CurrencyContext.Provider
      value={{
        selectedCurrency,
        setSelectedCurrency: handleSetCurrency,
        rates,
        isLoading,
        convertPrice,
        formatConvertedPrice,
        supportedCurrencies: SUPPORTED_CURRENCIES,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

function formatSinglePrice(
  price: number,
  currency: string,
  metadata?: Record<string, any> | null,
  fallback = "Price on request"
): string {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(price);

  if (metadata?.listing_type === "For rent") {
    return `${formatted}/month`;
  }
  return formatted;
}

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used within CurrencyProvider");
  return ctx;
};
