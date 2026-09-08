export type QuotaPeriod = 'hourly' | 'daily-utc' | 'monthly' | 'custom-minutes' | 'rolling-window';

export type SpaceCategory = 
  | 'Google AI Studio'
  | 'Antigravity Spaces'
  | 'Vertex AI'
  | 'Consumer Subscriptions'
  | 'Developer APIs'
  | 'Aggregators'
  | 'Fast Inference'
  | 'Custom';

export interface QuotaMetric {
  name: string; // e.g., 'Requests per Minute (RPM)', 'Tokens per Minute (TPM)', 'Requests per Day (RPD)', 'Budget'
  unit: string; // 'RPM', 'TPM', 'RPD', '$', 'credits'
  limit: number;
  used: number;
  remaining: number;
  percentUsed: number;
}

export interface SpaceQuota {
  id: string;
  name: string;
  category: SpaceCategory;
  provider: string; // 'google-ai-studio', 'antigravity', 'vertex-ai', 'openrouter', 'groq', etc.
  tier: string; // 'Free Tier', 'Tier 1 Pay-As-You-Go', 'Enterprise', etc.
  description: string;
  
  // Rate limits
  rpmLimit: number;
  rpmUsed: number;
  
  tpmLimit: number;
  tpmUsed: number;
  
  rpdLimit: number;
  rpdUsed: number;
  
  // Credit / Budget limit
  creditLimit: number;
  creditUsed: number;
  creditUnit: string; // 'USD', 'credits', 'requests'
  
  // Renewal tracking
  renewalPeriod: QuotaPeriod;
  renewalDayOfMonth?: number; // 1-31
  renewalHourUTC?: number; // 0-23
  renewalWindowMinutes?: number; // for rolling window or custom
  lastRenewedAt: string; // ISO string
  nextRenewalAt: string; // ISO string
  
  // Alert settings
  alertThresholds: number[]; // e.g. [75, 90, 95, 100]
  lastAlertTriggered?: number; // last threshold percentage alerted
  enabled: boolean;
  isCustom?: boolean;
}

export interface UsageLogItem {
  id: string;
  spaceId: string;
  spaceName: string;
  timestamp: string;
  tokensUsed: number;
  costEstimate?: number;
  model: string;
  promptSnippet: string;
  latencyMs?: number;
  status: 'success' | 'rate-limited' | 'error';
}

export interface NotificationAlert {
  id: string;
  spaceId: string;
  spaceName: string;
  threshold: number;
  metricName: string;
  usedPercent: number;
  timestamp: string;
  read: boolean;
  message: string;
}

export type ViewMode = 'dashboard' | 'taskbar-widget' | 'extension-popup';

export type ColorSchemePreset = 
  | 'vercel-noir'
  | 'shadcn-zinc'
  | 'aceternity-neon'
  | 'ember-foundation'
  | 'cyber-emerald';

export interface ThemeConfig {
  id: ColorSchemePreset;
  name: string;
  tagline: string;
  inspiration: string;
  colors: {
    bg: string;
    card: string;
    cardHover: string;
    border: string;
    accent: string;
    accentHover: string;
    accentGlow: string;
    accentText: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    meterFill: string;
  };
}
