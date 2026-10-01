'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { AlertType } from '@/core/shared/alert';

export interface AlertItem {
  id: string;
  message: string;
  type: AlertType;
  createdAt: number;
  duration: number;
}

const DEFAULT_ALERT_DURATION = 4200;
const MAX_VISIBLE_ALERTS = 4;

export const useAlertContainer = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const timersRef = useRef<Map<string, { timeoutId: NodeJS.Timeout; remaining: number; startedAt: number }>>(
    new Map()
  );

  const dismissAlert = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing.timeoutId);
      timersRef.current.delete(id);
    }
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const pauseAlert = useCallback((id: string) => {
    const timerInfo = timersRef.current.get(id);
    if (!timerInfo) return;

    clearTimeout(timerInfo.timeoutId);
    const elapsed = Date.now() - timerInfo.startedAt;
    const remaining = Math.max(800, timerInfo.remaining - elapsed);
    timersRef.current.set(id, {
      ...timerInfo,
      remaining,
    });
  }, []);

  const resumeAlert = useCallback(
    (id: string) => {
      const timerInfo = timersRef.current.get(id);
      if (!timerInfo) return;

      const timeoutId = setTimeout(() => {
        dismissAlert(id);
      }, timerInfo.remaining);

      timersRef.current.set(id, {
        timeoutId,
        remaining: timerInfo.remaining,
        startedAt: Date.now(),
      });
    },
    [dismissAlert]
  );

  useEffect(() => {
    const processNewAlert = (e: Event) => {
      const customEvent = e as CustomEvent<{ message?: unknown; type?: AlertType }>;
      const id = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const rawMsg = customEvent.detail?.message;

      const formattedMessage =
        typeof rawMsg === 'string'
          ? rawMsg
          : Array.isArray(rawMsg)
          ? rawMsg
              .map((m) => {
                if (typeof m === 'object' && m !== null) {
                  const item = m as Record<string, unknown>;
                  return (item.msg as string) || (item.detail as string) || JSON.stringify(m);
                }
                return String(m);
              })
              .join(', ')
          : typeof rawMsg === 'object' && rawMsg !== null
          ? ((rawMsg as Record<string, unknown>).msg as string) ||
            ((rawMsg as Record<string, unknown>).detail as string) ||
            JSON.stringify(rawMsg)
          : String(rawMsg || '');

      const newAlert: AlertItem = {
        id,
        message: formattedMessage,
        type: customEvent.detail?.type || 'info',
        createdAt: Date.now(),
        duration: DEFAULT_ALERT_DURATION,
      };

      setAlerts((prev) => {
        const next = [...prev, newAlert];
        // Enforce maximum visible toasts to prevent viewport clutter
        if (next.length > MAX_VISIBLE_ALERTS) {
          const evicted = next.slice(0, next.length - MAX_VISIBLE_ALERTS);
          evicted.forEach((item) => {
            const t = timersRef.current.get(item.id);
            if (t) {
              clearTimeout(t.timeoutId);
              timersRef.current.delete(item.id);
            }
          });
          return next.slice(-MAX_VISIBLE_ALERTS);
        }
        return next;
      });

      const timeoutId = setTimeout(() => {
        dismissAlert(id);
      }, DEFAULT_ALERT_DURATION);

      timersRef.current.set(id, {
        timeoutId,
        remaining: DEFAULT_ALERT_DURATION,
        startedAt: Date.now(),
      });
    };

    window.addEventListener('app-alert', processNewAlert);

    const timers = timersRef.current;
    return () => {
      window.removeEventListener('app-alert', processNewAlert);
      timers.forEach((t) => clearTimeout(t.timeoutId));
      timers.clear();
    };
  }, [dismissAlert]);

  return {
    alerts,
    dismissAlert,
    pauseAlert,
    resumeAlert,
  };
};
