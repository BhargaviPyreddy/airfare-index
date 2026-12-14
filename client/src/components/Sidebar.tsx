import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MapPin, 
  Map, 
  Table, 
  BookOpen, 
  Activity,
  Sliders,
  ShieldCheck
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/routes', label: 'Route Breakdown', icon: MapPin },
  { path: '/map', label: 'Route Map View', icon: Map },
  { path: '/data', label: 'Raw Fare Evidence', icon: Table },
  { path: '/methodology', label: 'Methodology & Rigor', icon: BookOpen },
  { path: '/admin', label: 'Scraper & Admin Panel', icon: Activity },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="w-full lg:w-64 bg-obsidian-900 border-r border-white/[0.08] flex flex-col justify-between shrink-0 shadow-2xl">
      <div className="p-4 space-y-6">
        {/* Navigation Group */}
        <div>
          <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold px-3 mb-2">
            Main Navigation
          </p>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600/20 to-indigo-600/5 text-indigo-400 border-l-4 border-indigo-500 font-semibold shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Index Methodology Box */}
        <div className="p-3.5 rounded-xl bg-obsidian-950/80 border border-white/[0.06] text-xs space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold">
            <Sliders className="w-4 h-4" />
            <span>Laspeyres Rigor</span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            Base Period: <strong className="text-slate-200 font-mono">T0 Initial Seed</strong><br/>
            Weight Matrix: <strong className="text-slate-200 font-mono">DGCA Traffic Data</strong>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/[0.06] text-[11px] text-slate-400">
        <p className="font-mono text-slate-400">AirIndex India Pro v1.2</p>
        <p className="text-slate-400 mt-0.5">High-Frequency Inflation Engine</p>
      </div>
    </aside>
  );
};
