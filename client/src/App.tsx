import React, { useState, useEffect } from 'react';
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
import { RouteSummary, NationalSummary } from '../../shared/types.js';

export function App() {
  const {
    connected,
    national,
    routes,
    lastUpdated,
    spikeAlert,
    isFlashingGreen,
    isFlashingRed,
    clearSpikeAlert,
  } = useSocket();

  const [initialRoutes, setInitialRoutes] = useState<RouteSummary[]>([]);
  const [initialNational, setInitialNational] = useState<NationalSummary | null>(null);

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
      } catch (err) {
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
    } catch (err) {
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
    } catch (err) {
      console.error('Spike trigger failed:', err);
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-obsidian-950 text-slate-100 font-sans">
        {/* Top Navbar Header */}
        <Navbar
          connected={connected}
          lastUpdated={lastUpdated}
          onRefreshNow={handleRefreshNow}
          onTriggerSpike={handleTriggerSpike}
          isSpikeActive={activeNational?.hasSpike}
        />

        {/* Main Body: Sidebar + Page Content */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0">
          <Sidebar />

          <main className="flex-1 overflow-y-auto min-w-0 pb-12">
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    national={activeNational}
                    routes={activeRoutes}
                    spikeAlert={spikeAlert}
                    onDismissSpike={clearSpikeAlert}
                    isFlashingGreen={isFlashingGreen}
                    isFlashingRed={isFlashingRed}
                  />
                }
              />
              <Route
                path="/routes"
                element={<RoutesPage routes={activeRoutes} />}
              />
              <Route
                path="/map"
                element={<MapPage routes={activeRoutes} />}
              />
              <Route
                path="/data"
                element={<DataTablePage routes={activeRoutes} />}
              />
              <Route
                path="/methodology"
                element={<MethodologyPage />}
              />
              <Route
                path="/admin"
                element={<AdminPage />}
              />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
