import { RouteInfo, TRACKED_ROUTES } from '../shared/types.js';

export interface GeneratedFare {
  route: string;
  origin: string;
  destination: string;
  airline: string;
  travelClass: string;
  price: number;
  source: string;
  scrapedAt: Date;
}

type FlightClass = 'Economy' | 'Business';
type ApiProvider = 'amadeus' | 'generic';

interface ApiConfig {
  provider: ApiProvider;
  baseUrl: string;
  apiKey?: string;
  apiSecret?: string;
  tokenUrl?: string;
  timeoutMs: number;
}

const DEFAULT_TIMEOUT_MS = Number(process.env.AIRFARE_API_TIMEOUT_MS ?? 25000);
const DEFAULT_LOOKAHEAD_DAYS = Number(process.env.AIRFARE_LOOKAHEAD_DAYS ?? 7);

const AIRLINE_CODE_MAP: Record<string, string> = {
  '6E': 'IndiGo',
  AI: 'Air India',
  UK: 'Vistara',
  SG: 'SpiceJet',
  QP: 'Akasa Air',
  G8: 'GoAir',
  '9I': 'Alliance Air',
};

function getApiConfig(): ApiConfig | null {
  const provider = (process.env.AIRFARE_API_PROVIDER ?? 'generic').toLowerCase() as ApiProvider;
  const baseUrl = process.env.AIRFARE_API_BASE_URL;

  if (!baseUrl) {
    return null;
  }

  if (provider === 'amadeus') {
    const apiKey = process.env.AIRFARE_API_KEY;
    const apiSecret = process.env.AIRFARE_API_SECRET;

    if (!apiKey || !apiSecret) {
      throw new Error('AMADEUS provider requires AIRFARE_API_KEY and AIRFARE_API_SECRET in environment variables.');
    }
  }

  return {
    provider,
    baseUrl,
    apiKey: process.env.AIRFARE_API_KEY,
    apiSecret: process.env.AIRFARE_API_SECRET,
    tokenUrl: process.env.AIRFARE_API_TOKEN_URL,
    timeoutMs: DEFAULT_TIMEOUT_MS,
  };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildSearchDate(offsetDays: number = DEFAULT_LOOKAHEAD_DAYS): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;

  if (typeof value === 'string') {
    const cleaned = value.replace(/[^0-9.\-]/g, '');
    if (!cleaned || Number.isNaN(Number(cleaned))) return null;
    return Number(cleaned);
  }

  if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>;
    for (const key of ['value', 'amount', 'total', 'price', 'grandTotal', 'basePrice']) {
      const numeric = toNumber(obj[key]);
      if (numeric !== null) return numeric;
    }
  }

  return null;
}

function normalizeClass(value: unknown): FlightClass {
  const raw = String(value ?? '').toLowerCase();
  if (raw.includes('business') || raw.includes('premium') || raw.includes('first') || raw.includes('b')) {
    return 'Business';
  }
  return 'Economy';
}

function normalizeAirline(value: unknown, fallback = 'Unknown Airline'): string {
  if (Array.isArray(value)) {
    for (const item of value) {
      const airline = normalizeAirline(item, fallback);
      if (airline !== fallback) return airline;
    }
  }

  if (typeof value === 'string' && value.trim()) {
    const trimmed = value.trim();
    return AIRLINE_CODE_MAP[trimmed.toUpperCase()] ?? trimmed;
  }

  if (typeof value === 'object' && value !== null) {
    const record = value as Record<string, unknown>;
    const candidate = [
      record.airline,
      record.airlineName,
      record.carrier,
      record.carrierName,
      record.marketingCarrier,
      record.marketingCarrierName,
      record.airlineCode,
      record.carrierCode,
      record.validatingAirlineCodes,
      record.airlines,
    ].find((item) => {
      if (Array.isArray(item)) return item.length > 0;
      return typeof item === 'string' && item.trim().length > 0;
    });

    if (Array.isArray(candidate) && candidate.length > 0) {
      const first = candidate[0];
      if (typeof first === 'string' && first.trim()) return normalizeAirline(first, fallback);
    }

    if (typeof candidate === 'string' && candidate.trim()) return normalizeAirline(candidate, fallback);
  }

  return fallback;
}

