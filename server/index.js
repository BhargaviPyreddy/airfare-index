import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { PrismaClient } from '@prisma/client';
import { calculateAndStoreIndex } from './indexCalculator.js';
import { runScrapeCycle, startScrapeScheduler, setBroadcastCallback } from './scheduler.js';
import { triggerDemoPriceSpike, clearDemoPriceSpike, isSpikeActive, TRACKED_ROUTES } from './mockScraper.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const prisma = new PrismaClient();
const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});
app.use(cors());
app.use(express.json());
// Set up Socket.IO broadcast callback for scheduler updates
setBroadcastCallback((data) => {
    io.emit('index:update', data);
});
// Socket connection handler
io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);
    // Instantly send latest index on connection
    calculateAndStoreIndex(prisma).then((data) => {
        socket.emit('index:update', {
            type: 'index:update',
            timestamp: new Date().toISOString(),
            national: data.national,
            routes: data.routes,
        });
    }).catch(console.error);
    socket.on('disconnect', () => {
        console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
});
/* ==========================================================================
   REST API ENDPOINTS
   ========================================================================== */
// 1. GET /api/index/national — Current Headline National Index
app.get('/api/index/national', async (req, res) => {
    try {
        const data = await calculateAndStoreIndex(prisma);
        res.json(data.national);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 2. GET /api/index/routes — Route-wise Index Breakdown
app.get('/api/index/routes', async (req, res) => {
    try {
        const data = await calculateAndStoreIndex(prisma);
        res.json(data.routes);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 3. GET /api/index/history — Historical Index Data (National or per Route)
app.get('/api/index/history', async (req, res) => {
    try {
        const routeCode = req.query.route ? String(req.query.route) : null;
        const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 60;
        const snapshots = await prisma.indexSnapshot.findMany({
            where: {
                route: routeCode,
            },
            orderBy: { calculatedAt: 'asc' },
            take: limit,
        });
        const formatted = snapshots.map((s) => ({
            id: s.id,
            timestamp: new Date(s.calculatedAt).toISOString(),
            date: new Date(s.calculatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' }),
            time: new Date(s.calculatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            indexValue: s.indexValue,
            pctChange: s.pctChange,
        }));
        res.json(formatted);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 4. GET /api/fares — Raw Scraped Fares with Filtering & Pagination
app.get('/api/fares', async (req, res) => {
    try {
        const { route, airline, travelClass, source, search, limit = '50', page = '1' } = req.query;
        const whereClause = {};
        if (route)
            whereClause.route = String(route);
        if (airline)
            whereClause.airline = String(airline);
        if (travelClass)
            whereClause.travelClass = String(travelClass);
        if (source)
            whereClause.source = String(source);
        if (search) {
            whereClause.OR = [
                { route: { contains: String(search) } },
                { origin: { contains: String(search) } },
                { destination: { contains: String(search) } },
                { airline: { contains: String(search) } },
            ];
        }
        const pageSize = parseInt(String(limit), 10);
        const currentPage = parseInt(String(page), 10);
        const [total, records] = await Promise.all([
            prisma.fareRecord.count({ where: whereClause }),
            prisma.fareRecord.findMany({
                where: whereClause,
                orderBy: { scrapedAt: 'desc' },
                skip: (currentPage - 1) * pageSize,
                take: pageSize,
            }),
        ]);
        res.json({
            total,
            page: currentPage,
            pageSize,
            totalPages: Math.ceil(total / pageSize),
            records,
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 5. GET /api/cpi — Official CPI Reference Data
app.get('/api/cpi', async (req, res) => {
    try {
        const cpiList = await prisma.cpiReference.findMany({
            orderBy: { month: 'asc' },
        });
        res.json(cpiList);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 6. GET /api/scraper/status — Scraper Health Logs & Metrics
app.get('/api/scraper/status', async (req, res) => {
    try {
        const logs = await prisma.scrapeJobLog.findMany({
            orderBy: { runAt: 'desc' },
            take: 20,
        });
        const totalRuns = await prisma.scrapeJobLog.count();
        const successRuns = await prisma.scrapeJobLog.count({ where: { status: 'success' } });
        const totalRecords = await prisma.fareRecord.count();
        const lastRun = logs.length > 0 ? logs[0].runAt : null;
        res.json({
            totalRuns,
            successRuns,
            successRate: totalRuns > 0 ? Math.round((successRuns / totalRuns) * 100) : 100,
            totalRecords,
            lastRun,
            spikeState: isSpikeActive(),
            trackedRoutesCount: TRACKED_ROUTES.length,
            logs,
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 7. POST /api/scraper/run-now — Trigger Scrape Execution On-Demand
app.post('/api/scraper/run-now', async (req, res) => {
    try {
        const result = await runScrapeCycle(prisma, 'Manual-OnDemand');
        if (!result) {
            return res.status(409).json({ success: false, message: 'A scrape cycle is already in progress. Try again shortly.' });
        }
        res.json({ success: true, message: 'Scrape cycle completed successfully', data: result });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 8. POST /api/scraper/trigger-spike — Trigger Price Anomaly Spike for Demo
app.post('/api/scraper/trigger-spike', async (req, res) => {
    try {
        const { route } = req.body;
        const spikedRoute = triggerDemoPriceSpike(route);
        // Execute scrape cycle immediately so changes are reflected
        const result = await runScrapeCycle(prisma, 'Demo-SpikeTrigger');
        // Emit socket spike notification
        io.emit('fare:spike', {
            route: spikedRoute,
            message: `ANOMALY ALERT: Severe price spike detected on route ${spikedRoute}!`,
            timestamp: new Date().toISOString(),
        });
        res.json({ success: true, spikedRoute, data: result });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// 9. POST /api/scraper/clear-spike — Clear Price Spike
app.post('/api/scraper/clear-spike', async (req, res) => {
    try {
        clearDemoPriceSpike();
        const result = await runScrapeCycle(prisma, 'Demo-SpikeCleared');
        res.json({ success: true, message: 'Spike cleared', data: result });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Serve frontend static build files
const clientBuildPath = path.resolve(process.cwd(), 'dist');
app.use(express.static(clientBuildPath));
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
        res.sendFile(path.join(clientBuildPath, 'index.html'), (err) => {
            if (err) {
                res.send('AirIndex India API Server Running. (Client build not available, run vite for dev UI)');
            }
        });
    }
});
const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`🚀 AirIndex India Server running on http://localhost:${PORT}`);
    // Start background periodic scraper (every 90 seconds)
    startScrapeScheduler(prisma, 90000);
});
