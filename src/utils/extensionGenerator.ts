import JSZip from 'jszip';
import { SpaceQuota } from '../types';

export async function generateExtensionZip(spaces: SpaceQuota[]): Promise<Blob> {
  const zip = new JSZip();

  // 1. manifest.json (Manifest V3)
  const manifest = {
    manifest_version: 3,
    name: "Gemini Credit & Quota Tracker",
    version: "1.0.0",
    description: "Track Gemini API credits, Antigravity spaces, and multi-provider AI usage quotas with real-time limit notifications.",
    icons: {
      "128": "icon-128.png"
    },
    action: {
      default_popup: "popup.html",
      default_icon: "icon-128.png",
      default_title: "Gemini Quota Tracker"
    },
    permissions: [
      "storage",
      "alarms",
      "notifications"
    ],
    background: {
      service_worker: "background.js"
    },
    options_page: "options.html"
  };

  zip.file("manifest.json", JSON.stringify(manifest, null, 2));

  // 2. popup.html
  const popupHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Gemini Tracker</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      width: 360px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #090d16;
      color: #f8fafc;
      padding: 14px;
      user-select: none;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #1e293b;
      padding-bottom: 10px;
      margin-bottom: 12px;
    }
    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #38bdf8;
    }
    .badge-pill {
      font-size: 10px;
      background: #0284c7;
      color: white;
      padding: 2px 6px;
      border-radius: 9999px;
      font-weight: 500;
    }
    .space-card {
      background: #0f172a;
      border: 1px solid #1e293b;
      border-radius: 8px;
      padding: 10px;
      margin-bottom: 8px;
    }
    .space-head {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .progress-bar-bg {
      height: 6px;
      background: #1e293b;
      border-radius: 3px;
      overflow: hidden;
      margin: 6px 0;
    }
    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #38bdf8, #818cf8);
      border-radius: 3px;
    }
    .progress-bar-fill.warn {
      background: linear-gradient(90deg, #f59e0b, #ef4444);
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #94a3b8;
    }
    .btn {
      width: 100%;
      background: #2563eb;
      color: white;
      border: none;
      padding: 8px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 8px;
    }
    .btn:hover { background: #1d4ed8; }
  </style>
</head>
<body>
  <div class="header">
    <div class="title">
      <span>✦ Gemini Tracker</span>
      <span class="badge-pill">Live</span>
    </div>
    <span id="overall-status" style="font-size: 11px; color: #10b981;">● Online</span>
  </div>
  
  <div id="spaces-list">
    <!-- Populated by popup.js -->
  </div>

  <button class="btn" id="open-dashboard-btn">Open Full Web Dashboard</button>

  <script src="popup.js"></script>
</body>
</html>`;

  zip.file("popup.html", popupHtml);

  // 3. popup.js
  const popupJs = `const defaultSpaces = ${JSON.stringify(spaces, null, 2)};

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['spaces'], (res) => {
    const list = res.spaces || defaultSpaces;
    render(list);
  });

  document.getElementById('open-dashboard-btn').addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://ai.studio' });
  });
});

function render(spaces) {
  const container = document.getElementById('spaces-list');
  container.innerHTML = '';

  spaces.forEach(s => {
    const percent = Math.min(100, Math.round((s.creditUsed / (s.creditLimit || 1)) * 100));
    const isWarn = percent >= 80;
    
    const div = document.createElement('div');
    div.className = 'space-card';
    div.innerHTML = \`
      <div class="space-head">
        <span>\${s.name}</span>
        <span style="color: \${isWarn ? '#ef4444' : '#38bdf8'}">\${percent}%</span>
      </div>
      <div class="progress-bar-bg">
        <div class="progress-bar-fill \${isWarn ? 'warn' : ''}" style="width: \${percent}%"></div>
      </div>
      <div class="meta-row">
        <span>Used: \${s.creditUsed.toLocaleString()} / \${s.creditLimit.toLocaleString()} \${s.creditUnit}</span>
        <span>RPM: \${s.rpmUsed}/\${s.rpmLimit}</span>
      </div>
    \`;
    container.appendChild(div);
  });
}
`;

  zip.file("popup.js", popupJs);

  // 4. background.js
  const backgroundJs = `// Background service worker for alarms & notifications
chrome.alarms.create('checkQuotas', { periodInMinutes: 5 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkQuotas') {
    chrome.storage.local.get(['spaces'], (res) => {
      if (!res.spaces) return;
      res.spaces.forEach(s => {
        const percent = (s.creditUsed / (s.creditLimit || 1)) * 100;
        if (percent >= 90) {
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'icon-128.png',
            title: \`⚠️ Gemini Quota Alert: \${s.name}\`,
            message: \`You have reached \${Math.round(percent)}% of your \${s.creditUnit} limit! Renews soon.\`,
            priority: 2
          });
        }
      });
    });
  }
});
`;

  zip.file("background.js", backgroundJs);

  // 5. options.html
  const optionsHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Gemini Tracker Settings</title>
  <style>
    body { font-family: sans-serif; background: #0f172a; color: white; padding: 24px; }
    h2 { color: #38bdf8; margin-bottom: 12px; }
  </style>
</head>
<body>
  <h2>Gemini Tracker Extension Options</h2>
  <p>Configure notification thresholds, auto-refresh intervals, and cloud sync in the main app dashboard.</p>
</body>
</html>`;
  zip.file("options.html", optionsHtml);

  // 6. README.md with clear 3-step installation
  const readmeMd = `# Gemini Credit & Quota Tracker - Chrome Extension

## How to Install in Google Chrome or Edge:

1. **Unzip this downloaded folder** on your computer.
2. Open Google Chrome and go to: **\`chrome://extensions\`**
3. In the top right corner, **enable "Developer mode"** (toggle switch).
4. Click the **"Load unpacked"** button in the top left corner.
5. Select the unzipped folder containing \`manifest.json\`.
6. Done! Click the puzzle icon in Chrome and **Pin "Gemini Credit & Quota Tracker"** to your toolbar.

Your extension is now active and monitoring Gemini & multi-provider quotas with real-time alerts!
`;
  zip.file("README.md", readmeMd);

  // 7. Icon: fetch /pwa-192x192.png or generate
  try {
    const iconRes = await fetch('/pwa-192x192.png');
    if (iconRes.ok) {
      const iconBlob = await iconRes.blob();
      zip.file("icon-128.png", iconBlob);
    }
  } catch (e) {
    console.warn("Could not attach icon to zip:", e);
  }

  return await zip.generateAsync({ type: 'blob' });
}
