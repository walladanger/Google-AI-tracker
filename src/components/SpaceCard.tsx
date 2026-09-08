import React, { useState } from 'react';
import { 
  Clock, 
  Zap, 
  RotateCcw, 
  Trash2, 
  Play, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert,
  Sliders
} from 'lucide-react';
import { SpaceQuota } from '../types';
import { formatRemainingTime } from '../utils/time';

interface SpaceCardProps {
  space: SpaceQuota;
  currentTime: number;
  onSimulateBurst: (spaceId: string) => void;
  onResetMeters: (spaceId: string) => void;
  onOpenTesterWithSpace: (spaceId: string) => void;
  onDeleteSpace?: (spaceId: string) => void;
}

export const SpaceCard: React.FC<SpaceCardProps> = ({
  space,
  currentTime,
  onSimulateBurst,
  onResetMeters,
  onOpenTesterWithSpace,
  onDeleteSpace,
}) => {
  const [isResetting, setIsResetting] = useState(false);
  const { formatted: renewalCountdown, totalSeconds, isPast } = formatRemainingTime(space.nextRenewalAt, currentTime);

  const handleResetClick = () => {
    setIsResetting(true);
    onResetMeters(space.id);
    setTimeout(() => setIsResetting(false), 600);
  };

  // Calculate percentages
  const creditLimit = space.creditLimit || 1;
  const creditPercent = Math.min(100, Math.round((space.creditUsed / creditLimit) * 100));
  const rpmPercent = Math.min(100, Math.round((space.rpmUsed / (space.rpmLimit || 1)) * 100));
  const tpmPercent = Math.min(100, Math.round((space.tpmUsed / (space.tpmLimit || 1)) * 100));
  const rpdPercent = Math.min(100, Math.round((space.rpdUsed / (space.rpdLimit || 1)) * 100));

  // Determine alert status
  const isCritical = creditPercent >= 90 || rpmPercent >= 90 || tpmPercent >= 90;
  const isWarning = !isCritical && (creditPercent >= 75 || rpmPercent >= 75 || tpmPercent >= 75);

  const getStatusColor = () => {
    if (isCritical) return 'border-rose-500/50 shadow-rose-950/20';
    if (isWarning) return 'border-amber-500/40 shadow-amber-950/20';
    return 'border-white/[0.08] hover:border-white/[0.18]';
  };

  const getGaugeColor = () => {
    if (isCritical) return 'from-rose-500 to-red-600';
    if (isWarning) return 'from-amber-400 to-orange-500';
    return 'from-sky-400 via-indigo-500 to-purple-500';
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
    if (num >= 1_000) return `${(num / 1_000).toFixed(0)}k`;
    return num.toLocaleString();
  };

  return (
    <div 
      id={`space-card-${space.id}`}
      className={`bg-neutral-950/70 backdrop-blur-xl rounded-2xl border p-5 transition-all duration-300 shadow-2xl shadow-black/80 flex flex-col justify-between hover:border-white/[0.18] hover:bg-neutral-900/80 group ${getStatusColor()}`}
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 bg-neutral-900 px-2 py-0.5 rounded-md border border-neutral-800">
                {space.category}
              </span>
              <span className="text-[11px] font-medium text-neutral-300 bg-neutral-800/80 px-2 py-0.5 rounded-md border border-white/[0.08]">
                {space.tier}
              </span>
            </div>
            <h3 className="text-base font-bold text-white tracking-tight truncate" title={space.name}>
              {space.name}
            </h3>
            <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
              {space.description}
            </p>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isCritical ? (
              <span className="flex items-center gap-1 text-[11px] font-bold text-rose-400 bg-rose-950/80 border border-rose-800 px-2 py-1 rounded-full animate-pulse">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Nearing Limit</span>
              </span>
            ) : isWarning ? (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-950/80 border border-amber-800 px-2 py-1 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Caution</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Healthy</span>
              </span>
            )}
          </div>
        </div>

        {/* Primary Usage Gauge & Numerical Display */}
        <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800/80 mb-4">
          <div className="flex items-end justify-between mb-2">
            <div>
              <span className="text-xs text-slate-400 uppercase font-medium">Credits / Allowance</span>
              <div className="text-xl font-extrabold text-white tracking-tight flex items-baseline gap-1.5">
                <span>{space.creditUnit === 'USD' ? `$${space.creditUsed.toFixed(2)}` : space.creditUsed.toLocaleString()}</span>
                <span className="text-xs text-slate-500 font-normal">
                  / {space.creditUnit === 'USD' ? `$${space.creditLimit.toFixed(2)}` : `${space.creditLimit.toLocaleString()} ${space.creditUnit}`}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 font-medium">Used</span>
              <div className={`text-xl font-extrabold tracking-tight ${
                isCritical ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-sky-400'
              }`}>
                {creditPercent}%
              </div>
            </div>
          </div>

          {/* Progress Bar with rounded mathematical styling */}
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5">
            <div 
              className={`h-full rounded-full bg-gradient-to-r transition-all duration-500 ${getGaugeColor()}`}
              style={{ width: `${Math.max(2, creditPercent)}%` }}
            />
          </div>

          {/* Remaining balance preview */}
          <div className="flex justify-between items-center mt-2 text-[11px] text-slate-400">
            <span>
              Remaining: <strong className="text-slate-200">
                {space.creditUnit === 'USD'
                  ? `$${Math.max(0, space.creditLimit - space.creditUsed).toFixed(2)}`
                  : `${Math.max(0, space.creditLimit - space.creditUsed).toLocaleString()} ${space.creditUnit}`}
              </strong>
            </span>
            <span className="text-slate-500">
              Thresholds: {space.alertThresholds.join('%, ')}%
            </span>
          </div>
        </div>

        {/* Rate Limits Grid (RPM, TPM, RPD) */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {/* RPM */}
          <div className="bg-slate-950/50 rounded-lg p-2.5 border border-slate-800/60">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>RPM</span>
              <span className="text-slate-300 font-semibold">{space.rpmUsed}/{space.rpmLimit}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${rpmPercent >= 90 ? 'bg-rose-500' : rpmPercent >= 75 ? 'bg-amber-400' : 'bg-sky-400'}`}
                style={{ width: `${Math.max(2, rpmPercent)}%` }}
              />
            </div>
          </div>

          {/* TPM */}
          <div className="bg-slate-950/50 rounded-lg p-2.5 border border-slate-800/60">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>TPM</span>
              <span className="text-slate-300 font-semibold">{formatLargeNumber(space.tpmUsed)}/{formatLargeNumber(space.tpmLimit)}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${tpmPercent >= 90 ? 'bg-rose-500' : tpmPercent >= 75 ? 'bg-amber-400' : 'bg-indigo-400'}`}
                style={{ width: `${Math.max(2, tpmPercent)}%` }}
              />
            </div>
          </div>

          {/* RPD */}
          <div className="bg-slate-950/50 rounded-lg p-2.5 border border-slate-800/60">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>RPD</span>
              <span className="text-slate-300 font-semibold">{formatLargeNumber(space.rpdUsed)}/{formatLargeNumber(space.rpdLimit)}</span>
            </div>
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${rpdPercent >= 90 ? 'bg-rose-500' : rpdPercent >= 75 ? 'bg-amber-400' : 'bg-purple-400'}`}
                style={{ width: `${Math.max(2, rpdPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Renewal Countdown Box */}
        <div className="flex items-center justify-between bg-slate-950/90 rounded-xl p-3 border border-slate-800 mb-4">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-lg ${totalSeconds <= 300 ? 'bg-amber-950/70 text-amber-400' : 'bg-slate-800 text-sky-400'}`}>
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400">Renewal Cycle</div>
              <div className="text-xs text-slate-300">
                {space.renewalPeriod === 'daily-utc' && 'Daily at 00:00 UTC'}
                {space.renewalPeriod === 'hourly' && 'Hourly interval'}
                {space.renewalPeriod === 'monthly' && `Monthly (Day ${space.renewalDayOfMonth || 1})`}
                {space.renewalPeriod === 'rolling-window' && `Rolling ${space.renewalWindowMinutes || 60}m window`}
                {space.renewalPeriod === 'custom-minutes' && `Custom (${space.renewalWindowMinutes}m)`}
              </div>
            </div>
          </div>

          {/* Countdown Clock Display */}
          <div className="text-right">
            <span className="text-[10px] uppercase font-semibold text-slate-400">Resets in</span>
            <div className="text-sm font-mono font-bold text-sky-300 tracking-wider">
              {renewalCountdown}
            </div>
          </div>
        </div>
      </div>

      {/* Card Action Controls */}
      <div className="pt-3.5 border-t border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {/* Test button */}
          <button
            id={`test-inference-btn-${space.id}`}
            onClick={() => onOpenTesterWithSpace(space.id)}
            className="flex items-center gap-1.5 bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all cursor-pointer"
            title="Open live test & rate limit inspector"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{space.provider === 'anthropic' ? 'Probe / Test' : space.creditUnit === 'msgs' ? 'Window Log' : 'Test'}</span>
          </button>

          {/* Quick Increment or Burst button */}
          {space.creditUnit === 'msgs' ? (
            <button
              id={`log-prompt-btn-${space.id}`}
              onClick={() => onSimulateBurst(space.id)}
              className="flex items-center gap-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer shadow-sm"
              title="Click when you prompt in web chat to record usage in your rolling window"
            >
              <TrendingUp className="w-3 h-3 text-purple-300" />
              <span>+1 Prompt</span>
            </button>
          ) : (
            <button
              id={`simulate-burst-btn-${space.id}`}
              onClick={() => onSimulateBurst(space.id)}
              className="flex items-center gap-1 bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 border border-white/[0.08] px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer group"
              title="Simulate burst traffic (+3 requests, tokens) to test alert triggers"
            >
              <TrendingUp className="w-3 h-3 text-amber-400 group-hover:scale-110 transition-transform" />
              <span>Burst +3</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {/* Reset meters with spinning icon animation */}
          <button
            id={`reset-meter-btn-${space.id}`}
            onClick={handleResetClick}
            className="p-1.5 text-neutral-400 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] rounded-lg border border-white/[0.08] transition cursor-pointer group"
            title="Reset used meters for this space"
          >
            <RotateCcw className={`w-3.5 h-3.5 transition-transform duration-500 ${isResetting ? 'animate-spin text-white' : 'group-hover:-rotate-180'}`} />
          </button>

          {/* Delete button if custom */}
          {space.isCustom && onDeleteSpace && (
            <button
              id={`delete-space-btn-${space.id}`}
              onClick={() => onDeleteSpace(space.id)}
              className="p-1.5 text-neutral-400 hover:text-rose-400 bg-white/[0.06] hover:bg-rose-950/40 rounded-lg border border-white/[0.08] hover:border-rose-800/40 transition cursor-pointer"
              title="Remove custom space"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
