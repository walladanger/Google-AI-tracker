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
  RotateCcw,
  Settings,
  FileText
} from 'lucide-react';
import { ViewMode, ColorSchemePreset } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { NotificationService } from '../utils/notifications';
import { THEME_PRESETS } from '../utils/theme';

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
  onOpenSettings: () => void;
  onResetAll: () => void;
  colorScheme: ColorSchemePreset;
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
  onOpenSettings,
  onResetAll,
  colorScheme,
}) => {
  const { isInstallable, install } = usePWAInstall();
  const notificationPermission = NotificationService.getPermission();
  const theme = THEME_PRESETS[colorScheme] || THEME_PRESETS['vercel-noir'];

  const handleEnableDesktopNotifications = async () => {
    const granted = await NotificationService.requestPermission();
    if (granted) {
      NotificationService.sendDesktopNotification('Gemini Quota Tracker', {
        body: 'Desktop notifications are now enabled! You will be alerted when approaching limits.',
      });
    }
  };

  return (
    <header className="bg-black/75 backdrop-blur-xl border-b border-white/[0.08] sticky top-0 z-40 px-4 lg:px-6 py-3 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-white/20 via-white/10 to-transparent p-0.5 shadow-lg border border-white/10">
            <div className="w-full h-full bg-black/80 rounded-[10px] flex items-center justify-center backdrop-blur-sm">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-black"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white tracking-tight">Gemini Tracker</h1>
              <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border ${theme.colors.badgeBg} ${theme.colors.badgeBorder} ${theme.colors.badgeText}`}>
                {theme.name}
              </span>
            </div>
            <p className="text-xs text-neutral-400 hidden sm:block">Real-time credits, renewal countdowns &amp; usage limits</p>
          </div>
        </div>

        {/* View Mode Switcher (Pill tabs) */}
        <div className="flex items-center bg-white/[0.04] p-1 rounded-xl border border-white/[0.08] backdrop-blur-md">
          <button
            id="view-dashboard-tab"
            onClick={() => setViewMode('dashboard')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === 'dashboard'
                ? 'bg-white text-black shadow-md font-semibold'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Dashboard</span>
          </button>

          <button
            id="view-taskbar-tab"
            onClick={() => setViewMode('taskbar-widget')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === 'taskbar-widget'
                ? 'bg-neutral-800 text-white border border-white/20 shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Taskbar Mode</span>
          </button>

          <button
            id="view-extension-tab"
            onClick={() => setViewMode('extension-popup')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              viewMode === 'extension-popup'
                ? 'bg-neutral-800 text-white border border-white/20 shadow-sm'
                : 'text-neutral-400 hover:text-white'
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
            className="flex items-center gap-1.5 bg-white text-black hover:bg-neutral-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Test Inference</span>
          </button>

          {/* Add Space / Provider */}
          <button
            id="add-space-btn"
            onClick={onOpenAddSpace}
            className="flex items-center gap-1 bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 border border-white/[0.08] px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Add Custom Provider or Quota Space"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Add Space</span>
          </button>

          {/* Export Chrome Extension */}
          <button
            id="export-extension-btn"
            onClick={onOpenExportExtension}
            className="flex items-center gap-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-amber-300 border border-amber-500/20 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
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
            className="flex items-center gap-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 border border-white/[0.08] px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Download complete project source code as a ZIP file"
          >
            <Download className="w-3.5 h-3.5 text-neutral-300" />
            <span className="hidden lg:inline">Download ZIP</span>
          </a>

          {/* Download Launch Audit & Production Readiness Report */}
          <a
            id="download-audit-report-btn"
            href="/api/download-audit-report"
            download="gemini-tracker-launch-audit-report.txt"
            className="flex items-center gap-1.5 bg-white/[0.06] hover:bg-white/[0.12] text-emerald-300 border border-emerald-500/20 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
            title="Download Launch Risk Audit & Production Readiness Report as a text file"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden xl:inline">Audit Report (.txt)</span>
          </a>

          {/* Install as PWA to Taskbar/Desktop if available */}
          {isInstallable && (
            <button
              id="pwa-install-header-btn"
              onClick={install}
              className="flex items-center gap-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer"
              title="Install App to your Desktop Taskbar"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Install to Taskbar</span>
            </button>
          )}

          {/* App Settings button (Preset selection) */}
          <button
            id="open-settings-btn"
            onClick={onOpenSettings}
            className="p-1.5 rounded-lg bg-white/[0.06] text-neutral-300 hover:text-white border border-white/[0.08] hover:bg-white/[0.12] transition cursor-pointer group"
            title="Open App Settings & Color Scheme Presets"
          >
            <Settings className="w-4 h-4 transition-transform duration-500 group-hover:rotate-90" />
          </button>

          {/* Desktop Notifications Permission Toggle */}
          {notificationPermission !== 'granted' ? (
            <button
              id="enable-notifications-btn"
              onClick={handleEnableDesktopNotifications}
              className="p-1.5 rounded-lg bg-white/[0.06] text-amber-400 border border-amber-500/30 hover:bg-white/[0.12] transition cursor-pointer"
              title="Enable native desktop notifications"
            >
              <BellOff className="w-4 h-4" />
            </button>
          ) : (
            <button
              id="notifications-bell-btn"
              onClick={onOpenNotifications}
              className="relative p-1.5 rounded-lg bg-white/[0.06] text-neutral-300 border border-white/[0.08] hover:bg-white/[0.12] transition cursor-pointer"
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
                ? 'bg-white/[0.08] text-white border-white/20'
                : 'bg-black/60 text-neutral-500 border-white/[0.06]'
            }`}
            title={soundEnabled ? 'Audio alerts enabled' : 'Audio alerts muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Reset benchmarks with spinning icon animation */}
          <button
            id="reset-benchmarks-btn"
            onClick={() => {
              if (window.confirm('Reset all space meters and demo quotas back to factory defaults?')) {
                onResetAll();
              }
            }}
            className="p-1.5 rounded-lg bg-white/[0.06] text-neutral-400 hover:text-white border border-white/[0.08] hover:bg-white/[0.12] transition cursor-pointer group"
            title="Reset all quotas to default"
          >
            <RotateCcw className="w-4 h-4 transition-transform duration-500 group-hover:-rotate-180" />
          </button>
        </div>
      </div>
    </header>
  );
};
