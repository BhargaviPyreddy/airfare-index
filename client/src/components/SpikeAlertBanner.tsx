import React from 'react';
import { AlertTriangle, X, Flame } from 'lucide-react';

interface SpikeAlertBannerProps {
  route?: string;
  message?: string;
  timestamp?: string;
  onDismiss?: () => void;
}

export const SpikeAlertBanner: React.FC<SpikeAlertBannerProps> = ({
  route,
  message,
  timestamp,
  onDismiss,
}) => {
  if (!route && !message) return null;

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-coral-900/80 via-coral-600/20 to-navy-900 border border-coral-500/50 p-4 shadow-xl shadow-coral-950/40 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-coral-500/20 text-coral-400 border border-coral-500/30 shrink-0 animate-bounce">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-coral-500 text-white font-mono text-[11px] font-bold uppercase tracking-wider">
                PRICE ANOMALY ALERT
              </span>
              {route && (
                <span className="font-mono text-sm font-bold text-coral-300">
                  Route: {route}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-200 mt-1 font-medium leading-relaxed">
              {message || `Sudden fare surge (>25%) detected on route ${route}. Index algorithm triggered spike classification.`}
            </p>
            {timestamp && (
              <p className="text-[10px] text-coral-300/80 font-mono mt-0.5">
                Triggered at {new Date(timestamp).toLocaleTimeString()}
              </p>
            )}
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-coral-500/20 transition-all shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
