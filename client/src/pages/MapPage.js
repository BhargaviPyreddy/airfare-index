import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { TRACKED_ROUTES } from '../../../shared/types.js';
import { Globe } from 'lucide-react';
// Custom Leaflet City Icon
const createCityIcon = (cityName) => {
    return L.divIcon({
        className: 'custom-city-marker',
        html: `<div class="flex items-center gap-1.5 bg-navy-900/90 text-slate-100 px-2.5 py-1 rounded-full border border-teal-500/40 shadow-xl font-mono text-[11px] font-bold">
            <span class="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
            <span>${cityName}</span>
          </div>`,
        iconSize: [80, 30],
        iconAnchor: [40, 15],
    });
};
export const MapPage = ({ routes }) => {
    // Extract unique cities from tracked routes
    const cityMap = {};
    TRACKED_ROUTES.forEach((r) => {
        cityMap[r.origin] = { name: r.originCity, coords: r.originCoords };
        cityMap[r.destination] = { name: r.destCity, coords: r.destCoords };
    });
    const cities = Object.values(cityMap);
    return (_jsxs("div", { className: "p-4 lg:p-8 space-y-6 animate-fade-in max-w-7xl mx-auto", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsxs("h2", { className: "font-display font-bold text-2xl text-white flex items-center gap-2", children: [_jsx(Globe, { className: "w-6 h-6 text-teal-400" }), _jsx("span", { children: "Interactive Flight Corridor Map" })] }), _jsx("p", { className: "text-xs text-slate-400", children: "Geographic heatmap of Indian domestic air routes color-coded by real-time airfare index change" })] }), _jsxs("div", { className: "flex items-center gap-4 bg-navy-900 border border-navy-800 px-4 py-2 rounded-xl text-xs font-mono", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-3 h-3 rounded-full bg-teal-500" }), _jsx("span", { className: "text-slate-300", children: "Stable / Price Drop (< +12%)" })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "w-3 h-3 rounded-full bg-coral-500 animate-pulse" }), _jsx("span", { className: "text-slate-300", children: "Price Spike Surge (\u2265 +12%)" })] })] })] }), _jsx("div", { className: "relative w-full h-[600px] rounded-3xl overflow-hidden border border-navy-700 shadow-2xl", children: _jsxs(MapContainer, { center: [22.5937, 78.9629], zoom: 5, scrollWheelZoom: true, style: { height: '100%', width: '100%' }, children: [_jsx(TileLayer, { attribution: '\u00A9 <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" }), cities.map((city) => (_jsx(Marker, { position: city.coords, icon: createCityIcon(city.name), children: _jsx(Popup, { children: _jsxs("div", { className: "font-sans", children: [_jsxs("h4", { className: "font-bold text-sm text-teal-400", children: [city.name, " Airport"] }), _jsxs("p", { className: "text-xs text-slate-300 font-mono", children: ["Coordinates: ", city.coords[0].toFixed(2), ", ", city.coords[1].toFixed(2)] })] }) }) }, city.name))), TRACKED_ROUTES.map((routeConfig) => {
                            const summary = routes.find((r) => r.route === routeConfig.code);
                            const isSpike = summary ? summary.isSpike : false;
                            const strokeColor = isSpike ? '#F43F5E' : '#14B8A6';
                            return (_jsx(Polyline, { positions: [routeConfig.originCoords, routeConfig.destCoords], pathOptions: {
                                    color: strokeColor,
                                    weight: isSpike ? 5 : 3,
                                    opacity: isSpike ? 0.9 : 0.75,
                                    dashArray: isSpike ? '8 6' : undefined,
                                }, children: _jsx(Popup, { children: _jsxs("div", { className: "space-y-2 p-1 font-sans", children: [_jsxs("div", { className: "flex items-center justify-between gap-3 border-b border-navy-700 pb-1", children: [_jsx("strong", { className: "font-display font-bold text-sm text-white", children: routeConfig.code }), isSpike && (_jsx("span", { className: "px-2 py-0.5 rounded bg-coral-500 text-white font-mono text-[10px] font-bold", children: "SPIKE ALERT" }))] }), _jsxs("div", { className: "text-xs space-y-1 font-mono", children: [_jsxs("p", { className: "text-slate-300", children: ["Route: ", routeConfig.originCity, " \u2794 ", routeConfig.destCity] }), _jsxs("p", { className: "text-slate-300", children: ["Avg Economy Fare: ", _jsxs("strong", { className: "text-white", children: ["\u20B9", summary?.currentAvgPrice.toLocaleString() || routeConfig.basePrice] })] }), _jsxs("p", { className: "text-slate-300", children: ["Index Value: ", _jsx("strong", { className: "text-teal-400", children: summary?.indexValue.toFixed(1) || 100.0 })] }), _jsxs("p", { className: summary && summary.pctChange >= 0 ? 'text-coral-400' : 'text-teal-400', children: ["Change: ", summary ? (summary.pctChange >= 0 ? `+${summary.pctChange.toFixed(1)}%` : `${summary.pctChange.toFixed(1)}%`) : '0.0%'] })] })] }) }) }, routeConfig.code));
                        })] }) })] }));
};
