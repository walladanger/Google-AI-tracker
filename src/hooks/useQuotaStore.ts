import { useState, useEffect, useCallback, useRef } from 'react';
import { SpaceQuota, NotificationAlert, UsageLogItem, QuotaPeriod, ColorSchemePreset } from '../types';
import { INITIAL_SPACES, calculateNextRenewal } from '../data/defaultSpaces';
import { sounds } from '../utils/audio';
import { NotificationService } from '../utils/notifications';
import { DEFAULT_THEME } from '../utils/theme';

const SPACES_KEY = 'gemini_spaces_v2';
const ALERTS_KEY = 'gemini_alerts_v1';
const LOGS_KEY = 'gemini_logs_v1';
const SETTINGS_KEY = 'gemini_settings_v1';

export function useQuotaStore() {
  const [spaces, setSpaces] = useState<SpaceQuota[]>(() => {
    if (typeof window === 'undefined') return INITIAL_SPACES;
    try {
      const savedV2 = localStorage.getItem(SPACES_KEY);
      if (savedV2) return JSON.parse(savedV2);

      // Check if user has v1 data with custom spaces
      const savedV1 = localStorage.getItem('gemini_spaces_v1');
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1)) {
          // Keep custom spaces created by user
          const customSpaces = parsedV1.filter((s: SpaceQuota) => s.isCustom);
          return [...INITIAL_SPACES, ...customSpaces];
        }
      }
    } catch {}
    return INITIAL_SPACES;
  });

  const [alerts, setAlerts] = useState<NotificationAlert[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(ALERTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [logs, setLogs] = useState<UsageLogItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem(LOGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const s = JSON.parse(saved);
        return s.soundEnabled ?? true;
      }
    } catch {}
    return true;
  });

  const [colorScheme, setColorSchemeState] = useState<ColorSchemePreset>(() => {
    if (typeof window === 'undefined') return DEFAULT_THEME;
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      if (saved) {
        const s = JSON.parse(saved);
        if (s.colorScheme) return s.colorScheme;
      }
    } catch {}
    return DEFAULT_THEME;
  });

  const setColorScheme = useCallback((scheme: ColorSchemePreset) => {
    setColorSchemeState(scheme);
    try {
      const current = localStorage.getItem(SETTINGS_KEY);
      const parsed = current ? JSON.parse(current) : {};
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...parsed, colorScheme: scheme }));
    } catch {}
  }, []);

  const [currentTime, setCurrentTime] = useState<number>(Date.now());
  const spacesRef = useRef(spaces);
  spacesRef.current = spaces;

  // Persist spaces
  useEffect(() => {
    try {
      localStorage.setItem(SPACES_KEY, JSON.stringify(spaces));
    } catch {}
  }, [spaces]);

  // Persist alerts
  useEffect(() => {
    try {
      localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
    } catch {}
  }, [alerts]);

  // Persist logs
  useEffect(() => {
    try {
      localStorage.setItem(LOGS_KEY, JSON.stringify(logs.slice(0, 100))); // keep latest 100
    } catch {}
  }, [logs]);

  // Sound toggle
  const toggleSound = useCallback((enabled?: boolean) => {
    setSoundEnabledState((prev) => {
      const next = enabled !== undefined ? enabled : !prev;
      sounds.setSoundEnabled(next);
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify({ soundEnabled: next }));
      } catch {}
      return next;
    });
  }, []);

  // Sync sounds singleton with state
  useEffect(() => {
    sounds.setSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  // Helper to trigger threshold alerts
  const triggerAlert = useCallback((space: SpaceQuota, threshold: number, percentUsed: number) => {
    const alertId = `${space.id}-${threshold}-${Date.now()}`;
    const message = `⚠️ Limit Warning: ${space.name} has reached ${Math.round(percentUsed)}% of its ${space.creditUnit} quota!`;

    const newAlert: NotificationAlert = {
      id: alertId,
      spaceId: space.id,
      spaceName: space.name,
      threshold,
      metricName: space.creditUnit,
      usedPercent: Math.round(percentUsed),
      timestamp: new Date().toISOString(),
      read: false,
      message,
    };

    setAlerts((prev) => [newAlert, ...prev.slice(0, 49)]);

    // Play chime sound
    if (threshold >= 90) {
      sounds.playCriticalAlert();
    } else {
      sounds.playWarningChime();
    }

    // Trigger native desktop notification
    NotificationService.sendDesktopNotification(`Quota Alert: ${space.name}`, {
      body: message,
      tag: `quota-alert-${space.id}`,
    });
  }, []);

  // Main 1-second interval for renewal countdown & auto-renewal processing
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);

      // Check renewals
      setSpaces((prevSpaces) => {
        let changed = false;
        const updated = prevSpaces.map((space) => {
          const nextRenewalTime = new Date(space.nextRenewalAt).getTime();
          if (now >= nextRenewalTime) {
            changed = true;
            const newNext = calculateNextRenewal(space.renewalPeriod, {
              dayOfMonth: space.renewalDayOfMonth,
              hourUTC: space.renewalHourUTC,
              windowMinutes: space.renewalWindowMinutes,
            });

            // Trigger renewal notification & sound
            const renewalAlert: NotificationAlert = {
              id: `renewal-${space.id}-${now}`,
              spaceId: space.id,
              spaceName: space.name,
              threshold: 0,
              metricName: space.creditUnit,
              usedPercent: 0,
              timestamp: new Date().toISOString(),
              read: false,
              message: `🎉 Quota Renewed! ${space.name} quota and rate limits have fully reset for the new period.`,
            };

            setAlerts((prev) => [renewalAlert, ...prev.slice(0, 49)]);
            sounds.playRenewalFanfare();
            NotificationService.sendDesktopNotification(`Quota Renewed: ${space.name}`, {
              body: `Your quota for ${space.name} has been refreshed! All meters reset to 0.`,
            });

            return {
              ...space,
              rpmUsed: 0,
              tpmUsed: 0,
              rpdUsed: 0,
              creditUsed: 0,
              lastRenewedAt: new Date(now).toISOString(),
              nextRenewalAt: newNext,
              lastAlertTriggered: undefined,
            };
          }
          return space;
        });

        return changed ? updated : prevSpaces;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Record usage when inference or simulation occurs
  const recordUsage = useCallback((
    spaceId: string,
    delta: {
      tokens?: number;
      requests?: number;
      cost?: number;
      model?: string;
      prompt?: string;
      latencyMs?: number;
      status?: 'success' | 'rate-limited' | 'error';
    }
  ) => {
    const tokens = delta.tokens || 0;
    const requests = delta.requests || 1;
    const cost = delta.cost || 0;
    const now = new Date().toISOString();

    setSpaces((prevSpaces) => {
      return prevSpaces.map((space) => {
        if (space.id !== spaceId) return space;

        const newRpm = space.rpmUsed + requests;
        const newTpm = space.tpmUsed + tokens;
        const newRpd = space.rpdUsed + requests;

        // Credit used depends on unit
        let newCreditUsed = space.creditUsed;
        if (space.creditUnit === 'USD') {
          newCreditUsed = Number((space.creditUsed + cost).toFixed(4));
        } else if (space.creditUnit === 'requests') {
          newCreditUsed = space.creditUsed + requests;
        } else {
          // generic credits or tokens
          newCreditUsed = Number((space.creditUsed + (cost || tokens / 10000)).toFixed(2));
        }

        const percent = space.creditLimit > 0 ? (newCreditUsed / space.creditLimit) * 100 : 0;

        // Check thresholds
        const thresholds = space.alertThresholds.sort((a, b) => a - b);
        for (const th of thresholds) {
          if (percent >= th && (!space.lastAlertTriggered || space.lastAlertTriggered < th)) {
            triggerAlert(space, th, percent);
            space = { ...space, lastAlertTriggered: th };
            break;
          }
        }

        return {
          ...space,
          rpmUsed: newRpm,
          tpmUsed: newTpm,
          rpdUsed: newRpd,
          creditUsed: newCreditUsed,
        };
      });
    });

    // Add to log
    const targetSpace = spacesRef.current.find((s) => s.id === spaceId);
    const logItem: UsageLogItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      spaceId,
      spaceName: targetSpace?.name || spaceId,
      timestamp: now,
      tokensUsed: tokens,
      costEstimate: cost,
      model: delta.model || 'gemini-3.8-flash',
      promptSnippet: delta.prompt ? (delta.prompt.slice(0, 50) + (delta.prompt.length > 50 ? '...' : '')) : 'API ping',
      latencyMs: delta.latencyMs,
      status: delta.status || 'success',
    };

    setLogs((prev) => [logItem, ...prev.slice(0, 99)]);
  }, [triggerAlert]);

  // Reset a specific space
  const resetSpaceUsage = useCallback((spaceId: string) => {
    setSpaces((prev) =>
      prev.map((s) => {
        if (s.id !== spaceId) return s;
        return {
          ...s,
          rpmUsed: 0,
          tpmUsed: 0,
          rpdUsed: 0,
          creditUsed: 0,
          lastAlertTriggered: undefined,
          lastRenewedAt: new Date().toISOString(),
        };
      })
    );
    sounds.playRenewalFanfare();
  }, []);

  // Reset all to default benchmarks
  const resetAllToDefault = useCallback(() => {
    setSpaces(INITIAL_SPACES);
    setAlerts([]);
    setLogs([]);
    try {
      localStorage.removeItem(SPACES_KEY);
      localStorage.removeItem(ALERTS_KEY);
      localStorage.removeItem(LOGS_KEY);
    } catch {}
    sounds.playRenewalFanfare();
  }, []);

  // Update space details
  const updateSpace = useCallback((id: string, updates: Partial<SpaceQuota>) => {
    setSpaces((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  }, []);

  // Add new space
  const addSpace = useCallback((newSpace: SpaceQuota) => {
    setSpaces((prev) => [newSpace, ...prev]);
  }, []);

  // Delete custom space
  const deleteSpace = useCallback((id: string) => {
    setSpaces((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Mark alerts as read or clear
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const markAlertRead = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  }, []);

  return {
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
    updateSpace,
    addSpace,
    deleteSpace,
    clearAlerts,
    markAlertRead,
  };
}
