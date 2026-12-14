import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { RouteSummary, TRACKED_ROUTES, RouteInfo } from '../../../shared/types.js';
import { MapPin, Flame, Globe } from 'lucide-react';

interface MapPageProps {
  routes: RouteSummary[];
}

// Custom Leaflet City Icon
const createCityIcon = (cityName: string) => {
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

export const MapPage: React.FC<MapPageProps> = ({ routes }) => {
  // Extract unique cities from tracked routes
  const cityMap: Record<string, { name: string; coords: [number, number] }> = {};
  TRACKED_ROUTES.forEach((r) => {
    cityMap[r.origin] = { name: r.originCity, coords: r.originCoords };
    cityMap[r.destination] = { name: r.destCity, coords: r.destCoords };
  });

  const cities = Object.values(cityMap);

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Globe className="w-6 h-6 text-teal-400" />
            <span>Interactive Flight Corridor Map</span>
          </h2>
          <p className="text-xs text-slate-400">
            Geographic heatmap of Indian domestic air routes color-coded by real-time airfare index change
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 bg-navy-900 border border-navy-800 px-4 py-2 rounded-xl text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-teal-500"></span>
            <span className="text-slate-300">Stable / Price Drop (&lt; +12%)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-coral-500 animate-pulse"></span>
            <span className="text-slate-300">Price Spike Surge (&ge; +12%)</span>
          </div>
        </div>
      </div>

      {/* Leaflet Map Box */}
      <div className="relative w-full h-[600px] rounded-3xl overflow-hidden border border-navy-700 shadow-2xl">
        <MapContainer
          center={[22.5937, 78.9629]}
          zoom={5}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Render City Markers */}
          {cities.map((city) => (
            <Marker key={city.name} position={city.coords} icon={createCityIcon(city.name)}>
              <Popup>
                <div className="font-sans">
                  <h4 className="font-bold text-sm text-teal-400">{city.name} Airport</h4>
                  <p className="text-xs text-slate-300 font-mono">Coordinates: {city.coords[0].toFixed(2)}, {city.coords[1].toFixed(2)}</p>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Render Flight Route Lines */}
          {TRACKED_ROUTES.map((routeConfig) => {
            const summary = routes.find((r) => r.route === routeConfig.code);
            const isSpike = summary ? summary.isSpike : false;
            const strokeColor = isSpike ? '#F43F5E' : '#14B8A6';

            return (
              <Polyline
                key={routeConfig.code}
                positions={[routeConfig.originCoords, routeConfig.destCoords]}
                pathOptions={{
                  color: strokeColor,
                  weight: isSpike ? 5 : 3,
                  opacity: isSpike ? 0.9 : 0.75,
                  dashArray: isSpike ? '8 6' : undefined,
                }}
              >
                <Popup>
                  <div className="space-y-2 p-1 font-sans">
                    <div className="flex items-center justify-between gap-3 border-b border-navy-700 pb-1">
                      <strong className="font-display font-bold text-sm text-white">{routeConfig.code}</strong>
                      {isSpike && (
                        <span className="px-2 py-0.5 rounded bg-coral-500 text-white font-mono text-[10px] font-bold">
                          SPIKE ALERT
                        </span>
                      )}
                    </div>
                    <div className="text-xs space-y-1 font-mono">
                      <p className="text-slate-300">Route: {routeConfig.originCity} ➔ {routeConfig.destCity}</p>
                      <p className="text-slate-300">Avg Economy Fare: <strong className="text-white">₹{summary?.currentAvgPrice.toLocaleString() || routeConfig.basePrice}</strong></p>
                      <p className="text-slate-300">Index Value: <strong className="text-teal-400">{summary?.indexValue.toFixed(1) || 100.0}</strong></p>
                      <p className={summary && summary.pctChange >= 0 ? 'text-coral-400' : 'text-teal-400'}>
                        Change: {summary ? (summary.pctChange >= 0 ? `+${summary.pctChange.toFixed(1)}%` : `${summary.pctChange.toFixed(1)}%`) : '0.0%'}
                      </p>
                    </div>
                  </div>
                </Popup>
              </Polyline>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};
