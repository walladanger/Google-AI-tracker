import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Clock, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Play, 
  Volume2, 
  VolumeX, 
  Bell, 
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { SpaceQuota, NotificationAlert } from '../types';
import { formatRemainingTime } from '../utils/time';

interface TaskbarWidgetProps {
  spaces: SpaceQuota[];
  currentTime: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenTesterWithSpace: (spaceId: string) => void;
  onSimulateBurst: (spaceId: string) => void;
  onOpenFullDashboard: () => void;
  alerts: NotificationAlert[];
}

export const TaskbarWidget: React.FC<TaskbarWidgetProps> = ({
  spaces,
  currentTime,
  soundEnabled,
  onToggleSound,
  onOpenTesterWithSpace,
  onSimulateBurst,
  onOpenFullDashboard,
  alerts,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [dockPosition, setDockPosition] = useState<'bottom' | 'top'>('bottom');
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(spaces[0]?.id || '');
  const [isGridView, setIsGridView] = useState(false);

  // Tabs scroll reference & states
  const tabsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);

  const checkScrollPosition = () => {
    if (!tabsRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = tabsRef.current;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  useEffect(() => {
    checkScrollPosition();
    const el = tabsRef.current;
    if (el) {
      el.addEventListener('scroll', checkScrollPosition, { passive: true });
    }
    window.addEventListener('resize', checkScrollPosition);
    return () => {
      if (el) el.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [spaces, isGridView]);

  // Auto-scroll selected space tab into view
  useEffect(() => {
    if (!tabsRef.current || isGridView) return;
    const activeEl = tabsRef.current.querySelector(`[data-space-id="${selectedSpaceId}"]`) as HTMLElement | null;
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      setTimeout(checkScrollPosition, 250);
    }
  }, [selectedSpaceId, isGridView]);

  const scrollTabs = (direction: 'left' | 'right') => {
    if (!tabsRef.current) return;
    const offset = direction === 'left' ? -160 : 160;
    tabsRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    setTimeout(checkScrollPosition, 200);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!tabsRef.current || isGridView) return;
    if (e.deltaY !== 0) {
      tabsRef.current.scrollLeft += e.deltaY;
      checkScrollPosition();
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!tabsRef.current || isGridView) return;
    setIsDragging(true);
    setStartX(e.pageX - tabsRef.current.offsetLeft);
    setScrollLeftPos(tabsRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !tabsRef.current || isGridView) return;
    e.preventDefault();
    const x = e.pageX - tabsRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    tabsRef.current.scrollLeft = scrollLeftPos - walk;
    checkScrollPosition();
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const getShortName = (s: SpaceQuota) => {
    if (s.id === 'gemini-studio-free') return 'Gemini Free';
    if (s.id === 'gemini-studio-payg') return 'Gemini PAYG';
    if (s.provider === 'vertex-ai') return 'Vertex AI';
    if (s.provider === 'antigravity') return 'Antigravity';
    if (s.provider === 'claude-pro') return 'Claude Pro';
    if (s.provider === 'chatgpt-plus') return 'ChatGPT Plus';
    if (s.provider === 'anthropic') return 'Claude API';
    if (s.provider === 'openai') return 'OpenAI API';
    if (s.provider === 'openrouter') return 'OpenRouter';
    if (s.provider === 'groq') return 'Groq Cloud';
    const clean = s.name.replace(/\(.*?\)/g, '').trim();
    return clean.length > 13 ? clean.slice(0, 11) + '…' : clean;
  };

  // Calculate highest usage space
  const peakSpace = [...spaces].sort((a, b) => {
    const aPct = a.creditUsed / (a.creditLimit || 1);
    const bPct = b.creditUsed / (b.creditLimit || 1);
    return bPct - aPct;
  })[0];

  const peakPercent = peakSpace 
    ? Math.min(100, Math.round((peakSpace.creditUsed / (peakSpace.creditLimit || 1)) * 100))
    : 0;

  const isPeakCritical = peakPercent >= 90;
  const isPeakWarning = peakPercent >= 75 && !isPeakCritical;

  const currentActiveSpace = spaces.find(s => s.id === selectedSpaceId) || spaces[0];
  const { formatted: activeRenewalTime } = formatRemainingTime(currentActiveSpace?.nextRenewalAt || '', currentTime);

  return (
    <div className="min-h-[85vh] flex flex-col justify-between p-4 max-w-4xl mx-auto">
      {/* Simulation Info Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 mb-4 text-center">
        <span className="inline-block bg-sky-950 text-sky-400 border border-sky-800 text-xs px-2.5 py-1 rounded-full font-medium mb-2">
          Desktop Taskbar Widget Simulation Mode
        </span>
        <h2 className="text-lg font-bold text-white mb-1">
          Always-on Taskbar / System Tray Popover
        </h2>
        <p className="text-xs text-slate-400 max-w-xl mx-auto mb-3">
          This mode demonstrates how the Gemini Quota Tracker operates when docked in your desktop taskbar or system tray.
          You can toggle docking between bottom or top, monitor renewal countdowns, and trigger quick inference tests without leaving your current workspace.
        </p>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => setDockPosition(p => (p === 'bottom' ? 'top' : 'bottom'))}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 px-3 py-1.5 rounded-lg font-medium transition cursor-pointer"
          >
            Switch Dock: {dockPosition === 'bottom' ? 'Dock to Top (macOS)' : 'Dock to Bottom (Windows)'}
          </button>
          <button
            onClick={onOpenFullDashboard}
            className="text-xs bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 rounded-lg font-medium transition flex items-center gap-1 cursor-pointer"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Switch to Full Dashboard</span>
          </button>
        </div>
      </div>

      {/* Taskbar Popover Container */}
      <div className={`w-full max-w-lg mx-auto transition-all duration-300 ${dockPosition === 'top' ? 'order-first mb-8' : 'mt-auto'}`}>
        {/* The Tray Popout Window */}
        {isExpanded && (
          <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 rounded-2xl p-4 shadow-2xl shadow-black/80 mb-3 animate-in fade-in slide-in-from-bottom-3 duration-200">
            {/* Popover Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Gemini Credit Monitor</h4>
                  <span className="text-[10px] text-slate-400">All {spaces.length} spaces active</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsGridView(!isGridView)}
                  className={`p-1.5 rounded-md border transition flex items-center gap-1 text-[11px] ${
                    isGridView 
                      ? 'bg-sky-950 text-sky-300 border-sky-700' 
                      : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                  }`}
                  title={isGridView ? 'Switch to Scrollable Ribbon' : 'Show All Spaces (Grid View)'}
                >
                  {isGridView ? <List className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
                  <span className="text-[10px] font-medium hidden sm:inline">{isGridView ? 'Row' : 'All'}</span>
                </button>

                <button
                  onClick={onToggleSound}
                  className="p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition"
                  title="Toggle Alert Sounds"
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-sky-400" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
                </button>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition"
                  title="Collapse to Taskbar Bar"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Space selector tabs in popover */}
            {isGridView ? (
              /* Grid View: shows all spaces simultaneously */
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3">
                {spaces.map(s => {
                  const pct = Math.min(100, Math.round((s.creditUsed / (s.creditLimit || 1)) * 100));
                  const isWarn = pct >= 80;
                  const isCritical = pct >= 90;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setSelectedSpaceId(s.id)}
                      className={`text-[11px] font-medium p-2 rounded-xl border transition cursor-pointer text-left flex flex-col justify-between ${
                        selectedSpaceId === s.id
                          ? 'bg-sky-600/25 text-sky-200 border-sky-500 shadow-sm shadow-sky-950'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 w-full mb-1">
                        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          isCritical ? 'bg-rose-500 animate-ping' : isWarn ? 'bg-amber-400' : 'bg-emerald-400'
                        }`} />
                        <span className={`text-[10px] font-mono font-bold ${
                          isCritical ? 'text-rose-400' : isWarn ? 'text-amber-300' : 'text-slate-400'
                        }`}>
                          {pct}%
                        </span>
                      </div>
                      <span className="truncate font-semibold text-white block w-full" title={s.name}>
                        {getShortName(s)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              /* Scrollable Row View with left/right navigation chevrons and visible scrollbar */
              <div className="relative mb-3">
                <div className="flex items-center gap-1">
                  {/* Left Scroll Button */}
                  <button
                    onClick={() => scrollTabs('left')}
                    disabled={!canScrollLeft}
                    className={`p-1.5 rounded-lg border transition flex-shrink-0 flex items-center justify-center cursor-pointer ${
                      canScrollLeft
                        ? 'bg-slate-800 hover:bg-slate-700 text-sky-400 border-slate-700'
                        : 'bg-slate-950/60 text-slate-600 border-slate-900 cursor-not-allowed opacity-40'
                    }`}
                    title="Scroll Left"
                    aria-label="Scroll spaces left"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {/* Scrollable Container with custom visible scrollbar and mouse-wheel support */}
                  <div
                    ref={tabsRef}
                    onWheel={handleWheel}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUpOrLeave}
                    onMouseLeave={handleMouseUpOrLeave}
                    className="flex gap-1.5 overflow-x-auto pb-2 pt-0.5 custom-scrollbar flex-1 select-none cursor-grab active:cursor-grabbing"
                    style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
                  >
                    {spaces.map(s => {
                      const pct = Math.min(100, Math.round((s.creditUsed / (s.creditLimit || 1)) * 100));
                      const isWarn = pct >= 80;
                      const isCritical = pct >= 90;
                      return (
                        <button
                          key={s.id}
                          data-space-id={s.id}
                          onClick={() => setSelectedSpaceId(s.id)}
                          className={`text-[11px] font-medium px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 flex-shrink-0 ${
                            selectedSpaceId === s.id
                              ? 'bg-sky-600/30 text-sky-200 border-sky-500/70 shadow-sm shadow-sky-950 ring-1 ring-sky-500/30'
                              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                          }`}
                          title={`${s.name} (${pct}% used)`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                            isCritical ? 'bg-rose-500 animate-ping' : isWarn ? 'bg-amber-400' : 'bg-emerald-400'
                          }`} />
                          <span className="font-medium">{getShortName(s)}</span>
                          <span className={`text-[10px] font-mono font-bold ${
                            isCritical ? 'text-rose-400' : isWarn ? 'text-amber-300' : 'text-slate-400'
                          }`}>
                            {pct}%
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right Scroll Button */}
                  <button
                    onClick={() => scrollTabs('right')}
                    disabled={!canScrollRight}
                    className={`p-1.5 rounded-lg border transition flex-shrink-0 flex items-center justify-center cursor-pointer ${
                      canScrollRight
                        ? 'bg-slate-800 hover:bg-slate-700 text-sky-400 border-slate-700 animate-pulse'
                        : 'bg-slate-950/60 text-slate-600 border-slate-900 cursor-not-allowed opacity-40'
                    }`}
                    title="Scroll Right to reveal Vertex AI, OpenRouter & Groq"
                    aria-label="Scroll spaces right"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Subtitle helper hint */}
                <div className="flex justify-between items-center px-1 mt-1 text-[10px] text-slate-500">
                  <span>Scroll or drag with mouse, or click arrows</span>
                  <span className="font-mono text-slate-400">{spaces.length} providers loaded</span>
                </div>
              </div>
            )}


            {/* Active Selected Space Details */}
            {currentActiveSpace && (
              <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-white truncate max-w-[200px]">
                    {currentActiveSpace.name}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-sky-400">
                    {Math.round((currentActiveSpace.creditUsed / (currentActiveSpace.creditLimit || 1)) * 100)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      (currentActiveSpace.creditUsed / currentActiveSpace.creditLimit) >= 0.9
                        ? 'bg-rose-500'
                        : (currentActiveSpace.creditUsed / currentActiveSpace.creditLimit) >= 0.75
                        ? 'bg-amber-400'
                        : 'bg-sky-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(3, (currentActiveSpace.creditUsed / currentActiveSpace.creditLimit) * 100))}%` }}
                  />
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400">
                  <span>
                    Used: <strong className="text-slate-200">
                      {currentActiveSpace.creditUnit === 'USD'
                        ? `$${currentActiveSpace.creditUsed.toFixed(2)}`
                        : currentActiveSpace.creditUsed.toLocaleString()}
                    </strong> / {currentActiveSpace.creditUnit === 'USD' ? `$${currentActiveSpace.creditLimit.toFixed(2)}` : currentActiveSpace.creditLimit.toLocaleString()} {currentActiveSpace.creditUnit}
                  </span>
                  <span>RPM: {currentActiveSpace.rpmUsed}/{currentActiveSpace.rpmLimit}</span>
                </div>

                {/* Renewal timer in mini widget */}
                <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-sky-400" />
                    <span>Next Renewal:</span>
                  </span>
                  <span className="font-mono font-bold text-sky-300">
                    {activeRenewalTime}
                  </span>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onOpenTesterWithSpace(selectedSpaceId)}
                className="flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold py-2 rounded-lg transition cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Quick Test Ping</span>
              </button>

              <button
                onClick={() => onSimulateBurst(selectedSpaceId)}
                className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-xs font-medium py-2 rounded-lg transition cursor-pointer"
              >
                <span>+ Simulate Burst</span>
              </button>
            </div>
          </div>
        )}

        {/* The Taskbar Dock Bar (Windows Taskbar or macOS Tray pill) */}
        <div className="bg-slate-950/90 backdrop-blur-xl border border-slate-800/90 rounded-2xl px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white truncate">Gemini Status</span>
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${
                  isPeakCritical
                    ? 'text-rose-400 bg-rose-950/80 border-rose-800'
                    : isPeakWarning
                    ? 'text-amber-400 bg-amber-950/80 border-amber-800'
                    : 'text-emerald-400 bg-emerald-950/80 border-emerald-800'
                }`}>
                  {peakPercent}% Peak
                </span>
              </div>
              <span className="text-[10px] text-slate-400 truncate block">
                {peakSpace?.name}: {Math.max(0, peakSpace?.creditLimit - peakSpace?.creditUsed).toLocaleString()} {peakSpace?.creditUnit} left
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-lg text-xs font-medium border border-slate-700 transition cursor-pointer"
            >
              <span>{isExpanded ? 'Hide' : 'Show'}</span>
              {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
