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
    <div className="fixed inset-0 z-50 flex items-center justify-end p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-sky-400">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Quota Alerts &amp; Notifications</h3>
              <p className="text-xs text-slate-400">{alerts.length} total event notifications</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Permission Banner */}
        <div className="p-3 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            {permission === 'granted' ? (
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Desktop Alerts Active</span>
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-400 font-medium">
                <BellOff className="w-3.5 h-3.5" />
                <span>Desktop Alerts Blocked</span>
              </span>
            )}
          </div>

          {permission !== 'granted' && (
            <button
              onClick={handleRequestPermission}
              className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-semibold px-2.5 py-1 rounded-lg transition cursor-pointer"
            >
              Enable Desktop
            </button>
          )}
        </div>

        {/* Alerts List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {alerts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <Bell className="w-10 h-10 mb-2 stroke-[1.5] text-slate-600" />
              <p className="text-sm font-semibold text-slate-400">No alerts yet</p>
              <p className="text-xs max-w-xs mt-1">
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
                  className={`p-3 rounded-xl border transition cursor-pointer ${
                    isRenewal
                      ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-200'
                      : isUrgent
                      ? 'bg-rose-950/40 border-rose-800/70 text-rose-200'
                      : 'bg-slate-950/80 border-slate-800 text-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      {isRenewal ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : isUrgent ? (
                        <ShieldAlert className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      )}
                      <span className="text-xs font-bold truncate">{alert.spaceName}</span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-mono">
                      {formatTimestamp(alert.timestamp)}
                    </span>
                  </div>

                  <p className="text-xs opacity-90 leading-relaxed">
                    {alert.message}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Footer controls */}
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onToggleSound}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-sky-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Chimes On' : 'Chimes Muted'}</span>
          </button>

          {alerts.length > 0 && (
            <button
              onClick={onClearAlerts}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400 transition cursor-pointer"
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
