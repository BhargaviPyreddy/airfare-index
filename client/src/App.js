import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSocket } from './hooks/useSocket.js';
import { Navbar } from './components/Navbar.js';
import { Sidebar } from './components/Sidebar.js';
import { Dashboard } from './pages/Dashboard.js';
import { RoutesPage } from './pages/RoutesPage.js';
import { MapPage } from './pages/MapPage.js';
import { DataTablePage } from './pages/DataTablePage.js';
import { MethodologyPage } from './pages/MethodologyPage.js';
import { AdminPage } from './pages/AdminPage.js';
export function App() {
    const { connected, national, routes, lastUpdated, spikeAlert, isFlashingGreen, isFlashingRed, clearSpikeAlert, } = useSocket();
    const [initialRoutes, setInitialRoutes] = useState([]);
    const [initialNational, setInitialNational] = useState(null);
    useEffect(() => {
        async function fetchInitial() {
            try {
                const [natRes, rRes] = await Promise.all([
                    fetch('/api/index/national'),
                    fetch('/api/index/routes'),
                ]);
                const natJson = await natRes.json();
                const rJson = await rRes.json();
                setInitialNational(natJson);
                setInitialRoutes(rJson);
            }
            catch (err) {
                console.error('Initial fetch failed:', err);
            }
        }
        fetchInitial();
    }, []);
    const activeNational = national || initialNational;
    const activeRoutes = routes.length > 0 ? routes : initialRoutes;
    const handleRefreshNow = async () => {
        try {
            await fetch('/api/scraper/run-now', { method: 'POST' });
        }
        catch (err) {
            console.error('Refresh trigger failed:', err);
        }
    };
    const handleTriggerSpike = async () => {
        try {
            await fetch('/api/scraper/trigger-spike', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ route: 'DEL-BOM' }),
            });
        }
        catch (err) {
            console.error('Spike trigger failed:', err);
        }
    };
    return (_jsx(BrowserRouter, { children: _jsxs("div", { className: "min-h-screen flex flex-col bg-obsidian-950 text-slate-100 font-sans", children: [_jsx(Navbar, { connected: connected, lastUpdated: lastUpdated, onRefreshNow: handleRefreshNow, onTriggerSpike: handleTriggerSpike, isSpikeActive: activeNational?.hasSpike }), _jsxs("div", { className: "flex-1 flex flex-col lg:flex-row min-h-0", children: [_jsx(Sidebar, {}), _jsx("main", { className: "flex-1 overflow-y-auto min-w-0 pb-12", children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Dashboard, { national: activeNational, routes: activeRoutes, spikeAlert: spikeAlert, onDismissSpike: clearSpikeAlert, isFlashingGreen: isFlashingGreen, isFlashingRed: isFlashingRed }) }), _jsx(Route, { path: "/routes", element: _jsx(RoutesPage, { routes: activeRoutes }) }), _jsx(Route, { path: "/map", element: _jsx(MapPage, { routes: activeRoutes }) }), _jsx(Route, { path: "/data", element: _jsx(DataTablePage, { routes: activeRoutes }) }), _jsx(Route, { path: "/methodology", element: _jsx(MethodologyPage, {}) }), _jsx(Route, { path: "/admin", element: _jsx(AdminPage, {}) })] }) })] })] }) }));
}
export default App;
