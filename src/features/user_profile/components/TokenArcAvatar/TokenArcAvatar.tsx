'use client';

import React, { useState, useEffect } from 'react';
import { Info, X, ShieldAlert } from 'lucide-react';
import { getRequest } from '@/core/apis/api_helpers';
import styles from './TokenArcAvatar.module.css';

export interface TokenBudgetInfo {
  used_tokens: number;
  daily_budget: number;
  percentage: number;
  is_locked: boolean;
}

interface TokenArcAvatarProps {
  userPic?: string | null;
  userName?: string;
}

export const TokenArcAvatar: React.FC<TokenArcAvatarProps> = ({
  userPic,
  userName = 'User',
}) => {
  const [budgetInfo, setBudgetInfo] = useState<TokenBudgetInfo | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Reset img error if userPic prop changes
  useEffect(() => {
    setImgError(false);
  }, [userPic]);

  useEffect(() => {
    let isMounted = true;
    const loadBudget = async () => {
      if (typeof document !== 'undefined' && !document.cookie.includes('logged_in=true')) {
        return;
      }
      try {
        const data = await getRequest<TokenBudgetInfo>('/auth/token-budget');
        if (isMounted && data) {
          setBudgetInfo(data);
        }
      } catch (err) {
        console.warn('[TokenArcAvatar] Failed to load token budget:', err);
      }
    };

    loadBudget();
    const interval = setInterval(loadBudget, 60000); // refresh every minute
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const percentage = Math.min(100, Math.max(0, budgetInfo?.percentage ?? 0));
  const used = budgetInfo?.used_tokens ?? 0;
  const total = budgetInfo?.daily_budget ?? 50000;
  const isLocked = budgetInfo?.is_locked ?? false;

  // Arc ring math for 360° full circle wrapping around profile picture
  // Radius = 20, Circumference = 2 * PI * 20 ≈ 125.66
  const r = 20;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - percentage / 100);

  return (
    <div 
      className={styles.avatarWrapper}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title={`${percentage.toFixed(1)}% consumed (${used.toLocaleString()} / ${total.toLocaleString()} tokens)`}
    >
      {/* Outer Circular Progress Ring (Starts Black, Ends Red) */}
      <svg className={styles.arcSvg} viewBox="0 0 44 44">
        <defs>
          <linearGradient id="tokenArcGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#000000" />
            <stop offset="100%" stopColor="#ef4444" />
          </linearGradient>
        </defs>

        {/* Track Ring */}
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="rgba(0, 0, 0, 0.12)"
          strokeWidth="2.5"
        />

        {/* Dynamic Progress Fill Ring */}
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="url(#tokenArcGradient)"
          strokeWidth="3"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={styles.progressRing}
          transform="rotate(-90 22 22)"
        />
      </svg>

      {/* Inner Content: Percentage on Hover, Profile Picture when Not Hovered */}
      {isHovered ? (
        <div className={styles.percentCenterCircle}>
          {percentage.toFixed(0)}%
        </div>
      ) : userPic && !imgError ? (
        <img 
          src={userPic} 
          alt={userName} 
          className={styles.profilePic} 
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className={styles.profilePicFallback}>
          {userName.charAt(0).toUpperCase()}
        </div>
      )}

      {/* Lock badge indicator if daily token limit reached */}
      {isLocked && (
        <div className={styles.lockedBadge} title="Daily token limit reached">
          <ShieldAlert size={10} color="#ffffff" />
        </div>
      )}
    </div>
  );
};

export const TokenBudgetHeaderCard: React.FC = () => {
  const [budgetInfo, setBudgetInfo] = useState<TokenBudgetInfo | null>(null);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const loadBudget = async () => {
      try {
        const data = await getRequest<TokenBudgetInfo>('/auth/token-budget');
        if (isMounted && data) {
          setBudgetInfo(data);
        }
      } catch (err) {
        console.warn('[TokenBudgetHeaderCard] Failed to load token budget:', err);
      }
    };

    loadBudget();
    return () => { isMounted = false; };
  }, []);

  const percentage = Math.min(100, Math.max(0, budgetInfo?.percentage ?? 0));
  const used = budgetInfo?.used_tokens ?? 0;
  const total = budgetInfo?.daily_budget ?? 50000;
  const remaining = Math.max(0, total - used);
  const isLocked = budgetInfo?.is_locked ?? false;

  return (
    <>
      <div className={styles.headerCard}>
        {/* Top Header Row */}
        <div className={styles.headerTitleRow}>
          <div className={styles.headerTitleGroup}>
            <span className={styles.headerTitleText}>Balance</span>
          </div>

          <button
            className={styles.infoIconBtn}
            onClick={(e) => {
              e.stopPropagation();
              setIsInfoModalOpen(true);
            }}
            title="View Token Credit Policy"
            aria-label="Token budget info"
          >
            <Info size={14} />
          </button>
        </div>

        {/* Balance Grid Rows */}
        <div className={styles.balanceGrid}>
          <div className={styles.balanceRow}>
            <span className={styles.balanceLabel}>Total Quota</span>
            <span className={styles.balanceValue}>{total.toLocaleString()} credits</span>
          </div>

          <div className={styles.balanceRow}>
            <span className={styles.balanceLabel}>Consumed</span>
            <span className={`${styles.balanceValue} ${isLocked ? styles.valueDanger : ''}`}>
              {used.toLocaleString()} ({percentage.toFixed(1)}%)
            </span>
          </div>

          <div className={styles.balanceRow}>
            <span className={styles.balanceLabel}>Remaining</span>
            <span className={styles.balanceValueHighlight}>
              {remaining.toLocaleString()} credits
            </span>
          </div>
        </div>

        {/* Progress Bar Track */}
        <div className={styles.progressBarTrack}>
          <div 
            className={styles.progressBarFill}
            style={{ 
              width: `${percentage}%`,
              background: percentage > 85 ? '#ef4444' : 'linear-gradient(90deg, #111827 0%, #ef4444 100%)'
            }}
          />
        </div>
      </div>

      {/* Info Explanation Modal */}
      {isInfoModalOpen && (
        <div className={styles.modalOverlay} onClick={(e) => { e.stopPropagation(); setIsInfoModalOpen(false); }}>
          <div className={styles.infoModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <Info size={18} className={styles.infoIconHeader} />
                <h4>Daily Token Credits Lock</h4>
              </div>
              <button 
                className={styles.closeBtn}
                onClick={() => setIsInfoModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <p>
                You are allocated a daily quota of AI token credits. Credits are consumed automatically as you interact with your AI tutor during learning sessions.
              </p>
              <div className={styles.statBox}>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>Used Today</span>
                  <span className={styles.statValue}>{used.toLocaleString()}</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>Total Quota</span>
                  <span className={styles.statValue}>{total.toLocaleString()}</span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>Remaining</span>
                  <span className={styles.statValue}>{remaining.toLocaleString()}</span>
                </div>
              </div>
              <p className={styles.note}>
                {isLocked ? (
                  <strong className={styles.lockedNoteText}>
                    Daily token credit limit reached. Session creation and live tutoring will resume at midnight.
                  </strong>
                ) : (
                  'Your daily token credit quota resets automatically every night at midnight.'
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
