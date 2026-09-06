import React from 'react';
import { ChevronDown, ChevronUp, Lock, ShieldCheck } from 'lucide-react';
import styles from './CookieConsentBanner.module.css';

export interface CookieConsentBannerProps {
  isOpen: boolean;
  isCustomizing: boolean;
  analyticsEnabled: boolean;
  onToggleCustomize: () => void;
  onToggleAnalytics: () => void;
  onAcceptAll: () => void;
  onDeclineAll: () => void;
  onSavePreferences: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  isOpen,
  isCustomizing,
  analyticsEnabled,
  onToggleCustomize,
  onToggleAnalytics,
  onAcceptAll,
  onDeclineAll,
  onSavePreferences,
}) => {
  if (!isOpen) return null;

  return (
    <aside
      className={styles.bannerContainer}
      role="region"
      aria-label="Cookie and Privacy Preferences"
    >
      <div className={styles.innerContent}>
        <div className={styles.mainRow}>
          <div className={styles.infoColumn}>
            <div className={styles.headerRow}>
              <span className={styles.iconBadge} role="img" aria-label="Cookie">
                🍪
              </span>
              <h3 className={styles.title}>Cookie & Privacy Choices</h3>
              <span className={styles.badgePill}>
                <span className={styles.greenDot} />
                Strictly Necessary Active
              </span>
            </div>
            <p className={styles.description}>
              We use essential cookies to maintain secure sessions, safeguard your account, and cache AI voice models for fast classroom performance. With your permission, we also use Google Analytics to measure learning progress and improve our interactive tools.
            </p>
          </div>

          <div className={styles.actionsGroup}>
            <button
              type="button"
              className={styles.customizeButton}
              onClick={onToggleCustomize}
              aria-expanded={isCustomizing}
              aria-label="Customize cookie settings"
            >
              <span>Preferences</span>
              {isCustomizing ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button
              type="button"
              className={styles.declineButton}
              onClick={onDeclineAll}
              aria-label="Accept essential cookies only"
            >
              Essential Only
            </button>
            <button
              type="button"
              className={styles.acceptButton}
              onClick={onAcceptAll}
              aria-label="Accept all cookies including analytics"
            >
              Accept All
            </button>
          </div>
        </div>

        {isCustomizing && (
          <div className={styles.customizePanel}>
            <div className={styles.cookieCardsGrid}>
              {/* Strictly Necessary Card */}
              <div className={styles.cookieCard}>
                <div>
                  <div className={styles.cardHeader}>
                    <ShieldCheck size={16} color="#059669" />
                    <span className={styles.cardTitle}>Strictly Necessary Cookies</span>
                  </div>
                  <p className={styles.cardDesc}>
                    Required for authentication tokens, workspace security, and classroom model caching. These cannot be disabled.
                  </p>
                </div>
                <span className={styles.lockedPill}>
                  <Lock size={12} className={styles.lockIcon} />
                  Always Active
                </span>
              </div>

              {/* Analytics Card */}
              <div className={styles.cookieCard}>
                <div>
                  <div className={styles.cardHeader}>
                    <span className={styles.cardTitle}>Performance & Analytics</span>
                  </div>
                  <p className={styles.cardDesc}>
                    Powered by Google Analytics 4. Helps us measure study duration, quiz engagement, and platform stability across sessions.
                  </p>
                </div>
                <label className={styles.switchLabel} aria-label="Toggle analytics cookies">
                  <input
                    type="checkbox"
                    className={styles.switchInput}
                    checked={analyticsEnabled}
                    onChange={onToggleAnalytics}
                  />
                  <span className={styles.switchSlider} />
                </label>
              </div>
            </div>

            <div className={styles.customizeFooter}>
              <button
                type="button"
                className={styles.savePreferencesButton}
                onClick={onSavePreferences}
              >
                Save Choices
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
