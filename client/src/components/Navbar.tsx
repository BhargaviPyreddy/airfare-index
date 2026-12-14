import React from 'react';
import { NavLink } from 'react-router-dom';
import { Plane, RefreshCw, Zap, ShieldAlert, Radio } from 'lucide-react';

interface NavbarProps {
  connected: boolean;
  lastUpdated: Date | null;
  onRefreshNow?: () => void;
  onTriggerSpike?: () => void;
  isSpikeActive?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  connected,
  lastUpdated,
  onRefreshNow,
  onTriggerSpike,
  isSpikeActive,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-obsidian-900/90 backdrop-blur-xl border-b border-white/[0.08] px-4 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xl shadow-black/40">
      {/* Brand Logo & Title */}
      <div className="flex items-center gap-3">
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 p-0.5 shadow-glow-indigo group-hover:scale-105 transition-all">
            <div className="w-full h-full bg-obsidian-950 rounded-[10px] flex items-center justify-center">
              <Plane className="w-5 h-5 text-indigo-400 transform -rotate-45 group-hover:text-emerald-400 transition-colors" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-xl text-white tracking-tight">AirIndex India</h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold uppercase tracking-wider">
                PRO BENCHMARK
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block font-sans">
              Real-Time Domestic Airfare Inflation Tracking & CPI Benchmarking Engine
            </p>
          </div>
        </NavLink>
      </div>

      {/* Right Action Controls & Status */}
      <div className="flex items-center gap-3">
        {/* Live Status Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-obsidian-950/90 border border-white/[0.08] text-xs shadow-inner">
          <span className="relative flex h-2.5 w-2.5">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${connected ? 'bg-emerald-400' : 'bg-crimson-500'} opacity-75`}></span>
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${connected ? 'bg-emerald-500' : 'bg-crimson-500'}`}></span>
          </span>
          <span className="font-mono text-slate-300 font-medium text-[11px] tracking-wide">
            {connected ? 'LIVE TICKER' : 'RECONNECTING...'}
          </span>
        </div>

        {/* Timestamp */}
        {lastUpdated && (
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 bg-obsidian-950 px-3 py-1.5 rounded-xl border border-white/[0.06] font-mono">
            <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Updated: <strong className="text-slate-200">{lastUpdated.toLocaleTimeString()}</strong></span>
          </div>
        )}

        {/* Direct Quick Action Buttons */}
        {onRefreshNow && (
          <button
            onClick={onRefreshNow}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-obsidian-800 hover:bg-obsidian-700 border border-white/[0.08] text-xs font-semibold text-slate-200 transition-all active:scale-95 shadow-sm"
            title="Trigger mock scraper run now"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            <span>Refresh Now</span>
          </button>
        )}

        {onTriggerSpike && (
          <button
            onClick={onTriggerSpike}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-95 shadow-sm ${
              isSpikeActive
                ? 'bg-crimson-500/20 text-crimson-400 border border-crimson-500/40 animate-pulse'
                : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30'
            }`}
            title="Simulate sudden route price surge for anomaly detection demo"
          >
            {isSpikeActive ? <ShieldAlert className="w-3.5 h-3.5 text-crimson-400" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
            <span>{isSpikeActive ? 'Spike Active' : 'Demo Spike'}</span>
          </button>
        )}
      </div>
    </header>
  );
};
