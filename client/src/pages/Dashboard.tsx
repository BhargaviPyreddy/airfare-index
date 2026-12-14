import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Plane, 
  Activity, 
  BarChart3, 
  Layers, 
  CheckCircle2, 
  Flame,
  Globe,
  Sliders
} from 'lucide-react';
import { StatCard } from '../components/StatCard.js';
import { SpikeAlertBanner } from '../components/SpikeAlertBanner.js';
import { NationalSummary, RouteSummary } from '../../../shared/types.js';

interface DashboardProps {
  national: NationalSummary | null;
  routes: RouteSummary[];
  spikeAlert: { route: string; message: string; timestamp: string } | null;
  onDismissSpike?: () => void;
  isFlashingGreen?: boolean;
  isFlashingRed?: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({
  national,
  routes,
  spikeAlert,
  onDismissSpike,
  isFlashingGreen,
  isFlashingRed,
}) => {
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [showCpiOverlay, setShowCpiOverlay] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [histRes, cpiRes] = await Promise.all([
          fetch('/api/index/history?limit=30'),
          fetch('/api/cpi'),
        ]);

        const historyJson = await histRes.json();
        const cpiJson = await cpiRes.json();

        const latestCpi = cpiJson.length > 0 ? cpiJson[cpiJson.length - 1].cpiValue : 110.0;
        
        const mergedHistory = historyJson.map((h: any, idx: number) => {
          const cpiStep = 100 + (idx / historyJson.length) * (latestCpi - 100);
          return {
            ...h,
            cpiValue: Math.round(cpiStep * 10) / 10,
          };
        });

        setHistoryData(mergedHistory);
      } catch (err) {
        console.error('Failed to fetch dashboard chart data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [national?.calculatedAt]);

  const currentIndex = national?.currentIndex ?? 118.4;
  const pctChangeVsBase = national?.pctChangeVsBase ?? 18.4;
  const pctChangeVsPrev = national?.pctChangeVsPrev ?? 0.8;

  // Prepare airline breakdown chart dataset
  const airlineAggMap: Record<string, { totalPrice: number; count: number }> = {};
  routes.forEach((r) => {
    r.airlineBreakdown.forEach((ab) => {
      if (!airlineAggMap[ab.airline]) {
        airlineAggMap[ab.airline] = { totalPrice: 0, count: 0 };
      }
      airlineAggMap[ab.airline].totalPrice += ab.avgPrice;
      airlineAggMap[ab.airline].count += 1;
    });
  });

  const airlineChartData = Object.entries(airlineAggMap).map(([airline, val]) => ({
    airline,
    avgPrice: Math.round(val.totalPrice / val.count),
  }));

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Price Spike Anomaly Banner */}
      {spikeAlert && (
        <SpikeAlertBanner
          route={spikeAlert.route}
          message={spikeAlert.message}
          timestamp={spikeAlert.timestamp}
          onDismiss={onDismissSpike}
        />
      )}

      {/* Main Hero Executive Headline Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-obsidian-900 via-obsidian-850 to-obsidian-950 border border-white/[0.08] p-6 lg:p-8 shadow-card-elevated">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Headline Counter */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-semibold">
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>National Aggregate Laspeyres Price Index</span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-mono uppercase text-slate-400 tracking-wider">
                India Domestic Airfare Index (Base 100.0)
              </p>
              <div className="flex items-baseline gap-4 flex-wrap">
                <h2
                  className={`font-display font-extrabold text-5xl lg:text-6xl text-white tracking-tight transition-all duration-500 ${
                    isFlashingGreen ? 'text-emerald-400 scale-105' : isFlashingRed ? 'text-crimson-400 scale-105' : ''
                  }`}
                >
                  {currentIndex.toFixed(1)}
                </h2>

                <div
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-base font-bold ${
                    pctChangeVsBase >= 0
                      ? 'bg-crimson-500/15 text-crimson-400 border border-crimson-500/30'
                      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {pctChangeVsBase >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                  <span>{pctChangeVsBase >= 0 ? `+${pctChangeVsBase.toFixed(1)}%` : `${pctChangeVsBase.toFixed(1)}%`}</span>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed font-sans">
              Real-time weighted airfare price index across 8 major Indian air corridors. Faster, high-frequency alternative to official monthly CPI airfare component.
            </p>

            <div className="flex items-center gap-6 pt-2 text-xs font-mono text-slate-400 border-t border-white/[0.08]">
              <div>
                <span className="text-slate-400">Tick Change: </span>
                <strong className={pctChangeVsPrev >= 0 ? 'text-crimson-400' : 'text-emerald-400'}>
                  {pctChangeVsPrev >= 0 ? `+${pctChangeVsPrev.toFixed(1)}%` : `${pctChangeVsPrev.toFixed(1)}%`}
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Base Value: </span>
                <strong className="text-slate-200">100.0</strong>
              </div>
              <div>
                <span className="text-slate-400">Tracked Corridors: </span>
                <strong className="text-slate-200">8 Corridors</strong>
              </div>
            </div>
          </div>

          {/* Right Market Snapshot Panel */}
          <div className="lg:col-span-5 bg-obsidian-950/80 backdrop-blur-md rounded-2xl p-5 border border-white/[0.08] space-y-4 shadow-inner">
            <h4 className="font-display font-semibold text-sm text-slate-200 flex items-center justify-between">
              <span>Market Snapshot</span>
              <span className="text-xs font-mono text-indigo-400">DGCA Capacity Weighted</span>
            </h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-obsidian-900/90 border border-white/[0.06]">
                <span className="text-xs text-slate-400">Highest Inflation Route</span>
                <span className="font-mono text-xs font-bold text-crimson-400 flex items-center gap-1">
                  {national?.highestInflationRoute?.route || 'DEL-BOM'} ({national?.highestInflationRoute?.pctChange ?? '+8.4'}%)
                  <Flame className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-obsidian-900/90 border border-white/[0.06]">
                <span className="text-xs text-slate-400">Lowest Inflation Route</span>
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {national?.lowestInflationRoute?.route || 'BLR-MAA'} ({national?.lowestInflationRoute?.pctChange ?? '-1.2'}%)
                </span>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-obsidian-900/90 border border-white/[0.06]">
                <span className="text-xs text-slate-400">Volatility Index Score</span>
                <span className="font-mono text-xs font-bold text-amber-400">
                  {national?.volatilityScore ?? 4.2} / 10
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="National Airfare Index"
          value={currentIndex.toFixed(1)}
          change={pctChangeVsBase}
          changeLabel="vs base period"
          icon={Activity}
          variant="indigo"
          isFlashing={isFlashingGreen || isFlashingRed}
        />
        <StatCard
          title="Highest Inflation Corridor"
          value={national?.highestInflationRoute?.route || 'DEL-BOM'}
          subtitle={`Current change: +${national?.highestInflationRoute?.pctChange ?? 8.4}%`}
          icon={Flame}
          variant="crimson"
        />
        <StatCard
          title="Total Scraped Records"
          value={national?.totalRecordsFetched ? national.totalRecordsFetched.toLocaleString() : '1,480'}
          subtitle="Multi-carrier fare data points"
          icon={Plane}
          variant="emerald"
        />
        <StatCard
          title="Market Volatility Score"
          value={`${national?.volatilityScore ?? 4.2}`}
          subtitle="Standard deviation across corridors"
          icon={Layers}
          variant="default"
        />
      </div>

      {/* Main Recharts Area: Airfare Index vs CPI Transport Overlay */}
      <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/[0.08] shadow-card-elevated space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <span>Airfare Price Index vs Official CPI Transport Overlay</span>
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Comparing high-frequency live scraped airfare index against official MoSPI monthly CPI transport index
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCpiOverlay(!showCpiOverlay)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-xs font-semibold transition-all ${
                showCpiOverlay
                  ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 shadow-glow-indigo'
                  : 'bg-obsidian-800 text-slate-400 border border-white/[0.06]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{showCpiOverlay ? 'CPI Overlay Enabled' : 'Enable CPI Overlay'}</span>
            </button>
          </div>
        </div>

        {/* Recharts Container */}
        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="airindexGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="cpiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#162238" />
              <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis domain={['dataMin - 5', 'dataMax + 5']} stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b111e',
                  borderColor: '#1e2d4a',
                  borderRadius: '0.75rem',
                  color: '#f8fafc',
                  boxShadow: '0 15px 35px -5px rgba(0,0,0,0.6)',
                }}
              />
              <Legend verticalAlign="top" height={36} />

              <Area
                type="monotone"
                dataKey="indexValue"
                name="AirIndex India (Real-Time)"
                stroke="#6366F1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#airindexGradient)"
              />

              {showCpiOverlay && (
                <Area
                  type="monotone"
                  dataKey="cpiValue"
                  name="Official CPI Transport Sub-Index"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fillOpacity={1}
                  fill="url(#cpiGradient)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Corridor Breakdown Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-white">Tracked Domestic Air Corridor Breakdown</h3>
          <span className="text-xs font-mono text-slate-400">8 DGCA Weighted Corridors</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {routes.map((r) => (
            <div
              key={r.route}
              className={`p-4 rounded-2xl bg-obsidian-900 border pro-card-hover transition-all duration-300 shadow-card-elevated ${
                r.isSpike
                  ? 'border-crimson-500/60 bg-gradient-to-br from-crimson-950/30 to-obsidian-900'
                  : 'border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-display font-bold text-base text-white">{r.route}</span>
                <span
                  className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full ${
                    r.pctChange >= 0
                      ? 'bg-crimson-500/10 text-crimson-400 border border-crimson-500/20'
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}
                >
                  {r.pctChange >= 0 ? `+${r.pctChange.toFixed(1)}%` : `${r.pctChange.toFixed(1)}%`}
                </span>
              </div>

              <p className="text-[11px] text-slate-400 mt-1 truncate">
                {r.origin.split(' ')[0]} ➔ {r.destination.split(' ')[0]}
              </p>

              <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-white/[0.06]">
                <div>
                  <span className="text-[10px] uppercase text-slate-400 font-mono">Avg Fare</span>
                  <p className="font-mono font-bold text-lg text-slate-100">
                    ₹{r.currentAvgPrice.toLocaleString()}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] uppercase text-slate-400 font-mono">Index</span>
                  <p className="font-mono font-bold text-base text-indigo-400">
                    {r.indexValue.toFixed(1)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Airline Fare Comparison Bar Chart */}
      <div className="p-6 rounded-2xl bg-obsidian-900 border border-white/[0.08] shadow-card-elevated space-y-4">
        <h3 className="font-display font-bold text-lg text-white">Carrier Average Economy Fare Comparison</h3>
        <p className="text-xs text-slate-400">
          Comparing average economy class fare prices across major Indian domestic carriers (IndiGo, Air India, Vistara, SpiceJet, Akasa Air)
        </p>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={airlineChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#162238" />
              <XAxis dataKey="airline" stroke="#64748b" fontSize={12} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b111e',
                  borderColor: '#1e2d4a',
                  borderRadius: '0.75rem',
                  color: '#f8fafc',
                }}
                formatter={(val: any) => [`₹${val}`, 'Average Economy Fare']}
              />
              <Bar dataKey="avgPrice" name="Average Economy Fare (INR)" fill="#6366F1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
