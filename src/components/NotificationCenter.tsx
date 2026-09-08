import React from 'react';
import { 
  X, 
  Bell, 
  BellOff, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Volume2, 
  VolumeX 
} from 'lucide-react';
import { NotificationAlert } from '../types';
import { NotificationService } from '../utils/notifications';
import { formatTimestamp } from '../utils/time';

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: NotificationAlert[];
  onClearAlerts: () => void;
  onMarkRead: (id: string) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  alerts,
  onClearAlerts,
  onMarkRead,
  soundEnabled,
  onToggleSound,
}) => {
  if (!isOpen) return null;

  const permission = NotificationService.getPermission();

  const handleRequestPermission = async () => {
    const ok = await NotificationService.requestPermission();
    if (ok) {
      NotificationService.sendDesktopNotification('Notifications Enabled', {
        body: 'You will receive real-time alerts when reaching 75%, 90%, 95%, or 100% of your Gemini limits.',
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-neutral-950/90 backdrop-blur-2xl border border-white/[0.08] w-full max-w-md h-[90vh] rounded-2xl shadow-2xl shadow-black/90 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-neutral-950/90 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/[0.08] border border-white/[0.12] flex items-center justify-center text-white">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight">Quota Alerts &amp; Notifications</h3>
              <p className="text-xs text-neutral-400">{alerts.length} total event notifications</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Permission Banner */}
        <div className="p-3.5 bg-neutral-900/60 border-b border-white/[0.08] flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            {permission === 'granted' ? (
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Desktop Alerts Active</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                <BellOff className="w-3.5 h-3.5" />
                <span>Desktop Alerts Blocked</span>
              </span>
            )}
          </div>

          {permission !== 'granted' && (
            <button
              onClick={handleRequestPermission}
              className="bg-white text-black hover:bg-neutral-200 text-[11px] font-semibold px-3 py-1 rounded-lg transition cursor-pointer shadow-sm"
            >
              Enable Desktop
            </button>
          )}
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {alerts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-neutral-500">
              <Bell className="w-10 h-10 mb-2 stroke-[1.5] text-neutral-600" />
              <p className="text-sm font-semibold text-neutral-300">No alerts yet</p>
              <p className="text-xs max-w-xs mt-1 text-neutral-500">
                Notifications will appear here and on your desktop whenever any space nears its RPM, TPM, or credit limits.
              </p>
            </div>
          ) : (
            alerts.map((alert) => {
              const isUrgent = alert.threshold >= 90;
              const isRenewal = alert.threshold === 0;

              return (
                <div
                  key={alert.id}
                  onClick={() => onMarkRead(alert.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    isRenewal
                      ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-200'
                      : isUrgent
                      ? 'bg-rose-950/30 border-rose-800/40 text-rose-200'
                      : 'bg-neutral-900/70 border-white/[0.06] text-neutral-200 hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-1.5">
                      {isRenewal ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : isUrgent ? (
                        <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-white truncate">{alert.spaceName}</span>
                    </div>

                    <span className="text-[10px] text-neutral-400 font-mono">
                      {formatTimestamp(alert.timestamp)}
                    </span>
                  </div>

                  <p className="text-xs opacity-90 leading-relaxed text-neutral-300">
                    {alert.message}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer controls */}
        <div className="p-4 bg-neutral-950/90 border-t border-white/[0.08] flex items-center justify-between">
          <button
            onClick={onToggleSound}
            className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-white" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Chimes On' : 'Chimes Muted'}</span>
          </button>

          {alerts.length > 0 && (
            <button
              onClick={onClearAlerts}
              className="flex items-center gap-1 text-xs text-neutral-400 hover:text-rose-400 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
