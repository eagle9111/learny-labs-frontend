'use client';
import React, { useEffect, useState } from 'react';
import styles from './Alert.module.css';
import { AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { AlertType } from '@/core/shared/alert';

interface AlertData {
  id: string;
  message: string;
  type: AlertType;
}

export const AlertContainer: React.FC = () => {
  const [alerts, setAlerts] = useState<AlertData[]>([]);

  useEffect(() => {
    const processNewAlert = (e: Event) => {
      const customEvent = e as CustomEvent<{ message?: unknown; type?: AlertType }>;
      const id = Math.random().toString(36).substring(7);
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

      const newAlert: AlertData = {
        id,
        message: formattedMessage,
        type: customEvent.detail?.type || 'info',
      };
      
      setAlerts(prev => [...prev, newAlert]);
      
      setTimeout(() => {
        setAlerts(prev => prev.filter(a => a.id !== id));
      }, 4000);
    };

    window.addEventListener('app-alert', processNewAlert);
    return () => window.removeEventListener('app-alert', processNewAlert);
  }, []);

  return (
    <div className={styles.container}>
      {alerts.map(alert => (
        <div key={alert.id} className={`${styles.alert} ${styles[alert.type]}`}>
          <div className={styles.icon}>
            {alert.type === 'error' && <AlertCircle size={18} />}
            {alert.type === 'success' && <CheckCircle size={18} />}
            {alert.type === 'warning' && <AlertTriangle size={18} />}
            {alert.type === 'info' && <Info size={18} />}
          </div>
          <span className={styles.message}>{alert.message}</span>
        </div>
      ))}
    </div>
  );
};
