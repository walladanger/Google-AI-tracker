import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  TrendingUp, 
  Layers, 
  Play, 
  Plus, 
  RotateCcw, 
  ExternalLink,
  Laptop,
  Chrome,
  Filter,
  Activity,
  Zap,
  Terminal,
  FileCode
} from 'lucide-react';
import { ViewMode, SpaceCategory } from './types';
import { useQuotaStore } from './hooks/useQuotaStore';
import { Navbar } from './components/Navbar';
import { SpaceCard } from './components/SpaceCard';
import { TaskbarWidget } from './components/TaskbarWidget';
import { ExtensionPreview } from './components/ExtensionPreview';
import { InferenceTesterModal } from './components/InferenceTesterModal';
import { AddSpaceModal } from './components/AddSpaceModal';
import { ExtensionExportModal } from './components/ExtensionExportModal';
import { NotificationCenter } from './components/NotificationCenter';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SettingsModal } from './components/SettingsModal';
import { THEME_PRESETS } from './utils/theme';
import { formatRemainingTime, formatTimestamp } from './utils/time';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('dashboard');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [isTesterOpen, setIsTesterOpen] = useState(false);
  const [testerTargetSpaceId, setTesterTargetSpaceId] = useState<string | undefined>(undefined);
  const [isAddSpaceOpen, setIsAddSpaceOpen] = useState(false);
  const [isExportExtensionOpen, setIsExportExtensionOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const {
    spaces,
    alerts,
    logs,
    currentTime,
    soundEnabled,
    toggleSound,
    colorScheme,
    setColorScheme,
    recordUsage,
    resetSpaceUsage,
    resetAllToDefault,
    addSpace,
    deleteSpace,
    clearAlerts,
    markAlertRead,
  } = useQuotaStore();

  const theme = THEME_PRESETS[colorScheme] || THEME_PRESETS['vercel-noir'];

  const unreadAlertsCount = alerts.filter(a => !a.read).length;

  // Filtered spaces
  const filteredSpaces = useMemo(() => {
    return spaces.filter((space) => {
      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Google AI Studio' && space.category === 'Google AI Studio') ||
        (activeCategory === 'Antigravity' && space.category === 'Antigravity Spaces') ||
        (activeCategory === 'Vertex AI' && space.category === 'Vertex AI') ||
        (activeCategory === 'Subscriptions' && space.category === 'Consumer Subscriptions') ||
        (activeCategory === 'Developer APIs' && space.category === 'Developer APIs') ||
        (activeCategory === 'Other Providers' && (space.category === 'Aggregators' || space.category === 'Fast Inference' || space.category === 'Custom'));

      const matchesSearch =
        space.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        space.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        space.tier.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [spaces, activeCategory, searchQuery]);

  // Global calculations
  const totalSpacesCount = spaces.length;
  const criticalCount = spaces.filter(s => (s.creditUsed / (s.creditLimit || 1)) >= 0.9).length;
  const warningCount = spaces.filter(s => {
    const pct = s.creditUsed / (s.creditLimit || 1);
    return pct >= 0.75 && pct < 0.9;
  }).length;

  // Find earliest renewal
  const earliestRenewalSpace = useMemo(() => {
    if (spaces.length === 0) return null;
    return [...spaces].sort((a, b) => new Date(a.nextRenewalAt).getTime() - new Date(b.nextRenewalAt).getTime())[0];
  }, [spaces]);

  const { formatted: earliestRenewalTime } = formatRemainingTime(
    earliestRenewalSpace?.nextRenewalAt || '',
    currentTime
  );

  // Handlers
  const handleSimulateBurst = (spaceId: string) => {
    const space = spaces.find(s => s.id === spaceId);
    if (!space) return;

    if (space.creditUnit === 'msgs') {
      recordUsage(spaceId, {
        tokens: 850,
        requests: 1,
        cost: 1,
        model: space.provider === 'claude-pro' ? 'Claude 3.7 Sonnet (Web)' : 'GPT-4o (Web)',
        prompt: '+1 Prompt logged to web chat rolling window',
        latencyMs: 15,
        status: 'success',
      });
      return;
    }

    // Simulate 3 requests and token burst
    const burstTokens = Math.floor(Math.random() * 2500) + 1200;
    const burstRequests = 3;
    let cost = 0;

    if (space.creditUnit === 'USD') {
      cost = Number(((burstTokens / 1_000_000) * 0.20 + 0.005).toFixed(4));
    } else if (space.creditUnit === 'requests') {
      cost = burstRequests;
    } else {
      cost = Number((burstTokens / 200).toFixed(1));
    }

    recordUsage(spaceId, {
      tokens: burstTokens,
      requests: burstRequests,
      cost,
      model: 'burst-traffic-sim',
      prompt: `Burst test: +${burstRequests} req, +${burstTokens} tokens`,
      latencyMs: 180,
      status: 'success',
    });
  };

  const handleOpenTesterWithSpace = (spaceId: string) => {
    setTesterTargetSpaceId(spaceId);
    setIsTesterOpen(true);
  };

  return (
    <div className={`min-h-screen ${theme.colors.bg} text-neutral-100 font-sans flex flex-col selection:bg-white/20 selection:text-white transition-colors duration-300`}>
      {/* Primary Navigation */}
      <Navbar
        viewMode={viewMode}
        setViewMode={setViewMode}
        unreadCount={unreadAlertsCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenTester={() => {
          setTesterTargetSpaceId(undefined);
          setIsTesterOpen(true);
        }}
        onOpenAddSpace={() => setIsAddSpaceOpen(true)}
        onOpenExportExtension={() => setIsExportExtensionOpen(true)}
        onResetAll={resetAllToDefault}
        onOpenSettings={() => setIsSettingsOpen(true)}
        colorScheme={colorScheme}
      />

      {/* Main View Router */}
      {viewMode === 'taskbar-widget' ? (
        <TaskbarWidget
          spaces={spaces}
          currentTime={currentTime}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          onOpenTesterWithSpace={handleOpenTesterWithSpace}
          onSimulateBurst={handleSimulateBurst}
          onOpenFullDashboard={() => setViewMode('dashboard')}
          alerts={alerts}
        />
      ) : viewMode === 'extension-popup' ? (
        <ExtensionPreview
          spaces={spaces}
          currentTime={currentTime}
          onSimulateBurst={handleSimulateBurst}
          onOpenTesterWithSpace={handleOpenTesterWithSpace}
          onOpenExportExtension={() => setIsExportExtensionOpen(true)}
          onOpenFullDashboard={() => setViewMode('dashboard')}
          alerts={alerts}
        />
      ) : (
        /* Standard Full Dashboard View */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-6 space-y-6">
          {/* Top Metric Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Active Quotas */}
            <div className="bg-neutral-950/70 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-xl flex items-center justify-between hover:border-white/[0.14] transition-all">
              <div>
                <span className="text-xs uppercase font-semibold text-neutral-400">Tracked Spaces</span>
                <div className="text-2xl font-black text-white mt-0.5 tracking-tight flex items-baseline gap-2">
                  <span>{totalSpacesCount}</span>
                  <span className="text-xs font-normal text-neutral-400">Environments</span>
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">
                  Google AI Studio, Antigravity, Vertex
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-200">
                <Layers className="w-5 h-5" />
              </div>
            </div>

            {/* Quota Limit Health */}
            <div className="bg-neutral-950/70 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-xl flex items-center justify-between hover:border-white/[0.14] transition-all">
              <div>
                <span className="text-xs uppercase font-semibold text-neutral-400">Quota Health</span>
                <div className="text-2xl font-black text-white mt-0.5 tracking-tight flex items-baseline gap-2">
                  {criticalCount > 0 ? (
                    <span className="text-rose-400">{criticalCount} Critical</span>
                  ) : warningCount > 0 ? (
                    <span className="text-amber-400">{warningCount} Caution</span>
                  ) : (
                    <span className="text-emerald-400">All Healthy</span>
                  )}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1">
                  {criticalCount > 0 ? `${criticalCount} space near 90%+ limit` : 'No rate limit bottlenecks'}
                </div>
              </div>
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                criticalCount > 0 
                  ? 'bg-rose-950/60 border-rose-800/60 text-rose-400 animate-pulse'
                  : warningCount > 0
                  ? 'bg-amber-950/60 border-amber-800/60 text-amber-400'
                  : 'bg-emerald-950/60 border-emerald-800/60 text-emerald-400'
              }`}>
                {criticalCount > 0 ? <ShieldAlert className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
              </div>
            </div>

            {/* Next Earliest Renewal Countdown */}
            <div className="bg-neutral-950/70 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-xl flex items-center justify-between hover:border-white/[0.14] transition-all">
              <div>
                <span className="text-xs uppercase font-semibold text-neutral-400">Earliest Renewal</span>
                <div className="text-2xl font-mono font-extrabold text-neutral-100 mt-0.5 tracking-tight truncate max-w-[180px]">
                  {earliestRenewalTime}
                </div>
                <div className="text-[11px] text-neutral-400 mt-1 truncate max-w-[200px]" title={earliestRenewalSpace?.name}>
                  {earliestRenewalSpace?.name || 'All current'}
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300">
                <Clock className="w-5 h-5" />
              </div>
            </div>

            {/* Extension / Taskbar Quick Launch */}
            <div className="bg-neutral-950/70 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-4 shadow-xl flex items-center justify-between hover:border-white/[0.14] transition-all">
              <div>
                <span className="text-xs uppercase font-semibold text-neutral-400">Dock &amp; Extension</span>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    onClick={() => setViewMode('taskbar-widget')}
                    className="text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-white px-2.5 py-1 rounded-lg border border-white/[0.08] transition cursor-pointer flex items-center gap-1"
                  >
                    <Laptop className="w-3 h-3 text-neutral-300" />
                    <span>Taskbar</span>
                  </button>

                  <button
                    onClick={() => setViewMode('extension-popup')}
                    className="text-xs font-semibold bg-white/[0.06] hover:bg-white/[0.12] text-neutral-200 px-2.5 py-1 rounded-lg border border-white/[0.08] transition cursor-pointer flex items-center gap-1"
                  >
                    <Chrome className="w-3 h-3 text-neutral-300" />
                    <span>Extension</span>
                  </button>
                </div>
                <div className="text-[10px] text-neutral-400 mt-2">
                  Instant switch or export package
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-neutral-300">
                <Chrome className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Filter Bar & Search */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-neutral-950/70 backdrop-blur-xl p-3 rounded-2xl border border-white/[0.08] shadow-lg">
            {/* Category Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
              {['All', 'Google AI Studio', 'Antigravity', 'Vertex AI', 'Subscriptions', 'Developer APIs', 'Other Providers'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-xl transition cursor-pointer whitespace-nowrap ${
                    activeCategory === cat
                      ? 'bg-white text-black shadow-md font-semibold'
                      : 'bg-white/[0.04] text-neutral-400 hover:text-white border border-white/[0.06] hover:border-white/[0.12]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="w-full sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search models, spaces, tiers..."
                className="w-full bg-neutral-900/90 border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-colors"
              />
            </div>
          </div>

          {/* Spaces Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredSpaces.map((space) => (
              <SpaceCard
                key={space.id}
                space={space}
                currentTime={currentTime}
                onSimulateBurst={handleSimulateBurst}
                onResetMeters={resetSpaceUsage}
                onOpenTesterWithSpace={handleOpenTesterWithSpace}
                onDeleteSpace={deleteSpace}
              />
            ))}
          </div>

          {/* Telemetry & Activity Log Stream */}
          <div className="bg-neutral-950/70 backdrop-blur-xl border border-white/[0.08] rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-neutral-300" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  Live Usage &amp; Inference Telemetry Log
                </h3>
              </div>
              <span className="text-[11px] text-neutral-400 font-mono">
                {logs.length} logged events
              </span>
            </div>

            {logs.length === 0 ? (
              <div className="text-center py-6 text-neutral-500 text-xs">
                No usage events recorded yet. Click <strong>Test Inference</strong> or <strong>Burst +3</strong> above to generate live traffic and watch limits deduct.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-neutral-400 border-b border-white/[0.08] text-[11px]">
                      <th className="pb-2 font-medium">Time</th>
                      <th className="pb-2 font-medium">Target Space</th>
                      <th className="pb-2 font-medium">Model</th>
                      <th className="pb-2 font-medium">Tokens</th>
                      <th className="pb-2 font-medium">Latency</th>
                      <th className="pb-2 font-medium">Prompt Snippet</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05] font-mono">
                    {logs.slice(0, 8).map((log) => (
                      <tr key={log.id} className="text-neutral-300 hover:bg-white/[0.02]">
                        <td className="py-2.5 text-neutral-400 text-[11px] whitespace-nowrap">
                          {formatTimestamp(log.timestamp)}
                        </td>
                        <td className="py-2.5 font-sans font-semibold text-white whitespace-nowrap">
                          {log.spaceName}
                        </td>
                        <td className="py-2.5 text-neutral-300 text-[11px] whitespace-nowrap">
                          {log.model}
                        </td>
                        <td className="py-2.5 text-neutral-200">
                          +{log.tokensUsed}
                        </td>
                        <td className="py-2.5 text-neutral-400 text-[11px]">
                          {log.latencyMs ? `${log.latencyMs}ms` : '—'}
                        </td>
                        <td className="py-2.5 font-sans text-neutral-400 text-[11px] truncate max-w-xs">
                          {log.promptSnippet}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Offline Connectivity Banner (PWA compliant) */}
      <OfflineIndicator />

      {/* Modals */}
      <InferenceTesterModal
        spaces={spaces}
        initialSpaceId={testerTargetSpaceId}
        isOpen={isTesterOpen}
        onClose={() => setIsTesterOpen(false)}
        onRecordUsage={recordUsage}
      />

      <AddSpaceModal
        isOpen={isAddSpaceOpen}
        onClose={() => setIsAddSpaceOpen(false)}
        onAddSpace={addSpace}
      />

      <ExtensionExportModal
        spaces={spaces}
        isOpen={isExportExtensionOpen}
        onClose={() => setIsExportExtensionOpen(false)}
      />

      <NotificationCenter
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        alerts={alerts}
        onClearAlerts={clearAlerts}
        onMarkRead={markAlertRead}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentColorScheme={colorScheme}
        onSelectColorScheme={setColorScheme}
      />
    </div>
  );
}
