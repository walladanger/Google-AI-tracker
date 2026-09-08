import React from 'react';
import { 
  Sparkles, 
  Chrome, 
  Download, 
  Clock, 
  Play, 
  AlertTriangle, 
  ShieldAlert, 
  ExternalLink,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  MoreVertical,
  CheckCircle2
} from 'lucide-react';
import { SpaceQuota, NotificationAlert } from '../types';
import { formatRemainingTime } from '../utils/time';

interface ExtensionPreviewProps {
  spaces: SpaceQuota[];
  currentTime: number;
  onSimulateBurst: (spaceId: string) => void;
  onOpenTesterWithSpace: (spaceId: string) => void;
  onOpenExportExtension: () => void;
  onOpenFullDashboard: () => void;
  alerts: NotificationAlert[];
}

export const ExtensionPreview: React.FC<ExtensionPreviewProps> = ({
  spaces,
  currentTime,
  onSimulateBurst,
  onOpenTesterWithSpace,
  onOpenExportExtension,
  onOpenFullDashboard,
  alerts,
}) => {
  const unreadAlerts = alerts.filter(a => !a.read);

  return (
    <div className="py-6 px-4 max-w-5xl mx-auto">
      {/* Introduction banner */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 mb-8 text-center max-w-2xl mx-auto shadow-xl">
        <div className="inline-flex items-center gap-1.5 bg-purple-950/80 text-purple-300 border border-purple-800/80 text-xs px-3 py-1 rounded-full font-medium mb-3">
          <Chrome className="w-3.5 h-3.5" />
          <span>Chrome Extension (Manifest V3) Simulation</span>
        </div>
        <h2 className="text-xl font-bold text-white mb-2">
          Interactive Chrome Extension Toolbar Popup
        </h2>
        <p className="text-xs text-slate-400 mb-4 leading-relaxed">
          Below is a live, functional preview of the Gemini Quota Tracker popup as it appears in Google Chrome.
          It allows you to inspect real-time usage across AI Studio, Antigravity, Vertex AI, and multi-provider keys right from your browser toolbar.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onOpenExportExtension}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg shadow-purple-900/30 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Extension ZIP for Chrome</span>
          </button>

          <button
            onClick={onOpenFullDashboard}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-medium px-3.5 py-2 rounded-xl transition cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Back to Full Dashboard</span>
          </button>
        </div>
      </div>

      {/* Realistic Browser Window Frame */}
      <div className="bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden max-w-3xl mx-auto">
        {/* Browser Top Chrome Header */}
        <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-3 select-none">
          {/* Mac window dots */}
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
          </div>

          {/* Nav arrows & address bar */}
          <div className="flex-1 flex items-center gap-2 max-w-lg">
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
            <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
            <RefreshCw className="w-3 h-3 text-slate-500" />

            <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1 text-xs text-slate-400 flex items-center justify-between">
              <span className="truncate">https://ai.google.dev/gemini-api/docs/quota</span>
              <span className="text-[10px] text-emerald-400">🔒 Secure</span>
            </div>
          </div>

          {/* Extension icons on browser bar */}
          <div className="flex items-center gap-2">
            {/* Pinned Gemini Extension Icon */}
            <div className="flex items-center gap-1 bg-sky-950/80 border border-sky-600/70 p-1.5 rounded-lg shadow-sm">
              <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </div>
            <MoreVertical className="w-3.5 h-3.5 text-slate-500" />
          </div>
        </div>

        {/* Browser Page Body with the Extension Popup Dropdown */}
        <div className="bg-slate-950/90 p-6 min-h-[620px] flex justify-end relative bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
          {/* Extension Popup Dialog Frame (Standard 380px x 560px extension dimension) */}
          <div className="w-[380px] bg-slate-900 border-2 border-sky-500/40 rounded-2xl shadow-2xl shadow-sky-950/50 flex flex-col overflow-hidden text-slate-200">
            {/* Extension Popup Header */}
            <div className="p-3.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-purple-600 flex items-center justify-center shadow-sm">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white tracking-tight">Gemini Credit &amp; Quota Tracker</h3>
                  <p className="text-[10px] text-slate-400">Chrome Extension v1.0</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[10px] font-semibold text-emerald-400">Live</span>
              </div>
            </div>

            {/* Unread Alert Notification Banner if any */}
            {unreadAlerts.length > 0 && (
              <div className="bg-amber-950/70 border-b border-amber-800/80 px-3 py-2 flex items-center gap-2 text-xs text-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                <span className="text-[11px] truncate flex-1">
                  {unreadAlerts[0].message}
                </span>
              </div>
            )}

            {/* Scrollable list of Spaces */}
            <div className="p-3 overflow-y-auto max-h-[420px] space-y-2.5">
              {spaces.map((space) => {
                const creditLimit = space.creditLimit || 1;
                const creditPercent = Math.min(100, Math.round((space.creditUsed / creditLimit) * 100));
                const isWarn = creditPercent >= 80;
                const { formatted: renewalTimer } = formatRemainingTime(space.nextRenewalAt, currentTime);

                return (
                  <div 
                    key={space.id}
                    className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 transition hover:border-slate-700"
                  >
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <div className="min-w-0">
                        <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold block truncate">
                          {space.category}
                        </span>
                        <h4 className="text-xs font-bold text-white truncate" title={space.name}>
                          {space.name}
                        </h4>
                      </div>

                      <span className={`text-xs font-mono font-bold ${isWarn ? 'text-rose-400' : 'text-sky-400'}`}>
                        {creditPercent}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden my-1.5">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          creditPercent >= 90 ? 'bg-rose-500' : creditPercent >= 75 ? 'bg-amber-400' : 'bg-sky-500'
                        }`}
                        style={{ width: `${Math.max(3, creditPercent)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 mb-2">
                      <span>
                        {space.creditUnit === 'USD' ? `$${space.creditUsed.toFixed(2)}` : space.creditUsed.toLocaleString()}
                        {' / '}
                        {space.creditUnit === 'USD' ? `$${space.creditLimit.toFixed(2)}` : space.creditLimit.toLocaleString()} {space.creditUnit}
                      </span>
                      <span>RPM: {space.rpmUsed}/{space.rpmLimit}</span>
                    </div>

                    {/* Renewal Countdown and Quick Actions */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1 text-slate-400">
                        <Clock className="w-3 h-3 text-sky-400" />
                        <span>Renews: <strong className="text-sky-300 font-mono">{renewalTimer}</strong></span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onOpenTesterWithSpace(space.id)}
                          className="px-2 py-0.5 bg-sky-600 hover:bg-sky-500 text-white rounded font-medium transition cursor-pointer"
                        >
                          Ping
                        </button>
                        <button
                          onClick={() => onSimulateBurst(space.id)}
                          className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-medium border border-slate-700 transition cursor-pointer"
                        >
                          +Burst
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Extension Footer Button */}
            <div className="p-3 bg-slate-950/90 border-t border-slate-800 mt-auto">
              <button
                onClick={onOpenFullDashboard}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Full Web Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
