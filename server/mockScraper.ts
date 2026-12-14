import { RouteInfo, TRACKED_ROUTES } from '../shared/types.js';
export { TRACKED_ROUTES };

export const AIRLINES = [
  { name: 'IndiGo', multiplier: 0.98 },
  { name: 'Air India', multiplier: 1.15 },
  { name: 'Vistara', multiplier: 1.22 },
  { name: 'SpiceJet', multiplier: 0.92 },
  { name: 'Akasa Air', multiplier: 0.95 },
];

export const MOCK_SOURCES = ['MockOTA-MakeMyTrip', 'MockOTA-Cleartrip', 'MockDirectAirline'];

// In-memory price state tracking for smooth random walk
const priceStateMap: Record<string, number> = {};
let forcedSpikeRoute: string | null = null;
let forcedSpikeUntil: number = 0;

export function triggerDemoPriceSpike(routeCode?: string): string {
  const selectedRoute = routeCode || TRACKED_ROUTES[Math.floor(Math.random() * TRACKED_ROUTES.length)].code;
  forcedSpikeRoute = selectedRoute;
  forcedSpikeUntil = Date.now() + 5 * 60 * 1000; // Spike active for 5 mins
  return selectedRoute;
}

export function clearDemoPriceSpike() {
  forcedSpikeRoute = null;
  forcedSpikeUntil = 0;
}

export function isSpikeActive(): { active: boolean; route?: string } {
  if (forcedSpikeRoute && Date.now() < forcedSpikeUntil) {
    return { active: true, route: forcedSpikeRoute };
  }
  return { active: false };
}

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

/**
 * High-fidelity Simulated Data Generator (Mock Scraper)
 * Simulates real-time scraper invocation across 8 routes, 5 airlines, and 2 travel classes.
 */
export async function scrapeSource(sourceName: string = 'MockOTA-Aggregator'): Promise<GeneratedFare[]> {
  const results: GeneratedFare[] = [];
  const now = new Date();
  const spikeInfo = isSpikeActive();

  for (const routeObj of TRACKED_ROUTES) {
    for (const airlineObj of AIRLINES) {
      for (const travelClass of ['Economy', 'Business']) {
        const key = `${routeObj.code}-${airlineObj.name}-${travelClass}`;

        // Initialize state if not existing
        if (!priceStateMap[key]) {
          const classMultiplier = travelClass === 'Business' ? 2.5 : 1.0;
          priceStateMap[key] = routeObj.basePrice * airlineObj.multiplier * classMultiplier;
        }

        // Random walk fluctuation: ±1.5% to ±4% movement
        const drift = (Math.random() - 0.48) * 0.05; // slight upward bias
        let currentPrice = priceStateMap[key] * (1 + drift);

        // Apply spike factor if this route is currently in forced spike mode
        if (spikeInfo.active && spikeInfo.route === routeObj.code) {
          const spikeMultiplier = travelClass === 'Economy' ? 1.35 : 1.25;
          currentPrice *= spikeMultiplier;
        }

        // Boundary safety check (prevent negative or extreme unrealistic prices)
        const minBound = routeObj.basePrice * 0.6 * (travelClass === 'Business' ? 2.2 : 0.8);
        const maxBound = routeObj.basePrice * 2.8 * (travelClass === 'Business' ? 3.0 : 2.0);
        currentPrice = Math.max(minBound, Math.min(maxBound, currentPrice));

        // Update state
        priceStateMap[key] = currentPrice;

        results.push({
          route: routeObj.code,
          origin: `${routeObj.originCity} (${routeObj.origin})`,
          destination: `${routeObj.destCity} (${routeObj.destination})`,
          airline: airlineObj.name,
          travelClass,
          price: Math.round(currentPrice * 100) / 100,
          source: sourceName,
          scrapedAt: now,
        });
      }
    }
  }

  return results;
}
