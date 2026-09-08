import { SpaceQuota, QuotaPeriod } from '../types';

export function calculateNextRenewal(period: QuotaPeriod, params?: { dayOfMonth?: number; hourUTC?: number; windowMinutes?: number }): string {
  const now = new Date();
  
  if (period === 'daily-utc') {
    const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, params?.hourUTC || 0, 0, 0, 0));
    return next.toISOString();
  }
  
  if (period === 'hourly') {
    const next = new Date(now.getTime() + 60 * 60 * 1000);
    next.setMinutes(0, 0, 0);
    return next.toISOString();
  }
  
  if (period === 'monthly') {
    const day = params?.dayOfMonth || 1;
    let next = new Date(now.getFullYear(), now.getMonth() + 1, day, 0, 0, 0, 0);
    if (next <= now) {
      next = new Date(now.getFullYear(), now.getMonth() + 2, day, 0, 0, 0, 0);
    }
    return next.toISOString();
  }
  
  if (period === 'rolling-window' || period === 'custom-minutes') {
    const mins = params?.windowMinutes || 60;
    const next = new Date(now.getTime() + mins * 60 * 1000);
    return next.toISOString();
  }
  
  // Default to 24 hours
  return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
}

export function calculateLastRenewal(period: QuotaPeriod, params?: { dayOfMonth?: number; hourUTC?: number }): string {
  const now = new Date();
  if (period === 'daily-utc') {
    const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), params?.hourUTC || 0, 0, 0, 0));
    if (last > now) {
      last.setUTCDate(last.getUTCDate() - 1);
    }
    return last.toISOString();
  }
  if (period === 'monthly') {
    const day = params?.dayOfMonth || 1;
    return new Date(now.getFullYear(), now.getMonth(), day, 0, 0, 0, 0).toISOString();
  }
  return new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
}

