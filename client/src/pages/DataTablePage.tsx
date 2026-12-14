import React, { useState, useEffect } from 'react';
import { FareRecord, RouteSummary } from '../../../shared/types.js';
import { exportFaresToCSV, exportIndexSummaryToCSV } from '../utils/exportCsv.js';
import { Download, Search, Filter, RefreshCw, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';

interface DataTablePageProps {
  routes: RouteSummary[];
}

export const DataTablePage: React.FC<DataTablePageProps> = ({ routes }) => {
  const [fares, setFares] = useState<FareRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState('');
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedAirline, setSelectedAirline] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  const fetchFares = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: '20',
        ...(search && { search }),
        ...(selectedRoute && { route: selectedRoute }),
        ...(selectedAirline && { airline: selectedAirline }),
        ...(selectedClass && { travelClass: selectedClass }),
      });

      const res = await fetch(`/api/fares?${query.toString()}`);
      const data = await res.json();
      setFares(data.records);
      setTotalPages(data.totalPages);
      setTotalRecords(data.total);
    } catch (err) {
      console.error('Failed to fetch fare records:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFares();
  }, [page, selectedRoute, selectedAirline, selectedClass]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchFares();
  };

  return (
    <div className="p-4 lg:p-8 space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white">Raw Fare Evidence Database</h2>
          <p className="text-xs text-slate-400">
            Granular timestamped log of scraped multi-carrier domestic airfare points
          </p>
        </div>

        {/* Action Export Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => exportIndexSummaryToCSV(routes)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-xs font-semibold text-slate-200 transition-all active:scale-95"
          >
            <FileSpreadsheet className="w-4 h-4 text-teal-400" />
            <span>Export Index Report CSV</span>
          </button>

          <button
            onClick={() => exportFaresToCSV(fares)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs shadow-lg shadow-teal-500/20 transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>Export Raw Fares CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <form onSubmit={handleSearchSubmit} className="p-4 rounded-2xl bg-navy-900 border border-navy-800 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search airline, route, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-teal-500"
          />
        </div>

        {/* Route Filter */}
        <select
          value={selectedRoute}
          onChange={(e) => { setSelectedRoute(e.target.value); setPage(1); }}
          className="bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
        >
          <option value="">All Corridors</option>
          {routes.map((r) => (
            <option key={r.route} value={r.route}>{r.route}</option>
          ))}
        </select>

        {/* Airline Filter */}
        <select
          value={selectedAirline}
          onChange={(e) => { setSelectedAirline(e.target.value); setPage(1); }}
          className="bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
        >
          <option value="">All Carriers</option>
          <option value="IndiGo">IndiGo</option>
          <option value="Air India">Air India</option>
          <option value="Vistara">Vistara</option>
          <option value="SpiceJet">SpiceJet</option>
          <option value="Akasa Air">Akasa Air</option>
        </select>

        {/* Class Filter */}
        <select
          value={selectedClass}
          onChange={(e) => { setSelectedClass(e.target.value); setPage(1); }}
          className="bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
        >
          <option value="">All Classes</option>
          <option value="Economy">Economy</option>
          <option value="Business">Business</option>
        </select>

        <button
          type="submit"
          className="px-4 py-1.5 bg-teal-500/20 text-teal-400 border border-teal-500/30 rounded-xl text-xs font-semibold hover:bg-teal-500/30"
        >
          Apply Filters
        </button>
      </form>

      {/* Table Box */}
      <div className="rounded-2xl bg-navy-900 border border-navy-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-navy-950 text-slate-400 font-mono uppercase text-[10px] border-b border-navy-800">
              <tr>
                <th className="p-3.5">Record ID</th>
                <th className="p-3.5">Corridor Route</th>
                <th className="p-3.5">Origin / Destination</th>
                <th className="p-3.5">Airline Carrier</th>
                <th className="p-3.5">Cabin Class</th>
                <th className="p-3.5">Scraped Price</th>
                <th className="p-3.5">Scrape Source</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-mono">
                    Fetching raw scraped records from dev.db...
                  </td>
                </tr>
              ) : fares.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-mono">
                    No matching fare records found.
                  </td>
                </tr>
              ) : (
                fares.map((f) => (
                  <tr key={f.id} className="hover:bg-navy-850/60 transition-colors">
                    <td className="p-3.5 font-mono text-slate-500">#{f.id}</td>
                    <td className="p-3.5 font-bold text-white font-display">{f.route}</td>
                    <td className="p-3.5 text-slate-400">{f.origin} ➔ {f.destination}</td>
                    <td className="p-3.5 font-semibold text-slate-200">{f.airline}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                        f.travelClass === 'Business'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                      }`}>
                        {f.travelClass}
                      </span>
                    </td>
                    <td className="p-3.5 font-mono font-bold text-teal-400">₹{f.price.toLocaleString()}</td>
                    <td className="p-3.5 font-mono text-slate-400">{f.source}</td>
                    <td className="p-3.5 font-mono text-slate-400">{new Date(f.scrapedAt).toLocaleTimeString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="p-4 bg-navy-950 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Showing {fares.length} of {totalRecords} total fare records</span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-1.5 rounded-lg bg-navy-900 border border-navy-700 disabled:opacity-40 hover:bg-navy-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span>Page {page} of {totalPages}</span>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="p-1.5 rounded-lg bg-navy-900 border border-navy-700 disabled:opacity-40 hover:bg-navy-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
