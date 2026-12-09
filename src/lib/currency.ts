const FALLBACK_USD_RATES: Record<string, number> = {
  USD: 1,
  INR: 92.6,
  EUR: 0.95,
  GBP: 0.79,
  CAD: 1.41,
  AUD: 1.56,
  SGD: 1.34,
  AED: 3.67,
  JPY: 151,
  CHF: 0.88,
  NZD: 1.71,
  HKD: 7.78,
  MYR: 4.42,
};

const COUNTRY_TO_CURRENCY: Record<string, string> = {
  IN: "INR",
  US: "USD",
  GB: "GBP",
  UK: "GBP",
  CA: "CAD",
  AU: "AUD",
  SG: "SGD",
  AE: "AED",
  JP: "JPY",
  CH: "CHF",
  NZ: "NZD",
  HK: "HKD",
  MY: "MYR",
  DE: "EUR",
  FR: "EUR",
  IT: "EUR",
  ES: "EUR",
  NL: "EUR",
  BE: "EUR",
  AT: "EUR",
  IE: "EUR",
  PT: "EUR",
  FI: "EUR",
  GR: "EUR",
  LU: "EUR",
  EE: "EUR",
  LV: "EUR",
  LT: "EUR",
  SK: "EUR",
  SI: "EUR",
  MT: "EUR",
  CY: "EUR",
  HR: "EUR",
};

const ZERO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW"]);

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Europe/London": "GB",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Asia/Singapore": "SG",
  "Asia/Dubai": "AE",
  "Asia/Tokyo": "JP",
  "Europe/Zurich": "CH",
  "Pacific/Auckland": "NZ",
  "Asia/Hong_Kong": "HK",
  "Asia/Kuala_Lumpur": "MY",
  "Europe/Berlin": "DE",
  "Europe/Paris": "FR",
  "Europe/Rome": "IT",
  "Europe/Madrid": "ES",
  "Europe/Amsterdam": "NL",
};

let cachedRates: { rates: Record<string, number>; fetchedAt: number } | null = null;
const RATE_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/** Detects the user's 2-letter country code from CDN headers, timezone, or Accept-Language. */
export function detectCountryCode(req: Request, timeZone?: string): string {
  const headerCountry =
    req.headers.get("x-vercel-ip-country") ||
    req.headers.get("cf-ipcountry") ||
    req.headers.get("x-country-code");

  if (headerCountry && /^[A-Za-z]{2}$/.test(headerCountry.trim())) {
    return headerCountry.trim().toUpperCase();
  }

  if (timeZone) {
    if (TIMEZONE_TO_COUNTRY[timeZone]) {
      return TIMEZONE_TO_COUNTRY[timeZone];
    }
    if (timeZone.startsWith("America/")) {
      return "US";
    }
  }

  const acceptLang = req.headers.get("accept-language");
  if (acceptLang) {
    const match = acceptLang.match(/[a-z]{2}-([A-Z]{2})/);
    if (match?.[1]) {
      return match[1];
    }
  }

  return "US";
}

/** Maps a 2-letter country code to a supported Razorpay settlement currency. */
export function getCurrencyForCountry(countryCode: string): string {
  return COUNTRY_TO_CURRENCY[countryCode.toUpperCase()] || "USD";
}

/** Fetches live USD-based FX rates with 1-hour caching and safe fallback rates. */
export async function getLiveUsdRates(): Promise<Record<string, number>> {
  const now = Date.now();
  if (cachedRates && now - cachedRates.fetchedAt < RATE_CACHE_TTL_MS) {
    return cachedRates.rates;
  }

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(3500),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.result === "success" && data?.rates && typeof data.rates === "object") {
        cachedRates = { rates: data.rates, fetchedAt: now };
        return data.rates;
      }
    }
  } catch (err) {
    console.warn("Live FX rate fetch failed, using fallback rates:", err);
  }

  return cachedRates?.rates || FALLBACK_USD_RATES;
}

/** Converts USD cents into Razorpay smallest currency subunits + formatted display string. */
export function convertUsdCentsToTargetCurrency(
  amountCents: number,
  targetCurrency: string,
  rates: Record<string, number>
): { amountSubunits: number; currency: string; rate: number; displayAmount: string } {
  const currency = targetCurrency.toUpperCase();
  const rate = currency === "USD" ? 1 : rates[currency] || FALLBACK_USD_RATES[currency] || 1;
  const usdDollars = amountCents / 100;
  const targetMajor = usdDollars * rate;

  const isZeroDecimal = ZERO_DECIMAL_CURRENCIES.has(currency);
  const amountSubunits = isZeroDecimal
    ? Math.max(1, Math.round(targetMajor))
    : Math.max(100, Math.round(targetMajor * 100));

  const majorValue = isZeroDecimal ? amountSubunits : amountSubunits / 100;
  let displayAmount: string;
  try {
    displayAmount = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: isZeroDecimal ? 0 : 2,
    }).format(majorValue);
  } catch {
    displayAmount = `${majorValue.toFixed(isZeroDecimal ? 0 : 2)} ${currency}`;
  }

  return { amountSubunits, currency, rate, displayAmount };
}

