import React, { useState } from 'react';
import { X, Plus, Sparkles, Layers } from 'lucide-react';
import { SpaceQuota, SpaceCategory, QuotaPeriod } from '../types';
import { calculateNextRenewal, calculateLastRenewal } from '../data/defaultSpaces';

interface AddSpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSpace: (space: SpaceQuota) => void;
}

export const AddSpaceModal: React.FC<AddSpaceModalProps> = ({
  isOpen,
  onClose,
  onAddSpace,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<SpaceCategory>('Google AI Studio');
  const [tier, setTier] = useState('Standard Tier');
  const [description, setDescription] = useState('');
  const [rpmLimit, setRpmLimit] = useState(60);
  const [tpmLimit, setTpmLimit] = useState(1_000_000);
  const [rpdLimit, setRpdLimit] = useState(5000);
  const [creditLimit, setCreditLimit] = useState(50);
  const [creditUnit, setCreditUnit] = useState('USD');
  const [renewalPeriod, setRenewalPeriod] = useState<QuotaPeriod>('daily-utc');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newSpace: SpaceQuota = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      category,
      provider: category.toLowerCase().replace(/\s+/g, '-'),
      tier,
      description: description.trim() || 'Custom tracked API quota space.',
      rpmLimit: Number(rpmLimit),
      rpmUsed: 0,
      tpmLimit: Number(tpmLimit),
      tpmUsed: 0,
      rpdLimit: Number(rpdLimit),
      rpdUsed: 0,
      creditLimit: Number(creditLimit),
      creditUsed: 0,
      creditUnit,
      renewalPeriod,
      lastRenewedAt: calculateLastRenewal(renewalPeriod),
      nextRenewalAt: calculateNextRenewal(renewalPeriod),
      alertThresholds: [75, 90, 95, 100],
      enabled: true,
      isCustom: true,
    };

    onAddSpace(newSpace);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-600/20 border border-sky-500/40 flex items-center justify-center text-sky-400">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Add Quota Space / Provider</h3>
              <p className="text-xs text-slate-400">Track a new Gemini key, Antigravity pool, or inference provider</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Space / Environment Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Gemini 3.1 Pro Workspace, Claude Proxy, Vertex EU Quota"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SpaceCategory)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              >
                <option value="Consumer Subscriptions">Consumer Subscriptions (Claude Pro, ChatGPT Plus)</option>
                <option value="Developer APIs">Developer APIs (Anthropic, OpenAI)</option>
                <option value="Google AI Studio">Google AI Studio</option>
                <option value="Antigravity Spaces">Antigravity Spaces</option>
                <option value="Vertex AI">Vertex AI</option>
                <option value="Aggregators">Aggregators (OpenRouter, etc.)</option>
                <option value="Fast Inference">Fast Inference (Groq, Cerebras)</option>
                <option value="Custom">Custom Provider</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Tier / Account Type
              </label>
              <input
                type="text"
                value={tier}
                onChange={(e) => setTier(e.target.value)}
                placeholder="e.g., Free Tier, Pay-As-You-Go, Team"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Rate Limits */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                RPM Limit
              </label>
              <input
                type="number"
                value={rpmLimit}
                onChange={(e) => setRpmLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                TPM Limit
              </label>
              <input
                type="number"
                value={tpmLimit}
                onChange={(e) => setTpmLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                RPD Limit
              </label>
              <input
                type="number"
                value={rpdLimit}
                onChange={(e) => setRpdLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Credit & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Credit / Usage Limit
              </label>
              <input
                type="number"
                step="any"
                value={creditLimit}
                onChange={(e) => setCreditLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Credit Unit
              </label>
              <select
                value={creditUnit}
                onChange={(e) => setCreditUnit(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              >
                <option value="USD">USD ($ Budget)</option>
                <option value="credits">Credits</option>
                <option value="requests">Requests</option>
                <option value="tokens">Tokens</option>
              </select>
            </div>
          </div>

          {/* Renewal schedule */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Renewal Period
            </label>
            <select
              value={renewalPeriod}
              onChange={(e) => setRenewalPeriod(e.target.value as QuotaPeriod)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
            >
              <option value="daily-utc">Daily (at 00:00 UTC - Google AI Studio standard)</option>
              <option value="hourly">Hourly Rolling Window (Antigravity standard)</option>
              <option value="monthly">Monthly (1st of each month)</option>
              <option value="rolling-window">Rolling 24-hour Window</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Notes on usage, projects, or API keys..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 resize-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold px-5 py-2 rounded-xl shadow-lg transition cursor-pointer"
            >
              Add Space
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
