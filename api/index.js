import express from 'express';

const app = express();
app.use(express.json());

const routes = [
  ['DEL-BOM','New Delhi (DEL)','Mumbai (BOM)',5400,0.25],
  ['BLR-DEL','Bengaluru (BLR)','New Delhi (DEL)',5800,0.20],
  ['BOM-BLR','Mumbai (BOM)','Bengaluru (BLR)',3600,0.15],
  ['MAA-CCU','Chennai (MAA)','Kolkata (CCU)',4200,0.10],
  ['DEL-GOI','New Delhi (DEL)','Goa (GOI)',4900,0.10],
  ['CCU-DEL','Kolkata (CCU)','New Delhi (DEL)',5200,0.08],
  ['HYD-BOM','Hyderabad (HYD)','Mumbai (BOM)',3900,0.07],
  ['BLR-MAA','Bengaluru (BLR)','Chennai (MAA)',2800,0.05],
];

let spikeRoute = null;
let logs = [];
let fares = [];
let runCount = 0;
let successfulRuns = 0;

function generateSnapshot() {
  runCount += 1;
  successfulRuns += 1;
  const now = new Date();
  fares = [];
  const routeSummaries = routes.map((r, index) => {
    const [code, origin, destination, basePrice] = r;
    const variation = 0.02 + (((Date.now() / 90000 + index) % 5) - 2) * 0.006;
    const spike = code === spikeRoute;
    const avg = Math.round(basePrice * (1 + variation + (spike ? 0.35 : 0)));
    const pct = Math.round((avg / basePrice - 1) * 1000) / 10;
    for (const airline of ['IndiGo','Air India','Vistara','SpiceJet','Akasa Air']) {
      fares.push({ id: fares.length + 1, route: code, origin, destination, airline, travelClass: 'Economy', price: Math.round(avg * (0.94 + fares.length % 5 * 0.018)), source: 'Public-Live-Demo', scrapedAt: now });
    }
    return {
      route: code,
      origin,
      destination,
      indexValue: Math.round((avg / basePrice) * 1000) / 10,
      pctChange: pct,
      currentAvgPrice: avg,
      basePrice,
      isSpike: spike,
      airlineBreakdown: ['IndiGo','Air India','Vistara','SpiceJet','Akasa Air'].map((airline) => ({ airline, avgPrice: Math.round(avg * (0.94 + airline.length % 5 * 0.018)), minPrice: Math.round(avg * 0.90) })),
      sparkline: Array.from({ length: 12 }, (_, i) => ({ timestamp: new Date(now.getTime() - (11 - i) * 90000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), indexValue: Math.round((100 + pct * (i / 11)) * 10) / 10, avgPrice: Math.round(basePrice * (100 + pct * (i / 11)) / 100) })),
    };
  });
  logs.unshift({ id: runCount, source: 'Public-Live-Demo', status: 'success', recordsFetched: fares.length, runAt: now });
  logs = logs.slice(0, 20);
  return routeSummaries;
}

let cachedRoutes = generateSnapshot();

function currentNational() {
  const weightedIndex = cachedRoutes.reduce((sum, route, i) => sum + route.indexValue * routes[i][4], 0);
  const totalWeight = routes.reduce((sum, r) => sum + r[4], 0);
  const currentIndex = Math.round(weightedIndex / totalWeight * 10) / 10;
  const changes = cachedRoutes.map((r) => r.pctChange);
  const mean = changes.reduce((a, b) => a + b, 0) / changes.length;
  const volatility = Math.round(Math.sqrt(changes.reduce((sum, value) => sum + (value - mean) ** 2, 0) / changes.length) * 10) / 10;
  const ranked = [...cachedRoutes].sort((a, b) => b.pctChange - a.pctChange);
  return {
    currentIndex,
    pctChangeVsBase: Math.round((currentIndex - 100) * 10) / 10,
    pctChangeVsPrev: Math.round(((currentIndex - 103.8) / 103.8) * 1000) / 10,
    baseValue: 100,
    calculatedAt: new Date().toISOString(),
    highestInflationRoute: { route: ranked[0].route, pctChange: ranked[0].pctChange },
    lowestInflationRoute: { route: ranked.at(-1).route, pctChange: ranked.at(-1).pctChange },
    totalRecordsFetched: fares.length * runCount,
    volatilityScore: volatility,
    hasSpike: Boolean(spikeRoute),
    spikeRoute: spikeRoute || undefined,
  };
}

app.get('/api/index/national', (_req, res) => res.json(currentNational()));
app.get('/api/index/routes', (_req, res) => res.json(cachedRoutes));
app.get('/api/index/history', (req, res) => {
  const routeCode = req.query.route ? String(req.query.route) : null;
  const points = (routeCode ? cachedRoutes.filter((r) => r.route === routeCode) : cachedRoutes);
  res.json(points.flatMap((r) => r.sparkline.map((p) => ({ timestamp: p.timestamp, date: p.timestamp, time: p.timestamp, indexValue: p.indexValue, pctChange: r.pctChange }))));
});
app.get('/api/fares', (req, res) => {
  let records = fares;
  if (req.query.route) records = records.filter((r) => r.route === String(req.query.route));
  if (req.query.airline) records = records.filter((r) => r.airline === String(req.query.airline));
  if (req.query.travelClass) records = records.filter((r) => r.travelClass === String(req.query.travelClass));
  const pageSize = Number(req.query.limit || 50);
  const page = Number(req.query.page || 1);
  const start = (page - 1) * pageSize;
  res.json({ total: records.length, page, pageSize, totalPages: Math.max(1, Math.ceil(records.length / pageSize)), records: records.slice(start, start + pageSize) });
});
app.get('/api/cpi', (_req, res) => res.json([
  { id: 1, month: '2026-01', cpiValue: 104.2 }, { id: 2, month: '2026-02', cpiValue: 104.7 },
  { id: 3, month: '2026-03', cpiValue: 105.1 }, { id: 4, month: '2026-04', cpiValue: 105.8 },
  { id: 5, month: '2026-05', cpiValue: 106.3 }, { id: 6, month: '2026-06', cpiValue: 106.9 },
]));
app.get('/api/scraper/status', (_req, res) => res.json({
  totalRuns: runCount,
  successRuns: successfulRuns,
  successRate: runCount ? Math.round(successfulRuns / runCount * 100) : 100,
  totalRecords: fares.length,
  lastRun: logs[0]?.runAt || new Date(),
  spikeState: { active: Boolean(spikeRoute), route: spikeRoute || undefined },
  trackedRoutesCount: routes.length,
  logs,
}));
app.post('/api/scraper/run-now', (_req, res) => {
  cachedRoutes = generateSnapshot();
  res.json({ success: true, message: 'Scrape cycle completed successfully', data: { national: currentNational(), routes: cachedRoutes } });
});
app.post('/api/scraper/trigger-spike', (req, res) => {
  spikeRoute = req.body?.route || 'DEL-BOM';
  cachedRoutes = generateSnapshot();
  res.json({ success: true, spikedRoute: spikeRoute, data: { national: currentNational(), routes: cachedRoutes } });
});
app.post('/api/scraper/clear-spike', (_req, res) => {
  spikeRoute = null;
  cachedRoutes = generateSnapshot();
  res.json({ success: true, message: 'Spike cleared successfully', data: { national: currentNational(), routes: cachedRoutes } });
});

export default app;