function extractArrayFromPayload(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== 'object') return [];

  const record = payload as Record<string, unknown>;
  for (const key of ['data', 'results', 'offers', 'flights', 'flightOffers', 'itineraries', 'airOffers']) {
    const value = record[key];
    if (Array.isArray(value)) return value;
  }

  for (const value of Object.values(record)) {
    if (Array.isArray(value)) return value;
    if (value && typeof value === 'object') {
      const nested = extractArrayFromPayload(value);
      if (nested.length > 0) return nested;
    }
  }

  return [payload];
}

function findPrice(candidate: unknown): number | null {
  if (!candidate || typeof candidate !== 'object') return null;

  const record = candidate as Record<string, unknown>;

  const keysToCheck = [
    'totalPrice',
    'grandTotal',
    'amount',
    'price',
    'fare',
    'total',
    'basePrice',
    'amountTotal',
    'value',
    'priceTotal',
    'totalPriceValue',
    'totalFare',
  ];

  for (const key of keysToCheck) {
    const value = record[key];
    const numeric = toNumber(value);
    if (numeric !== null) return numeric;

    if (value && typeof value === 'object') {
      const nested = findPrice(value);
      if (nested !== null) return nested;
    }
  }

  for (const value of Object.values(record)) {
    if (value && typeof value === 'object') {
      const nested = findPrice(value);
      if (nested !== null) return nested;
    }
  }

  return null;
}

function findAirline(candidate: unknown): string {
  if (!candidate || typeof candidate !== 'object') return 'Unknown Airline';

  const record = candidate as Record<string, unknown>;

  const directAirline = normalizeAirline(
    record.airline ??
      record.airlineName ??
      record.marketingCarrier ??
      record.carrier ??
      record.carrierName ??
      record.validatingAirlineCodes ??
      record.carrierCode ??
      record.airlineCode,
    'Unknown Airline'
  );

  if (directAirline !== 'Unknown Airline') return directAirline;

  const nestedCandidates: unknown[] = [
    record.segments,
    record.itineraries,
    record.travelerPricings,
    record.fareDetailsBySegment,
    record.flightSegments,
  ];

  for (const value of nestedCandidates) {
    if (!value) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        const airline = findAirline(item);
        if (airline !== 'Unknown Airline') return airline;
      }
    } else {
      const airline = findAirline(value);
      if (airline !== 'Unknown Airline') return airline;
    }
  }

  return 'Unknown Airline';
}

function findTravelClass(candidate: unknown): FlightClass {
  if (!candidate || typeof candidate !== 'object') return 'Economy';

  const record = candidate as Record<string, unknown>;
  const classValue =
    record.travelClass ??
    record.cabinClass ??
    record.fareClass ??
    record.class ??
    record.cabin ??
    record.bookingClass ??
    record.travel_class ??
    record.fareDetailsBySegment;

  if (classValue !== undefined) {
    if (Array.isArray(classValue)) {
      for (const item of classValue) {
        const found = findTravelClass(item);
        if (found === 'Business') return 'Business';
      }
    } else {
      return normalizeClass(classValue);
    }
  }

  for (const value of Object.values(record)) {
    if (value && typeof value === 'object') {
      const found = findTravelClass(value);
      if (found === 'Business') return 'Business';
    }
  }

  return 'Economy';
}

async function fetchJson(url: string, init: RequestInit = {}, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<any> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(url, { ...init, signal: controller.signal });

      if (response.status === 429) {
        const retryAfterHeader = response.headers.get('retry-after');
        const backoffMs = retryAfterHeader ? Number(retryAfterHeader) * 1000 : 1500 * attempt;
        await wait(backoffMs);
        continue;
      }

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (contentType.includes('application/json')) {
        return await response.json();
      }

      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < 3) {
        await wait(1000 * attempt);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error(lastError instanceof Error ? lastError.message : 'Unknown API fetch failure');
}

async function getAmadeusToken(): Promise<string> {
  const config = getApiConfig();
  if (!config || config.provider !== 'amadeus') return '';

  const tokenUrl = config.tokenUrl ?? 'https://test.api.amadeus.com/v1/security/oauth2/token';
  const tokenPayload = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: config.apiKey ?? '',
    client_secret: config.apiSecret ?? '',
  });

  const response = await fetchJson(tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: tokenPayload.toString(),
  }, config.timeoutMs);

  const token = response?.access_token;
  if (!token || typeof token !== 'string') {
    throw new Error('Amadeus token request succeeded but no access_token was returned.');
  }

  return token;
}

