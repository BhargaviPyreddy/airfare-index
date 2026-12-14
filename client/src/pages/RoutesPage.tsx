import React, { useState } from 'react';
import { RouteSummary } from '../../../shared/types.js';
import { Search, MapPin, Plane, TrendingUp, TrendingDown, Flame, Filter, ChevronRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface RoutesPageProps {
  routes: RouteSummary[];
}

export const RoutesPage: React.FC<RoutesPageProps> = ({ routes }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRouteCode, setSelectedRouteCode] = useState<string>(routes[0]?.route || 'DEL-BOM');

  const filteredRoutes = routes.filter((r) =>
    r.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeRoute = routes.find((r) => r.route === selectedRouteCode) || routes[0];

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Tracked Domestic Air Corridors</h2>
          <p className="text-xs text-slate-400">
            Granular route-wise price index breakdown, per-airline fares, and travel class volatility
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search route (e.g., DEL-BOM, Goa)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-navy-900 border border-navy-700 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-all"
          />
        </div>
      </div>

      {/* Main Grid + Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Corridors List */}
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-mono uppercase text-slate-400 font-semibold px-1">
            Corridor Selection ({filteredRoutes.length})
          </p>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
            {filteredRoutes.map((r) => {
              const isSelected = r.route === activeRoute?.route;
              return (
                <div
                  key={r.route}
                  onClick={() => setSelectedRouteCode(r.route)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                    isSelected
                      ? 'bg-navy-800 border-teal-500 shadow-lg ring-1 ring-teal-500/50'
                      : 'bg-navy-900 border-navy-800 hover:border-navy-700 hover:bg-navy-850'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-base text-white">{r.route}</span>
                      {r.isSpike && (
                        <span className="px-2 py-0.5 rounded bg-coral-500/20 text-coral-400 text-[10px] font-mono font-bold flex items-center gap-1">
                          <Flame className="w-3 h-3" /> SPIKE
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-mono font-semibold px-2 py-0.5 rounded-full ${
                          r.pctChange >= 0
                            ? 'bg-coral-500/10 text-coral-400'
                            : 'bg-teal-500/10 text-teal-400'
                        }`}
                      >
                        {r.pctChange >= 0 ? `+${r.pctChange.toFixed(1)}%` : `${r.pctChange.toFixed(1)}%`}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-400 mt-1">
                    {r.origin} ➔ {r.destination}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs font-mono pt-2 border-t border-navy-700/40">
                    <span className="text-slate-400">Current Avg Fare: <strong className="text-slate-200">₹{r.currentAvgPrice.toLocaleString()}</strong></span>
                    <span className="text-slate-400">Index: <strong className="text-teal-400">{r.indexValue.toFixed(1)}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Active Route Detail Inspector */}
        {activeRoute && (
          <div className="lg:col-span-7 bg-navy-900 border border-navy-800 rounded-2xl p-6 shadow-xl space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-navy-800">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display font-bold text-2xl text-white">{activeRoute.route}</h3>
                  <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-teal-500/10 text-teal-400 border border-teal-500/20 font-semibold">
                    Laspeyres Index: {activeRoute.indexValue.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Corridor Origin: <span className="text-slate-200">{activeRoute.origin}</span> | Destination: <span className="text-slate-200">{activeRoute.destination}</span>
                </p>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-mono uppercase text-slate-400">Current Average Economy Fare</p>
                <p className="font-mono font-extrabold text-2xl text-teal-400">
                  ₹{activeRoute.currentAvgPrice.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Sparkline / Index History Chart */}
            <div className="space-y-2">
              <h4 className="font-display font-semibold text-sm text-slate-200">
                Index Trend Snapshot
              </h4>
              <div className="h-44 w-full bg-navy-950/60 rounded-xl p-3 border border-navy-800">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeRoute.sparkline}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#122a52" />
                    <XAxis dataKey="timestamp" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} domain={['dataMin - 2', 'dataMax + 2']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0b1e3d',
                        borderColor: '#1a376b',
                        borderRadius: '0.5rem',
                        fontSize: '0.75rem',
                      }}
                    />
                    <Line type="monotone" dataKey="indexValue" stroke="#14B8A6" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Per-Airline Breakdown Table */}
            <div className="space-y-3">
              <h4 className="font-display font-semibold text-sm text-slate-200">
                Airline Fare Distribution
              </h4>

              <div className="overflow-hidden rounded-xl border border-navy-800">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-navy-950 text-slate-400 font-mono uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Airline Carrier</th>
                      <th className="p-3">Average Economy Fare</th>
                      <th className="p-3">Lowest Fare Captured</th>
                      <th className="p-3">Market Positioning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-800 text-slate-300">
                    {activeRoute.airlineBreakdown.map((ab) => (
                      <tr key={ab.airline} className="hover:bg-navy-800/40">
                        <td className="p-3 font-semibold text-white flex items-center gap-2">
                          <Plane className="w-3.5 h-3.5 text-teal-400" />
                          {ab.airline}
                        </td>
                        <td className="p-3 font-mono text-slate-200">
                          ₹{ab.avgPrice.toLocaleString()}
                        </td>
                        <td className="p-3 font-mono text-teal-400">
                          ₹{ab.minPrice.toLocaleString()}
                        </td>
                        <td className="p-3">
                          {ab.avgPrice > activeRoute.currentAvgPrice ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-mono">Premium (+{( (ab.avgPrice / activeRoute.currentAvgPrice - 1) * 100).toFixed(0)}%)</span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-teal-500/10 text-teal-400 text-[10px] font-mono">Competitive</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
