import { TRACKED_ROUTES, isSpikeActive } from './mockScraper.js';
export async function calculateAndStoreIndex(prisma) {
    // Fetch latest fare records grouped by route
    const routeSummaries = [];
    let weightedIndexSum = 0;
    let totalWeight = 0;
    let highestInflationRoute = null;
    let lowestInflationRoute = null;
    const spikeStatus = isSpikeActive();
    for (const routeConfig of TRACKED_ROUTES) {
        // Fetch latest fares for this route in Economy class
        const latestEconomyFares = await prisma.fareRecord.findMany({
            where: {
                route: routeConfig.code,
                travelClass: 'Economy',
            },
            orderBy: { scrapedAt: 'desc' },
            take: 15,
        });
        // Fallback avg price calculation
        const avgPrice = latestEconomyFares.length > 0
            ? latestEconomyFares.reduce((sum, f) => sum + f.price, 0) / latestEconomyFares.length
            : routeConfig.basePrice;
        // Route Index relative to Base Price (Base = 100.0)
        const routeIndexValue = Math.round((avgPrice / routeConfig.basePrice) * 1000) / 10;
        const routePctChange = Math.round(((routeIndexValue - 100) / 100) * 1000) / 10;
        // Route-level spike detection (>12% jump or forced demo spike)
        const isSpike = spikeStatus.active && spikeStatus.route === routeConfig.code
            ? true
            : routePctChange >= 15.0;
        // Fetch sparkline history (last 12 index snapshots for this route)
        const historySnapshots = await prisma.indexSnapshot.findMany({
            where: { route: routeConfig.code },
            orderBy: { calculatedAt: 'desc' },
            take: 12,
        });
        const sparkline = historySnapshots.reverse().map((snap) => ({
            timestamp: new Date(snap.calculatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            indexValue: snap.indexValue,
            avgPrice: Math.round(routeConfig.basePrice * (snap.indexValue / 100)),
        }));
        // Airline price breakdown for this route
        const allRouteFares = await prisma.fareRecord.findMany({
            where: { route: routeConfig.code },
            orderBy: { scrapedAt: 'desc' },
            take: 30,
        });
        const airlineMap = {};
        for (const fare of allRouteFares) {
            if (!airlineMap[fare.airline])
                airlineMap[fare.airline] = [];
            airlineMap[fare.airline].push(fare.price);
        }
        const airlineBreakdown = Object.entries(airlineMap).map(([airline, prices]) => ({
            airline,
            avgPrice: Math.round((prices.reduce((a, b) => a + b, 0) / prices.length) * 100) / 100,
            minPrice: Math.round(Math.min(...prices) * 100) / 100,
        }));
        routeSummaries.push({
            route: routeConfig.code,
            origin: `${routeConfig.originCity} (${routeConfig.origin})`,
            destination: `${routeConfig.destCity} (${routeConfig.destination})`,
            indexValue: routeIndexValue,
            pctChange: routePctChange,
            currentAvgPrice: Math.round(avgPrice * 100) / 100,
            basePrice: routeConfig.basePrice,
            isSpike,
            airlineBreakdown,
            sparkline,
        });
        // Track highest/lowest inflation
        if (!highestInflationRoute || routePctChange > highestInflationRoute.pctChange) {
            highestInflationRoute = { route: routeConfig.code, pctChange: routePctChange };
        }
        if (!lowestInflationRoute || routePctChange < lowestInflationRoute.pctChange) {
            lowestInflationRoute = { route: routeConfig.code, pctChange: routePctChange };
        }
        // Weighted Laspeyres Aggregate Sum
        weightedIndexSum += routeIndexValue * routeConfig.weight;
        totalWeight += routeConfig.weight;
        // Save individual route index snapshot to DB
        await prisma.indexSnapshot.create({
            data: {
                route: routeConfig.code,
                indexValue: routeIndexValue,
                baseValue: 100.0,
                pctChange: routePctChange,
            },
        });
    }
    // Calculate National Weighted Airfare Index
    const nationalIndexValue = Math.round((weightedIndexSum / totalWeight) * 10) / 10;
    const nationalPctChangeVsBase = Math.round((nationalIndexValue - 100) * 10) / 10;
    // Get previous national index snapshot to determine tick-by-tick change
    const lastNationalSnapshot = await prisma.indexSnapshot.findFirst({
        where: { route: null },
        orderBy: { calculatedAt: 'desc' },
    });
    const prevIndex = lastNationalSnapshot ? lastNationalSnapshot.indexValue : 100.0;
    const pctChangeVsPrev = Math.round(((nationalIndexValue - prevIndex) / prevIndex) * 1000) / 10;
    // Save national index snapshot
    await prisma.indexSnapshot.create({
        data: {
            route: null,
            indexValue: nationalIndexValue,
            baseValue: 100.0,
            pctChange: nationalPctChangeVsBase,
        },
    });
    const totalRecords = await prisma.fareRecord.count();
    // Compute volatility score (std deviation of route pct changes)
    const meanPct = routeSummaries.reduce((sum, r) => sum + r.pctChange, 0) / routeSummaries.length;
    const variance = routeSummaries.reduce((sum, r) => sum + Math.pow(r.pctChange - meanPct, 2), 0) / routeSummaries.length;
    const volatilityScore = Math.round(Math.sqrt(variance) * 10) / 10;
    const nationalSummary = {
        currentIndex: nationalIndexValue,
        pctChangeVsBase: nationalPctChangeVsBase,
        pctChangeVsPrev,
        baseValue: 100.0,
        calculatedAt: new Date().toISOString(),
        highestInflationRoute,
        lowestInflationRoute,
        totalRecordsFetched: totalRecords,
        volatilityScore,
        hasSpike: spikeStatus.active,
        spikeRoute: spikeStatus.route,
    };
    return {
        national: nationalSummary,
        routes: routeSummaries,
    };
}
