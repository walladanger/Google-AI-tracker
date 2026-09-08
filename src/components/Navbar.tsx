import React from 'react';
import { 
  Sparkles, 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Download, 
  Chrome, 
  Laptop, 
  LayoutDashboard, 
  Play, 
  Plus, 
  RotateCcw
} from 'lucide-react';
import { ViewMode } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { NotificationService } from '../utils/notifications';

interface NavbarProps {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  unreadCount: number;
  onOpenNotifications: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenTester: () => void;
  onOpenAddSpace: () => void;
  onOpenExportExtension: () => void;
  onResetAll: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  setViewMode,
  unreadCount,
  onOpenNotifications,
  soundEnabled,
  onToggleSound,
  onOpenTester,
  onOpenAddSpace,
  onOpenExportExtension,
  onResetAll,
}) => {
  const { isInstallable, install } = usePWAInstall();
  const notificationPermission = NotificationService.getPermission();

  const handleEnableDesktopNotifications = async () => {
    const granted = await NotificationService.requestPermission();
    if (granted) {
      NotificationService.sendDesktopNotification('Gemini Quota Tracker', {
        body: 'Desktop notifications are now enabled! You will be alerted when approaching limits.',
      });
    }
  };

  return (
    <header className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 via-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-sky-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-sky-400" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-slate-950"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">Gemini Tracker</h1>
              <span className="text-[11px] font-medium bg-sky-950 text-sky-400 border border-sky-800/60 px-2 py-0.5 rounded-full">
                Multi-Space &amp; API
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Real-time credits, renewal countdowns &amp; usage limits</p>
          </div>
        </div>

        {/* View Mode Switcher (Pill tabs) */}
        <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800">
          <button
            id="view-dashboard-tab"
            onClick={() => setViewMode('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'dashboard'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            id="view-taskbar-tab"
            onClick={() => setViewMode('taskbar-widget')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'taskbar-widget'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Taskbar Mode</span>
          </button>

          <button
            id="view-extension-tab"
            onClick={() => setViewMode('extension-popup')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'extension-popup'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Chrome className="w-3.5 h-3.5" />
            <span>Extension Mode</span>
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Live Inference / Ping Tester */}
          <button
            id="open-inference-tester-btn"
            onClick={onOpenTester}
            className="flex items-center gap-1.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md shadow-sky-900/30 transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Test Inference</span>
          </button>

          {/* Add Space / Provider */}
          <button
            id="add-space-btn"
            onClick={onOpenAddSpace}
            className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Add Custom Provider or Quota Space"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Add Space</span>
          </button>

          {/* Export Chrome Extension */}
          <button
            id="export-extension-btn"
            onClick={onOpenExportExtension}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Export as installable Chrome Extension"
          >
            <Chrome className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden xl:inline">Export Extension</span>
          </button>

          {/* Download Project ZIP */}
          <a
            id="download-project-zip-btn"
            href="/api/download-zip"
            download="gemini-quota-tracker.zip"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-sky-500/30 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Download complete project source code as a ZIP file"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden lg:inline">Download ZIP</span>
          </a>

          {/* Install as PWA to Taskbar/Desktop if available */}
          {isInstallable && (
            <button
              id="pwa-install-header-btn"
              onClick={install}
              className="flex items-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
              title="Install App to your Desktop Taskbar"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Install to Taskbar</span>
            </button>
          )}

          {/* Desktop Notifications Permission Toggle */}
          {notificationPermission !== 'granted' ? (
            <button
              id="enable-notifications-btn"
              onClick={handleEnableDesktopNotifications}
              className="p-1.5 rounded-lg bg-slate-800 text-amber-400 border border-amber-500/40 hover:bg-slate-700 transition cursor-pointer"
              title="Enable native desktop notifications"
            >
              <BellOff className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="notifications-bell-btn"
              onClick={onOpenNotifications}
              className="relative p-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition cursor-pointer"
              title="View notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Sound alert toggle */}
          <button
            id="toggle-sound-btn"
            onClick={onToggleSound}
            className={`p-1.5 rounded-lg border transition cursor-pointer ${
              soundEnabled
                ? 'bg-slate-800 text-sky-400 border-sky-800'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title={soundEnabled ? 'Audio alerts enabled' : 'Audio alerts muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Reset benchmarks */}
          <button
            id="reset-benchmarks-btn"
            onClick={() => {
              if (window.confirm('Reset all space meters and demo quotas back to factory defaults?')) {
                onResetAll();
              }
            }}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700 transition cursor-pointer"
            title="Reset all quotas to default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
