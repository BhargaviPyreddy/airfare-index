import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { exportFaresToCSV, exportIndexSummaryToCSV } from '../utils/exportCsv.js';
import { Download, Search, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
export const DataTablePage = ({ routes }) => {
    const [fares, setFares] = useState([]);
    const [loading, setLoading] = useState(true);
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
        }
        catch (err) {
            console.error('Failed to fetch fare records:', err);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchFares();
    }, [page, selectedRoute, selectedAirline, selectedClass]);
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        fetchFares();
    };
    return (_jsxs("div", { className: "p-4 lg:p-8 space-y-6 animate-fade-in max-w-7xl mx-auto", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("h2", { className: "font-display font-bold text-2xl text-white", children: "Raw Fare Evidence Database" }), _jsx("p", { className: "text-xs text-slate-400", children: "Granular timestamped log of scraped multi-carrier domestic airfare points" })] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsxs("button", { onClick: () => exportIndexSummaryToCSV(routes), className: "flex items-center gap-2 px-3.5 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-xs font-semibold text-slate-200 transition-all active:scale-95", children: [_jsx(FileSpreadsheet, { className: "w-4 h-4 text-teal-400" }), _jsx("span", { children: "Export Index Report CSV" })] }), _jsxs("button", { onClick: () => exportFaresToCSV(fares), className: "flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs shadow-lg shadow-teal-500/20 transition-all active:scale-95", children: [_jsx(Download, { className: "w-4 h-4" }), _jsx("span", { children: "Export Raw Fares CSV" })] })] })] }), _jsxs("form", { onSubmit: handleSearchSubmit, className: "p-4 rounded-2xl bg-navy-900 border border-navy-800 flex flex-wrap items-center gap-3", children: [_jsxs("div", { className: "relative flex-1 min-w-[200px]", children: [_jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-2.5" }), _jsx("input", { type: "text", placeholder: "Search airline, route, or city...", value: search, onChange: (e) => setSearch(e.target.value), className: "w-full pl-9 pr-4 py-1.5 bg-navy-950 border border-navy-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-teal-500" })] }), _jsxs("select", { value: selectedRoute, onChange: (e) => { setSelectedRoute(e.target.value); setPage(1); }, className: "bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none", children: [_jsx("option", { value: "", children: "All Corridors" }), routes.map((r) => (_jsx("option", { value: r.route, children: r.route }, r.route)))] }), _jsxs("select", { value: selectedAirline, onChange: (e) => { setSelectedAirline(e.target.value); setPage(1); }, className: "bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none", children: [_jsx("option", { value: "", children: "All Carriers" }), _jsx("option", { value: "IndiGo", children: "IndiGo" }), _jsx("option", { value: "Air India", children: "Air India" }), _jsx("option", { value: "Vistara", children: "Vistara" }), _jsx("option", { value: "SpiceJet", children: "SpiceJet" }), _jsx("option", { value: "Akasa Air", children: "Akasa Air" })] }), _jsxs("select", { value: selectedClass, onChange: (e) => { setSelectedClass(e.target.value); setPage(1); }, className: "bg-navy-950 border border-navy-700 text-xs text-slate-200 rounded-xl px-3 py-1.5 focus:outline-none", children: [_jsx("option", { value: "", children: "All Classes" }), _jsx("option", { value: "Economy", children: "Economy" }), _jsx("option", { value: "Business", children: "Business" })] }), _jsx("button", { type: "submit", className: "px-4 py-1.5 bg-teal-500/20 text-teal-400 border border-teal-500/30 rounded-xl text-xs font-semibold hover:bg-teal-500/30", children: "Apply Filters" })] }), _jsxs("div", { className: "rounded-2xl bg-navy-900 border border-navy-800 overflow-hidden shadow-xl", children: [_jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full text-left text-xs font-sans", children: [_jsx("thead", { className: "bg-navy-950 text-slate-400 font-mono uppercase text-[10px] border-b border-navy-800", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3.5", children: "Record ID" }), _jsx("th", { className: "p-3.5", children: "Corridor Route" }), _jsx("th", { className: "p-3.5", children: "Origin / Destination" }), _jsx("th", { className: "p-3.5", children: "Airline Carrier" }), _jsx("th", { className: "p-3.5", children: "Cabin Class" }), _jsx("th", { className: "p-3.5", children: "Scraped Price" }), _jsx("th", { className: "p-3.5", children: "Scrape Source" }), _jsx("th", { className: "p-3.5", children: "Timestamp" })] }) }), _jsx("tbody", { className: "divide-y divide-navy-800/60 text-slate-300", children: loading ? (_jsx("tr", { children: _jsx("td", { colSpan: 8, className: "p-8 text-center text-slate-400 font-mono", children: "Fetching raw scraped records from dev.db..." }) })) : fares.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 8, className: "p-8 text-center text-slate-400 font-mono", children: "No matching fare records found." }) })) : (fares.map((f) => (_jsxs("tr", { className: "hover:bg-navy-850/60 transition-colors", children: [_jsxs("td", { className: "p-3.5 font-mono text-slate-500", children: ["#", f.id] }), _jsx("td", { className: "p-3.5 font-bold text-white font-display", children: f.route }), _jsxs("td", { className: "p-3.5 text-slate-400", children: [f.origin, " \u2794 ", f.destination] }), _jsx("td", { className: "p-3.5 font-semibold text-slate-200", children: f.airline }), _jsx("td", { className: "p-3.5", children: _jsx("span", { className: `px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${f.travelClass === 'Business'
                                                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                                        : 'bg-teal-500/10 text-teal-400 border border-teal-500/20'}`, children: f.travelClass }) }), _jsxs("td", { className: "p-3.5 font-mono font-bold text-teal-400", children: ["\u20B9", f.price.toLocaleString()] }), _jsx("td", { className: "p-3.5 font-mono text-slate-400", children: f.source }), _jsx("td", { className: "p-3.5 font-mono text-slate-400", children: new Date(f.scrapedAt).toLocaleTimeString() })] }, f.id)))) })] }) }), _jsxs("div", { className: "p-4 bg-navy-950 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400 font-mono", children: [_jsxs("span", { children: ["Showing ", fares.length, " of ", totalRecords, " total fare records"] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("button", { disabled: page <= 1, onClick: () => setPage(page - 1), className: "p-1.5 rounded-lg bg-navy-900 border border-navy-700 disabled:opacity-40 hover:bg-navy-800", children: _jsx(ChevronLeft, { className: "w-4 h-4" }) }), _jsxs("span", { children: ["Page ", page, " of ", totalPages] }), _jsx("button", { disabled: page >= totalPages, onClick: () => setPage(page + 1), className: "p-1.5 rounded-lg bg-navy-900 border border-navy-700 disabled:opacity-40 hover:bg-navy-800", children: _jsx(ChevronRight, { className: "w-4 h-4" }) })] })] })] })] }));
};
