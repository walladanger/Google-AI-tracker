import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Palette, 
  KeyRound, 
  Terminal, 
  Mail, 
  Check, 
  Sliders, 
  Sparkles,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { ColorSchemePreset } from '../types';
import { THEME_PRESETS } from '../utils/theme';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentColorScheme: ColorSchemePreset;
  onSelectColorScheme: (scheme: ColorSchemePreset) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentColorScheme,
  onSelectColorScheme,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="settings-modal-backdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-neutral-950/90 border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden flex flex-col backdrop-blur-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08] bg-neutral-900/40">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-white/[0.1] flex items-center justify-center text-white">
                <Sliders className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white tracking-tight flex items-center gap-2">
                  Application Settings
                  <span className="text-[10px] font-mono uppercase bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded-full border border-neutral-700">
                    Preferences
                  </span>
                </h2>
                <p className="text-xs text-neutral-400">Configure visual themes, styling presets, and system parameters</p>
              </div>
            </div>

            <button
              id="close-settings-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              title="Close Settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body: Sidebar + Main Content */}
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-[440px]">
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-white/[0.08] bg-neutral-950/50 p-4 space-y-1.5">
              <div className="px-2 pb-2 text-[11px] font-mono tracking-wider uppercase text-neutral-500 font-medium">
                Configuration
              </div>

              {/* ACTIVE SELECTABLE BRANCH: Color Scheme Preset */}
              <button
                id="tab-color-scheme"
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium bg-neutral-900 border border-white/[0.12] text-white shadow-sm transition"
              >
                <div className="flex items-center gap-2.5">
                  <Palette className="w-4 h-4 text-white" />
                  <span>Color &amp; Highlight Scheme</span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
              </button>

              {/* INACTIVE / FUTURE BRANCHES */}
              <div className="pt-3 px-2 pb-1 text-[11px] font-mono tracking-wider uppercase text-neutral-600 font-medium">
                System Branches (Upcoming)
              </div>

              <div 
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-neutral-500 opacity-60 cursor-not-allowed bg-neutral-950/40 border border-neutral-900"
                title="Reserved branch for storing API keys & passwords"
              >
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-4 h-4 text-neutral-500" />
                  <span>API Keys &amp; Passwords</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-600 uppercase">Locked</span>
              </div>

              <div 
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-neutral-500 opacity-60 cursor-not-allowed bg-neutral-950/40 border border-neutral-900"
                title="Reserved branch for live debugging logs"
              >
                <div className="flex items-center gap-2.5">
                  <Terminal className="w-4 h-4 text-neutral-500" />
                  <span>Debugging &amp; Logs</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-600 uppercase">Locked</span>
              </div>

              <div 
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium text-neutral-500 opacity-60 cursor-not-allowed bg-neutral-950/40 border border-neutral-900"
                title="Reserved branch for email and alert routing"
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-neutral-500" />
                  <span>Email &amp; Alerts</span>
                </div>
                <span className="text-[10px] font-mono text-neutral-600 uppercase">Locked</span>
              </div>

              <div className="pt-4 p-2 text-[11px] text-neutral-500 leading-relaxed border-t border-white/[0.04]">
                <div className="flex items-center gap-1.5 text-neutral-400 font-medium mb-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>Focus Notice</span>
                </div>
                Only the Color Scheme branch is active per your current specification.
              </div>
            </div>

            {/* Main Content Area: Color Scheme Selection */}
            <div className="flex-1 p-6 overflow-y-auto custom-scrollbar bg-neutral-950/20">
              <div className="mb-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
                      <span>Color Scheme &amp; Highlight Presets</span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    </h3>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Select one of the 5 curated visual variations. Upgrades panels to smoked glass with precision hairline borders.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-neutral-500 bg-neutral-900 px-2.5 py-1 rounded-md border border-neutral-800">
                    5 Variations
                  </span>
                </div>
              </div>

              {/* 5 Preset Cards Grid */}
              <div className="grid grid-cols-1 gap-3.5">
                {(Object.keys(THEME_PRESETS) as ColorSchemePreset[]).map((presetKey) => {
                  const preset = THEME_PRESETS[presetKey];
                  const isSelected = currentColorScheme === presetKey;

                  return (
                    <div
                      key={preset.id}
                      id={`preset-card-${preset.id}`}
                      onClick={() => onSelectColorScheme(preset.id)}
                      className={`relative p-4 rounded-xl border transition-all duration-200 cursor-pointer text-left ${
                        isSelected
                          ? 'bg-neutral-900/90 border-white/[0.25] shadow-xl shadow-black/80 ring-1 ring-white/[0.15]'
                          : 'bg-neutral-950/60 border-white/[0.06] hover:border-white/[0.14] hover:bg-neutral-900/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-white tracking-tight">
                              {preset.name}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800/80 px-2 py-0.5 rounded border border-neutral-700/60 flex items-center gap-1">
                              <ExternalLink className="w-2.5 h-2.5 text-neutral-400" />
                              {preset.inspiration}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                            {preset.tagline}
                          </p>

                          {/* Swatches preview */}
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1 text-[11px] text-neutral-400 font-mono">
                              <span>Palette:</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {/* Canvas swatch */}
                              <span 
                                className="w-5 h-5 rounded-md border border-white/20 shadow-inner flex items-center justify-center text-[9px] font-bold"
                                style={{
                                  backgroundColor: 
                                    preset.id === 'vercel-noir' ? '#000000' :
                                    preset.id === 'shadcn-zinc' ? '#09090b' :
                                    preset.id === 'aceternity-neon' ? '#06070c' :
                                    preset.id === 'ember-foundation' ? '#0d0c0b' : '#050907',
                                  color: '#fff'
                                }}
                                title="Background Canvas"
                              />
                              {/* Card Glass swatch */}
                              <span 
                                className="w-5 h-5 rounded-md border border-white/30 shadow-inner"
                                style={{
                                  backgroundColor: 
                                    preset.id === 'vercel-noir' ? 'rgba(10,10,10,0.8)' :
                                    preset.id === 'shadcn-zinc' ? 'rgba(24,24,27,0.8)' :
                                    preset.id === 'aceternity-neon' ? 'rgba(15,18,35,0.8)' :
                                    preset.id === 'ember-foundation' ? 'rgba(28,24,20,0.85)' : 'rgba(9,24,17,0.8)',
                                }}
                                title="Smoked Opaque Glass Surface"
                              />
                              {/* Accent Highlight swatch */}
                              <span 
                                className="w-5 h-5 rounded-md border border-white/30 shadow-md"
                                style={{
                                  backgroundColor: 
                                    preset.id === 'vercel-noir' ? '#ffffff' :
                                    preset.id === 'shadcn-zinc' ? '#e4e4e7' :
                                    preset.id === 'aceternity-neon' ? '#6366f1' :
                                    preset.id === 'ember-foundation' ? '#f97316' : '#10b981',
                                }}
                                title="Accent Highlight Color"
                              />
                            </div>

                            {/* Sample Badge */}
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${preset.colors.badgeBg} ${preset.colors.badgeBorder} ${preset.colors.badgeText}`}>
                              Active Tone
                            </span>
                          </div>
                        </div>

                        {/* Selection Radio Indicator */}
                        <div className="flex flex-col items-end gap-2">
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                            isSelected 
                              ? 'bg-white border-white text-black shadow-[0_0_12px_rgba(255,255,255,0.6)]' 
                              : 'border-neutral-700 bg-neutral-900/60 text-transparent'
                          }`}>
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          {isSelected && (
                            <span className="text-[10px] font-semibold text-white bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">
                              Active
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-between px-6 py-3.5 border-t border-white/[0.08] bg-neutral-950/80">
            <div className="text-[11px] text-neutral-400">
              Preset changes apply instantly and persist in your local settings.
            </div>
            <button
              id="save-and-close-settings-btn"
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-white text-black hover:bg-neutral-200 transition cursor-pointer shadow-md"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
