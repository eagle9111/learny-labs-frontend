'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { AlertType } from '@/core/shared/alert';
import { useAlertContainer } from './useAlertContainer';
import styles from './Alert.module.css';

const getEyebrow = (type: AlertType): string => {
  switch (type) {
    case 'success':
      return 'Success';
    case 'error':
      return 'Error';
    case 'warning':
      return 'Attention';
    case 'info':
    default:
      return 'Notice';
  }
};

const renderIcon = (type: AlertType) => {
  switch (type) {
    case 'error':
      return <AlertCircle size={17} strokeWidth={2.2} />;
    case 'success':
      return <CheckCircle2 size={17} strokeWidth={2.2} />;
    case 'warning':
      return <AlertTriangle size={17} strokeWidth={2.2} />;
    case 'info':
    default:
      return <Info size={17} strokeWidth={2.2} />;
  }
};

export const AlertContainer: React.FC = () => {
  const { alerts, dismissAlert, pauseAlert, resumeAlert } = useAlertContainer();

  return (
    <aside className={styles.container} aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="popLayout">
        {alerts.map((alert) => (
          <motion.div
            key={alert.id}
            layout
            initial={{ opacity: 0, y: -14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              scale: 0.92,
              transition: { duration: 0.18, ease: 'easeOut' },
            }}
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 30,
            }}
            className={`${styles.alert} ${styles[alert.type] || styles.info}`}
            onMouseEnter={() => pauseAlert(alert.id)}
            onMouseLeave={() => resumeAlert(alert.id)}
            role="alert"
          >
            {/* Ambient Icon Badge */}
            <div className={styles.iconBadge} aria-hidden="true">
              {renderIcon(alert.type)}
            </div>

            {/* Content Body */}
            <div className={styles.body}>
              <div className={styles.headerRow}>
                <span className={styles.eyebrow}>{getEyebrow(alert.type)}</span>
              </div>
              <span className={styles.message}>{alert.message}</span>
            </div>

            {/* Quick Dismiss Button */}
            <button
              type="button"
              className={styles.dismissBtn}
              onClick={() => dismissAlert(alert.id)}
              aria-label="Dismiss notification"
              title="Dismiss"
            >
              <X size={15} />
            </button>

            {/* Auto-Dismiss Countdown Progress Bar */}
            <div className={styles.progressBarTrack} aria-hidden="true">
              <div className={styles.progressBar} />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </aside>
  );
};
