import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, MapPin, Map, Table, BookOpen, Activity, Sliders } from 'lucide-react';
const NAV_ITEMS = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/routes', label: 'Route Breakdown', icon: MapPin },
    { path: '/map', label: 'Route Map View', icon: Map },
    { path: '/data', label: 'Raw Fare Evidence', icon: Table },
    { path: '/methodology', label: 'Methodology & Rigor', icon: BookOpen },
    { path: '/admin', label: 'Scraper & Admin Panel', icon: Activity },
];
export const Sidebar = () => {
    return (_jsxs("aside", { className: "w-full lg:w-64 bg-obsidian-900 border-r border-white/[0.08] flex flex-col justify-between shrink-0 shadow-2xl", children: [_jsxs("div", { className: "p-4 space-y-6", children: [_jsxs("div", { children: [_jsx("p", { className: "text-[10px] font-mono uppercase tracking-widest text-slate-400 font-semibold px-3 mb-2", children: "Main Navigation" }), _jsx("nav", { className: "space-y-1", children: NAV_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    return (_jsxs(NavLink, { to: item.path, end: item.path === '/', className: ({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${isActive
                                            ? 'bg-gradient-to-r from-indigo-600/20 to-indigo-600/5 text-indigo-400 border-l-4 border-indigo-500 font-semibold shadow-sm'
                                            : 'text-slate-400 hover:text-slate-200 hover:bg-obsidian-800/60'}`, children: [_jsx(Icon, { className: "w-4 h-4 shrink-0" }), _jsx("span", { children: item.label })] }, item.path));
                                }) })] }), _jsxs("div", { className: "p-3.5 rounded-xl bg-obsidian-950/80 border border-white/[0.06] text-xs space-y-2", children: [_jsxs("div", { className: "flex items-center gap-2 text-indigo-400 font-semibold", children: [_jsx(Sliders, { className: "w-4 h-4" }), _jsx("span", { children: "Laspeyres Rigor" })] }), _jsxs("p", { className: "text-slate-400 leading-relaxed text-[11px]", children: ["Base Period: ", _jsx("strong", { className: "text-slate-200 font-mono", children: "T0 Initial Seed" }), _jsx("br", {}), "Weight Matrix: ", _jsx("strong", { className: "text-slate-200 font-mono", children: "DGCA Traffic Data" })] })] })] }), _jsxs("div", { className: "p-4 border-t border-white/[0.06] text-[11px] text-slate-400", children: [_jsx("p", { className: "font-mono text-slate-400", children: "AirIndex India Pro v1.2" }), _jsx("p", { className: "text-slate-400 mt-0.5", children: "High-Frequency Inflation Engine" })] })] }));
};
