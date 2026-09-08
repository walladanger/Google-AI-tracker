import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Chrome, 
  CheckCircle2, 
  ExternalLink, 
  FileCode, 
  FolderArchive,
  Layers,
  ArrowRight
} from 'lucide-react';
import { SpaceQuota } from '../types';
import { generateExtensionZip } from '../utils/extensionGenerator';

interface ExtensionExportModalProps {
  spaces: SpaceQuota[];
  isOpen: boolean;
  onClose: () => void;
}

export const ExtensionExportModal: React.FC<ExtensionExportModalProps> = ({
  spaces,
  isOpen,
  onClose,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    try {
      setIsGenerating(true);
      const zipBlob = await generateExtensionZip(spaces);
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gemini-quota-tracker-extension.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadComplete(true);
    } catch (e) {
      console.error('Failed to generate extension zip:', e);
      alert('Error creating extension package.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div className="bg-neutral-950/90 backdrop-blur-2xl border border-white/[0.08] w-full max-w-2xl rounded-2xl shadow-2xl shadow-black/90 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-neutral-950/90 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/[0.08] border border-white/[0.12] flex items-center justify-center text-white">
              <Chrome className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight">Export Chrome Extension (Manifest V3)</h3>
              <p className="text-xs text-neutral-400">Install directly into Google Chrome, Edge, Brave, or Opera</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Download Action Hero */}
          <div className="bg-neutral-900/80 border border-white/[0.08] rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h4 className="text-base font-semibold text-white mb-1 tracking-tight">
                Download Pre-Configured Extension Package
              </h4>
              <p className="text-xs text-neutral-400 max-w-md leading-relaxed">
                Contains your current configured spaces, alarm service workers, real-time background quota polling, and desktop notification triggers.
              </p>
            </div>

            <button
              id="download-extension-zip-btn"
              onClick={handleDownload}
              disabled={isGenerating}
              className="flex items-center gap-2 bg-white text-black hover:bg-neutral-200 disabled:opacity-50 font-semibold text-xs px-5 py-3 rounded-xl shadow-md transition flex-shrink-0 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  <span>Packaging ZIP...</span>
                </>
              ) : downloadComplete ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Download Again</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Download Extension (.zip)</span>
                </>
              )}
            </button>
          </div>

          {/* 3-Step Installation Guide */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-400 mb-3">
              How to Install in 60 Seconds
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-neutral-900/60 p-4 rounded-xl border border-white/[0.06] flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-full bg-white/[0.1] text-white font-semibold text-xs flex items-center justify-center mb-2.5">
                    1
                  </span>
                  <h5 className="text-xs font-semibold text-white mb-1">Unzip Archive</h5>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Extract the downloaded <code className="text-neutral-200 bg-white/[0.06] px-1 py-0.5 rounded font-mono text-[10px]">gemini-quota-tracker-extension.zip</code> to a folder on your computer.
                  </p>
                </div>
              </div>

              <div className="bg-neutral-900/60 p-4 rounded-xl border border-white/[0.06] flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-full bg-white/[0.1] text-white font-semibold text-xs flex items-center justify-center mb-2.5">
                    2
                  </span>
                  <h5 className="text-xs font-semibold text-white mb-1">Open Extensions</h5>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Navigate to <code className="text-neutral-200 bg-white/[0.06] px-1 py-0.5 rounded font-mono text-[10px]">chrome://extensions</code> and switch on the <strong className="text-neutral-200">Developer mode</strong> toggle in top-right.
                  </p>
                </div>
              </div>

              <div className="bg-neutral-900/60 p-4 rounded-xl border border-white/[0.06] flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-full bg-white/[0.1] text-white font-semibold text-xs flex items-center justify-center mb-2.5">
                    3
                  </span>
                  <h5 className="text-xs font-semibold text-white mb-1">Load Unpacked</h5>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Click the <strong className="text-neutral-200">Load unpacked</strong> button and choose the extracted folder. Pin to your toolbar!
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Included Files Overview */}
          <div className="bg-neutral-900/60 rounded-xl p-4 border border-white/[0.06]">
            <h5 className="text-xs font-semibold text-white mb-2.5 flex items-center gap-1.5">
              <FolderArchive className="w-4 h-4 text-neutral-400" />
              <span>Manifest V3 Package Contents</span>
            </h5>

            <div className="grid grid-cols-2 gap-2 text-xs text-neutral-300 font-mono text-[11px]">
              <div className="flex items-center gap-1.5 text-neutral-300">
                <FileCode className="w-3.5 h-3.5 text-neutral-400" />
                <span>manifest.json (V3 permissions)</span>
              </div>
              <div className="flex items-center gap-1.5 text-neutral-300">
                <FileCode className="w-3.5 h-3.5 text-neutral-400" />
                <span>background.js (Alarms &amp; alerts)</span>
              </div>
              <div className="flex items-center gap-1.5 text-neutral-300">
                <FileCode className="w-3.5 h-3.5 text-neutral-400" />
                <span>popup.html / popup.js</span>
              </div>
              <div className="flex items-center gap-1.5 text-neutral-300">
                <FileCode className="w-3.5 h-3.5 text-neutral-400" />
                <span>options.html / icon-128.png</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-950/90 border-t border-white/[0.08] flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/[0.06] transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
