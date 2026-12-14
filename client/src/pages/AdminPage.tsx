import React, { useState, useEffect } from 'react';
import { Activity, RefreshCw, Zap, ShieldAlert, CheckCircle2, XCircle, Clock, Database, Play } from 'lucide-react';
import { ScrapeJobLog } from '../../../shared/types.js';

export const AdminPage: React.FC = () => {
  const [statusData, setStatusData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/scraper/status');
      const data = await res.json();
      setStatusData(data);
    } catch (err) {
      console.error('Failed to fetch scraper status:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleRunNow = async () => {
    setActionLoading(true);
    setActionMessage('Executing scrape cycle...');
    try {
      const res = await fetch('/api/scraper/run-now', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Scrape cycle could not complete');
      }
      setActionMessage(data.message || 'Scrape cycle completed successfully!');
      await fetchStatus();
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Error triggering scrape cycle.');
    } finally {
      setActionLoading(false);
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleTriggerSpike = async () => {
    setActionLoading(true);
    setActionMessage('Triggering price spike anomaly...');
    try {
      const res = await fetch('/api/scraper/trigger-spike', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ route: 'DEL-BOM' }),
      });
      const data = await res.json();
      setActionMessage(`Spike anomaly active on route ${data.spikedRoute}!`);
      fetchStatus();
    } catch (err) {
      setActionMessage('Error triggering spike.');
    } finally {
      setActionLoading(false);
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleClearSpike = async () => {
    setActionLoading(true);
    setActionMessage('Clearing spike anomaly...');
    try {
      await fetch('/api/scraper/clear-spike', { method: 'POST' });
      setActionMessage('Spike cleared! Normalized fares restored.');
      fetchStatus();
    } catch (err) {
      setActionMessage('Error clearing spike.');
    } finally {
      setActionLoading(false);
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-teal-400" />
            <span>Scraper Health & Admin Panel</span>
          </h2>
          <p className="text-xs text-slate-400">
            Monitor automated background job schedules, scraper logs, and trigger live hackathon demo actions
          </p>
        </div>

        {/* Live Status indicator */}
        <div className="px-3.5 py-1.5 rounded-full bg-navy-900 border border-teal-500/30 text-teal-400 text-xs font-mono font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
          <span>Cron Scheduler Active (Every 90s)</span>
        </div>
      </div>

      {/* Action Banner Message */}
      {actionMessage && (
        <div className="p-4 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-300 font-mono text-xs animate-slide-up flex items-center justify-between">
          <span>{actionMessage}</span>
          {actionLoading && <RefreshCw className="w-4 h-4 animate-spin text-teal-400" />}
        </div>
      )}

      {/* Demo Controls Box */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-navy-900 via-navy-850 to-navy-950 border border-navy-700 shadow-xl space-y-4">
        <h3 className="font-display font-bold text-lg text-white">Judge Demo Interactive Controls</h3>
        <p className="text-xs text-slate-400">
          Trigger on-demand scraping or simulate fare spike anomalies to demonstrate real-time WebSocket socket updates.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <button
            disabled={actionLoading}
            onClick={handleRunNow}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-navy-950 font-bold text-xs shadow-lg shadow-teal-500/20 transition-all active:scale-95 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>Run Scrape Cycle Now</span>
          </button>

          <button
            disabled={actionLoading}
            onClick={handleTriggerSpike}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-coral-500 hover:bg-coral-600 text-white font-bold text-xs shadow-lg shadow-coral-500/20 transition-all active:scale-95 disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            <span>Trigger Demo Price Spike (+35%)</span>
          </button>

          {statusData?.spikeState?.active && (
            <button
              disabled={actionLoading}
              onClick={handleClearSpike}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-slate-200 font-bold text-xs transition-all active:scale-95"
            >
              <RefreshCw className="w-4 h-4 text-teal-400" />
              <span>Clear Active Price Spike</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-800">
          <p className="text-xs text-slate-400 font-mono uppercase">Scraper Success Rate</p>
          <p className="font-display font-extrabold text-3xl text-teal-400 mt-2">
            {statusData?.successRate ?? 100}%
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {statusData?.successRuns ?? 0} / {statusData?.totalRuns ?? 0} cycles successful
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-800">
          <p className="text-xs text-slate-400 font-mono uppercase">Total Fare Points</p>
          <p className="font-display font-extrabold text-3xl text-white mt-2">
            {statusData?.totalRecords?.toLocaleString() ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Stored in SQLite dev.db</p>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-800">
          <p className="text-xs text-slate-400 font-mono uppercase">Last Execution</p>
          <p className="font-mono font-bold text-base text-slate-200 mt-2">
            {statusData?.lastRun ? new Date(statusData.lastRun).toLocaleTimeString() : 'No executions yet'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Scheduled every 90 seconds</p>
        </div>

        <div className="p-5 rounded-2xl bg-navy-900 border border-navy-800">
          <p className="text-xs text-slate-400 font-mono uppercase">Spike Anomaly Status</p>
          <p className={`font-mono font-bold text-base mt-2 ${statusData?.spikeState?.active ? 'text-coral-400' : 'text-teal-400'}`}>
            {statusData?.spikeState?.active ? `ACTIVE (${statusData.spikeState.route})` : 'NORMAL'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Spike threshold: +12%</p>
        </div>
      </div>

      {/* Scrape Job Log Table */}
      <div className="p-6 rounded-2xl bg-navy-900 border border-navy-800 shadow-xl space-y-4">
        <h3 className="font-display font-bold text-lg text-white">Scraper Execution Job Logs</h3>

        <div className="overflow-hidden rounded-xl border border-navy-800">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-navy-950 text-slate-400 font-mono uppercase text-[10px]">
              <tr>
                <th className="p-3">Job ID</th>
                <th className="p-3">Data Source</th>
                <th className="p-3">Execution Status</th>
                <th className="p-3">Records Fetched</th>
                <th className="p-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800 text-slate-300 font-mono">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">Loading job logs...</td>
                </tr>
              ) : (
                statusData?.logs?.map((log: ScrapeJobLog) => (
                  <tr key={log.id} className="hover:bg-navy-850">
                    <td className="p-3 text-slate-500">#{log.id}</td>
                    <td className="p-3 text-slate-200">{log.source}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.status === 'success'
                          ? 'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                          : 'bg-coral-500/10 text-coral-400 border border-coral-500/20'
                      }`}>
                        {log.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-slate-200">{log.recordsFetched} records</td>
                    <td className="p-3 text-slate-400">{new Date(log.runAt).toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
