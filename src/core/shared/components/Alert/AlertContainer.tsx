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
      const customEvent = e as CustomEvent;
      const id = Math.random().toString(36).substring(7);
      const newAlert = { ...customEvent.detail, id };
      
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
