import { PrismaClient } from '@prisma/client';
import { TRACKED_ROUTES, scrapeSource } from '../server/mockScraper.js';
const prisma = new PrismaClient();
const HISTORICAL_CPI = [
    { month: '2025-09', cpiValue: 104.2 },
    { month: '2025-10', cpiValue: 105.0 },
    { month: '2025-11', cpiValue: 105.8 },
    { month: '2025-12', cpiValue: 106.5 },
    { month: '2026-01', cpiValue: 107.1 },
    { month: '2026-02', cpiValue: 107.8 },
    { month: '2026-03', cpiValue: 108.4 },
    { month: '2026-04', cpiValue: 109.2 },
    { month: '2026-05', cpiValue: 110.1 },
    { month: '2026-06', cpiValue: 110.9 },
    { month: '2026-07', cpiValue: 111.7 },
    { month: '2026-08', cpiValue: 112.5 },
];
async function main() {
    console.log('🌱 Seeding AirIndex India database...');
    // 1. Clear existing database records
    await prisma.indexSnapshot.deleteMany();
    await prisma.fareRecord.deleteMany();
    await prisma.cpiReference.deleteMany();
    await prisma.scrapeJobLog.deleteMany();
    // 2. Insert CPI Reference data
    for (const cpi of HISTORICAL_CPI) {
        await prisma.cpiReference.create({ data: cpi });
    }
    console.log('✅ Inserted 12 months of official CPI transport index data.');
    // 3. Generate 30 days of historical index snapshots for national and per-route
    const now = new Date();
    const snapshotsToInsert = [];
    for (let daysAgo = 30; daysAgo >= 0; daysAgo--) {
        const time = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        // Base trend upward + random walk
        const trendFactor = 1 + (30 - daysAgo) * 0.005; // ~15% inflation over 30 days
        let nationalWeightedSum = 0;
        let totalWeight = 0;
        for (const route of TRACKED_ROUTES) {
            const noise = (Math.sin(daysAgo * 0.5) + (Math.random() - 0.5) * 0.5) * 2;
            const routeIndex = Math.round((100 * trendFactor + noise) * 10) / 10;
            const pctChange = Math.round((routeIndex - 100) * 10) / 10;
            snapshotsToInsert.push({
                route: route.code,
                indexValue: routeIndex,
                baseValue: 100.0,
                pctChange,
                calculatedAt: time,
            });
            nationalWeightedSum += routeIndex * route.weight;
            totalWeight += route.weight;
        }
        const nationalIndex = Math.round((nationalWeightedSum / totalWeight) * 10) / 10;
        snapshotsToInsert.push({
            route: null, // national
            indexValue: nationalIndex,
            baseValue: 100.0,
            pctChange: Math.round((nationalIndex - 100) * 10) / 10,
            calculatedAt: time,
        });
    }
    await prisma.indexSnapshot.createMany({ data: snapshotsToInsert });
    console.log(`✅ Seeded ${snapshotsToInsert.length} historical index snapshots (30-day timeline).`);
    // 4. Generate initial batch of fare records
    const initialFares = await scrapeSource('MockOTA-Seed');
    await prisma.fareRecord.createMany({
        data: initialFares.map((f) => ({
            route: f.route,
            origin: f.origin,
            destination: f.destination,
            airline: f.airline,
            travelClass: f.travelClass,
            price: f.price,
            source: f.source,
            scrapedAt: f.scrapedAt,
        })),
    });
    await prisma.scrapeJobLog.create({
        data: {
            source: 'MockOTA-Seed',
            status: 'success',
            recordsFetched: initialFares.length,
        },
    });
    console.log(`✅ Seeded ${initialFares.length} initial raw fare records.`);
    console.log('🚀 Seeding complete!');
}
main()
    .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
