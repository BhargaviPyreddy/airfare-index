export interface FareRecord {
  id: number;
  route: string;
  origin: string;
  destination: string;
  airline: string;
  travelClass: string;
  price: number;
  source: string;
  scrapedAt: string | Date;
}

export interface IndexSnapshot {
  id: number;
  route: string | null;
  indexValue: number;
  baseValue: number;
  pctChange: number;
  calculatedAt: string | Date;
}

export interface CpiReference {
  id: number;
  month: string;
  cpiValue: number;
}

export interface ScrapeJobLog {
  id: number;
  source: string;
  status: 'success' | 'failed';
  recordsFetched: number;
  runAt: string | Date;
}

export interface RouteInfo {
  code: string;
  origin: string;
  originCity: string;
  originCoords: [number, number];
  destination: string;
  destCity: string;
  destCoords: [number, number];
  weight: number; // DGCA volume weight for Laspeyres calculation
  basePrice: number;
}

export interface RouteSummary {
  route: string;
  origin: string;
  destination: string;
  indexValue: number;
  pctChange: number;
  currentAvgPrice: number;
  basePrice: number;
  isSpike: boolean;
  airlineBreakdown: {
    airline: string;
    avgPrice: number;
    minPrice: number;
  }[];
  sparkline: { timestamp: string; indexValue: number; avgPrice: number }[];
}

export const TRACKED_ROUTES: RouteInfo[] = [
  {
    code: 'DEL-BOM',
    origin: 'DEL',
    originCity: 'New Delhi',
    originCoords: [28.5562, 77.1000],
    destination: 'BOM',
    destCity: 'Mumbai',
    destCoords: [19.0896, 72.8656],
    weight: 0.25,
    basePrice: 5400,
  },
  {
    code: 'BLR-DEL',
    origin: 'BLR',
    originCity: 'Bengaluru',
    originCoords: [13.1986, 77.7066],
    destination: 'DEL',
    destCity: 'New Delhi',
    destCoords: [28.5562, 77.1000],
    weight: 0.20,
    basePrice: 5800,
  },
  {
    code: 'BOM-BLR',
    origin: 'BOM',
    originCity: 'Mumbai',
    originCoords: [19.0896, 72.8656],
    destination: 'BLR',
    destCity: 'Bengaluru',
    destCoords: [13.1986, 77.7066],
    weight: 0.15,
    basePrice: 3600,
  },
  {
    code: 'MAA-CCU',
    origin: 'MAA',
    originCity: 'Chennai',
    originCoords: [12.9941, 80.1709],
    destination: 'CCU',
    destCity: 'Kolkata',
    destCoords: [22.6547, 88.4467],
    weight: 0.10,
    basePrice: 4200,
  },
  {
    code: 'DEL-GOI',
    origin: 'DEL',
    originCity: 'New Delhi',
    originCoords: [28.5562, 77.1000],
    destination: 'GOI',
    destCity: 'Goa',
    destCoords: [15.3808, 73.8314],
    weight: 0.10,
    basePrice: 4900,
  },
  {
    code: 'CCU-DEL',
    origin: 'CCU',
    originCity: 'Kolkata',
    originCoords: [22.6547, 88.4467],
    destination: 'DEL',
    destCity: 'New Delhi',
    destCoords: [28.5562, 77.1000],
    weight: 0.08,
    basePrice: 5200,
  },
  {
    code: 'HYD-BOM',
    origin: 'HYD',
    originCity: 'Hyderabad',
    originCoords: [17.2403, 78.4294],
    destination: 'BOM',
    destCity: 'Mumbai',
    destCoords: [19.0896, 72.8656],
    weight: 0.07,
    basePrice: 3900,
  },
  {
    code: 'BLR-MAA',
    origin: 'BLR',
    originCity: 'Bengaluru',
    originCoords: [13.1986, 77.7066],
    destination: 'MAA',
    destCity: 'Chennai',
    destCoords: [12.9941, 80.1709],
    weight: 0.05,
    basePrice: 2800,
  },
];

export interface NationalSummary {
  currentIndex: number;
  pctChangeVsBase: number;
  pctChangeVsPrev: number;
  baseValue: number;
  calculatedAt: string;
  highestInflationRoute: { route: string; pctChange: number } | null;
  lowestInflationRoute: { route: string; pctChange: number } | null;
  totalRecordsFetched: number;
  volatilityScore: number;
  hasSpike: boolean;
  spikeRoute?: string;
}

export interface AirlinePriceComparison {
  airline: string;
  avgEconomy: number;
  avgBusiness: number;
  routeCount: number;
}

export interface SocketIndexUpdateEvent {
  national: NationalSummary;
  routes: RouteSummary[];
  timestamp: string;
  isSpikeTriggered?: boolean;
}