export const INITIAL_SPACES: SpaceQuota[] = [
  {
    id: 'gemini-studio-free',
    name: 'Gemini AI Studio (Free Tier)',
    category: 'Google AI Studio',
    provider: 'google-ai-studio',
    tier: 'Free Tier',
    description: 'Direct AI Studio access for Gemini 2.5 Flash and 3.8 Flash. Ideal for prototypes & standard workflows.',
    rpmLimit: 15,
    rpmUsed: 4,
    tpmLimit: 1_000_000,
    tpmUsed: 382_450,
    rpdLimit: 1500,
    rpdUsed: 620,
    creditLimit: 1500,
    creditUsed: 620,
    creditUnit: 'requests',
    renewalPeriod: 'daily-utc',
    renewalHourUTC: 0,
    lastRenewedAt: calculateLastRenewal('daily-utc', { hourUTC: 0 }),
    nextRenewalAt: calculateNextRenewal('daily-utc', { hourUTC: 0 }),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'antigravity-space',
    name: 'Antigravity AI Agent Credits',
    category: 'Antigravity Spaces',
    provider: 'antigravity',
    tier: 'Developer Preview',
    description: 'Autonomous agent loops, deep reasoning thinking tokens, and tool invocation credits.',
    rpmLimit: 30,
    rpmUsed: 12,
    tpmLimit: 2_000_000,
    tpmUsed: 1_540_000,
    rpdLimit: 3000,
    rpdUsed: 1850,
    creditLimit: 100.0,
    creditUsed: 78.5,
    creditUnit: 'credits',
    renewalPeriod: 'rolling-window',
    renewalWindowMinutes: 60,
    lastRenewedAt: new Date(Date.now() - 34 * 60 * 1000).toISOString(),
    nextRenewalAt: new Date(Date.now() + 26 * 60 * 1000).toISOString(),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'gemini-studio-payg',
    name: 'Gemini AI Studio (Tier 1 PAYG)',
    category: 'Google AI Studio',
    provider: 'google-ai-studio',
    tier: 'Pay-As-You-Go',
    description: 'High-throughput Gemini 3.1 Pro & 3.8 Flash with Google Cloud billing enabled.',
    rpmLimit: 2000,
    rpmUsed: 140,
    tpmLimit: 4_000_000,
    tpmUsed: 890_000,
    rpdLimit: 50_000,
    rpdUsed: 4_200,
    creditLimit: 100.0,
    creditUsed: 22.40,
    creditUnit: 'USD',
    renewalPeriod: 'monthly',
    renewalDayOfMonth: 1,
    lastRenewedAt: calculateLastRenewal('monthly', { dayOfMonth: 1 }),
    nextRenewalAt: calculateNextRenewal('monthly', { dayOfMonth: 1 }),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'vertex-ai-cloud',
    name: 'Vertex AI (Google Cloud Quotas)',
    category: 'Vertex AI',
    provider: 'vertex-ai',
    tier: 'Enterprise VPC',
    description: 'Cloud project quotas across regional inference clusters (us-central1, europe-west4).',
    rpmLimit: 300,
    rpmUsed: 45,
    tpmLimit: 2_000_000,
    tpmUsed: 420_000,
    rpdLimit: 25_000,
    rpdUsed: 3_150,
    creditLimit: 300.0,
    creditUsed: 84.10,
    creditUnit: 'USD',
    renewalPeriod: 'monthly',
    renewalDayOfMonth: 1,
    lastRenewedAt: calculateLastRenewal('monthly', { dayOfMonth: 1 }),
    nextRenewalAt: calculateNextRenewal('monthly', { dayOfMonth: 1 }),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'claude-pro-web',
    name: 'Claude Pro (Web Chat)',
    category: 'Consumer Subscriptions',
    provider: 'claude-pro',
    tier: '$20/mo Pro Plan',
    description: '5-hour rolling quota window (~45 messages/5h). Tap "+1 Prompt" as you chat on claude.ai to track reset timing.',
    rpmLimit: 10,
    rpmUsed: 1,
    tpmLimit: 100_000,
    tpmUsed: 24_000,
    rpdLimit: 200,
    rpdUsed: 14,
    creditLimit: 45,
    creditUsed: 14,
    creditUnit: 'msgs',
    renewalPeriod: 'rolling-window',
    renewalWindowMinutes: 300, // 5 hours
    lastRenewedAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    nextRenewalAt: new Date(Date.now() + 190 * 60 * 1000).toISOString(),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'chatgpt-plus-web',
    name: 'ChatGPT Plus (Web Chat)',
    category: 'Consumer Subscriptions',
    provider: 'chatgpt-plus',
    tier: '$20/mo Plus Plan',
    description: '3-hour rolling message window (40-80 msgs / 3h on GPT-4o). Click "+1 Prompt" to track your next reset countdown.',
    rpmLimit: 20,
    rpmUsed: 2,
    tpmLimit: 150_000,
    tpmUsed: 42_000,
    rpdLimit: 300,
    rpdUsed: 18,
    creditLimit: 40,
    creditUsed: 18,
    creditUnit: 'msgs',
    renewalPeriod: 'rolling-window',
    renewalWindowMinutes: 180, // 3 hours
    lastRenewedAt: new Date(Date.now() - 72 * 60 * 1000).toISOString(),
    nextRenewalAt: new Date(Date.now() + 108 * 60 * 1000).toISOString(),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'anthropic-api-dev',
    name: 'Anthropic Claude API (Developer)',
    category: 'Developer APIs',
    provider: 'anthropic',
    tier: 'Standard API Key',
    description: 'Real live rate-limit headers (tokens-remaining, requests-remaining) using standard sk-ant-api03 keys — no admin key required.',
    rpmLimit: 50,
    rpmUsed: 4,
    tpmLimit: 100_000,
    tpmUsed: 12_500,
    rpdLimit: 2000,
    rpdUsed: 120,
    creditLimit: 25.0,
    creditUsed: 4.80,
    creditUnit: 'USD',
    renewalPeriod: 'monthly',
    renewalDayOfMonth: 1,
    lastRenewedAt: calculateLastRenewal('monthly', { dayOfMonth: 1 }),
    nextRenewalAt: calculateNextRenewal('monthly', { dayOfMonth: 1 }),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
  {
    id: 'openai-api-dev',
    name: 'OpenAI ChatGPT API (Developer)',
    category: 'Developer APIs',
    provider: 'openai',
    tier: 'Usage Tier 1 API',
    description: 'Real live x-ratelimit headers and token telemetry from OpenAI servers with your standard sk-... API key.',
    rpmLimit: 500,
    rpmUsed: 18,
    tpmLimit: 200_000,
    tpmUsed: 36_000,
    rpdLimit: 10_000,
    rpdUsed: 320,
    creditLimit: 20.0,
    creditUsed: 6.25,
    creditUnit: 'USD',
    renewalPeriod: 'monthly',
    renewalDayOfMonth: 1,
    lastRenewedAt: calculateLastRenewal('monthly', { dayOfMonth: 1 }),
    nextRenewalAt: calculateNextRenewal('monthly', { dayOfMonth: 1 }),
    alertThresholds: [75, 90, 95, 100],
    enabled: true,
  },
];