async function fetchRouteOffers(route: RouteInfo): Promise<any[]> {
  const config = getApiConfig();
  if (!config) {
    throw new Error('AIRFARE_API_BASE_URL is required to fetch real flight offers.');
  }

  const departureDate = buildSearchDate();

  if (config.provider === 'amadeus') {
    const token = await getAmadeusToken();
    const requestUrl = new URL('/v1/shopping/flight-offers', config.baseUrl);
    requestUrl.searchParams.set('originLocationCode', route.origin);
    requestUrl.searchParams.set('destinationLocationCode', route.destination);
    requestUrl.searchParams.set('departureDate', departureDate);
    requestUrl.searchParams.set('adults', '1');
    requestUrl.searchParams.set('max', '5');
    requestUrl.searchParams.set('currencyCode', 'INR');

    const payload = await fetchJson(requestUrl.toString(), {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }, config.timeoutMs);

    return extractArrayFromPayload(payload).filter((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      const record = entry as Record<string, unknown>;
      return findPrice(record) !== null;
    });
  }

  const requestUrl = new URL(config.baseUrl);
  requestUrl.searchParams.set('origin', route.origin);
  requestUrl.searchParams.set('destination', route.destination);
  requestUrl.searchParams.set('date', departureDate);
  requestUrl.searchParams.set('currency', 'INR');
  requestUrl.searchParams.set('adults', '1');
  requestUrl.searchParams.set('max', '5');

  if (config.apiKey) {
    requestUrl.searchParams.set('api_key', config.apiKey);
    requestUrl.searchParams.set('apikey', config.apiKey);
  }

  if (config.apiSecret) {
    requestUrl.searchParams.set('api_secret', config.apiSecret);
  }

  const payload = await fetchJson(requestUrl.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  }, config.timeoutMs);

  return extractArrayFromPayload(payload).filter((entry) => {
    if (!entry || typeof entry !== 'object') return false;
    const record = entry as Record<string, unknown>;
    return findPrice(record) !== null;
  });
}

function normalizeOfferToFare(route: RouteInfo, offer: unknown, sourceName: string, scrapedAt: Date): GeneratedFare | null {
  if (!offer || typeof offer !== 'object') return null;

  const price = findPrice(offer);
  if (price === null || !Number.isFinite(price) || price <= 0) return null;

  const airline = findAirline(offer);
  const travelClass = findTravelClass(offer);

  return {
    route: route.code,
    origin: `${route.originCity} (${route.origin})`,
    destination: `${route.destCity} (${route.destination})`,
    airline,
    travelClass,
    price: Math.round(price * 100) / 100,
    source: sourceName,
    scrapedAt,
  };
}

export async function scrapeSource(sourceName: string = 'Real-Airfare-API'): Promise<GeneratedFare[]> {
  const config = getApiConfig();
  if (!config) {
    throw new Error('AIRFARE_API_BASE_URL is required. Set it to your real airfare API base URL before running the scraper.');
  }

  const normalizedResults: GeneratedFare[] = [];
  const seen = new Set<string>();
  const scrapedAt = new Date();

  for (const route of TRACKED_ROUTES) {
    let routeOffers: any[] = [];

    try {
      routeOffers = await fetchRouteOffers(route);
    } catch (error: any) {
      console.warn(`[RealScraper] Failed to fetch airfare for ${route.code}: ${error?.message ?? error}`);
      continue;
    }

    for (const offer of routeOffers) {
      const fare = normalizeOfferToFare(route, offer, `${sourceName}-${config.provider}`, scrapedAt);
      if (!fare) continue;

      const dedupeKey = `${fare.route}|${fare.airline}|${fare.travelClass}|${fare.price}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      normalizedResults.push(fare);
    }
  }

  if (normalizedResults.length === 0) {
    throw new Error(`No real airfare offers were returned for provider "${config.provider}". Check AIRFARE_API_* configuration and provider response format.`);
  }

  return normalizedResults;
}
