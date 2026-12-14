import { scrapeSource as scrapeRealSource } from './realScraper.js';
import { scrapeSource as scrapeMockSource } from './mockScraper.js';
import { calculateAndStoreIndex } from './indexCalculator.js';
let isRunning = false;
let broadcastCallback = null;
export function setBroadcastCallback(cb) {
    broadcastCallback = cb;
}
export async function runScrapeCycle(prisma, sourceName = 'Real-Airfare-API') {
    if (isRunning) {
        console.log('[Scheduler] Cycle already in progress, skipping...');
        return null;
    }
    isRunning = true;
    const startTime = Date.now();
    console.log(`[Scheduler] Executing scrape cycle for source "${sourceName}"...`);
    try {
        // 1. Use the configured live API when available; otherwise run the built-in simulation.
        let fares;
        try {
            fares = await scrapeRealSource(sourceName);
        }
        catch (error) {
            console.warn(`[Scheduler] Live source unavailable (${error?.message ?? error}). Switching to simulation.`);
            fares = await scrapeMockSource(sourceName);
        }
        if (fares.length === 0) {
            throw new Error('[Scheduler] No fare records could be generated.');
        }
        // 2. Batch insert fare records into Prisma DB
        await prisma.fareRecord.createMany({
            data: fares.map((f) => ({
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
        // 3. Log ScrapeJobLog
        await prisma.scrapeJobLog.create({
            data: {
                source: sourceName,
                status: 'success',
                recordsFetched: fares.length,
            },
        });
        // 4. Calculate national and route indices
        const updatedIndex = await calculateAndStoreIndex(prisma);
        // 5. Broadcast real-time update via Socket.IO
        if (broadcastCallback) {
            broadcastCallback({
                type: 'index:update',
                timestamp: new Date().toISOString(),
                national: updatedIndex.national,
                routes: updatedIndex.routes,
            });
        }
        const duration = Date.now() - startTime;
        console.log(`[Scheduler] Scrape cycle completed successfully in ${duration}ms. Saved ${fares.length} fare records.`);
        return updatedIndex;
    }
    catch (error) {
        console.error('[Scheduler] Error during scrape cycle:', error);
        await prisma.scrapeJobLog.create({
            data: {
                source: sourceName,
                status: 'failed',
                recordsFetched: 0,
            },
        }).catch(() => undefined);
        return null;
    }
    finally {
        isRunning = false;
    }
}
export function startScrapeScheduler(prisma, intervalMs = 90000) {
    console.log(`[Scheduler] Starting background scheduler (interval: ${intervalMs / 1000}s)...`);
    // Run first cycle after 5s startup delay
    setTimeout(() => {
        runScrapeCycle(prisma).catch(console.error);
    }, 5000);
    // Set recurring interval
    const intervalId = setInterval(() => {
        runScrapeCycle(prisma).catch(console.error);
    }, intervalMs);
    return () => clearInterval(intervalId);
}
