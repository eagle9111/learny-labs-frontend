'use client';

import React from 'react';
import { Info, X, ShieldAlert } from 'lucide-react';
import Image from 'next/image';
import learnyLabsIcon from '@/assets/logo/learny_labs_icon.png';
import { useRouter } from 'next/navigation';
import { useTokenArcAvatar } from '../../hooks/useTokenArcAvatar';
import { useTokenBudgetCard } from '../../hooks/useTokenBudgetCard';
import { usePaymentFunds } from '@/features/payment/hooks/usePaymentFunds';
import styles from './TokenArcAvatar.module.css';

interface TokenArcAvatarProps {
  userPic?: string | null;
  userName?: string;
  isOrg?: boolean;
}

export const TokenArcAvatar: React.FC<TokenArcAvatarProps> = ({
  userPic,
  userName = 'User',
  isOrg = false,
}) => {
  const {
    isHovered,
    setIsHovered,
    imgError,
    handleImageError,
    percentage,
    used,
    total,
    isLocked,
    r,
    circumference,
    dashOffset,
  } = useTokenArcAvatar({ userPic });

  return (
    <div 
      className={styles.avatarWrapper}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      title={`${percentage.toFixed(1)}% consumed (${used.toLocaleString()} / ${total.toLocaleString()} tokens)`}
    >
      {/* Outer Circular Progress Ring */}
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

      {/* Inner Content: Percentage on Hover, Logo/Profile Picture when Not Hovered */}
      {isHovered ? (
        <div className={styles.percentCenterCircle}>
          {percentage.toFixed(0)}%
        </div>
      ) : userPic && !imgError ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img 
          key={userPic}
          src={userPic} 
          alt={userName} 
          className={styles.profilePic} 
          referrerPolicy="no-referrer"
          onError={handleImageError}
        />
      ) : isOrg ? (
        <div className={styles.orgFallbackWrapper} title={userName}>
          <Image
            src={learnyLabsIcon}
            alt={userName}
            width={20}
            height={20}
            className={styles.orgFallbackIcon}
          />
        </div>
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
  const router = useRouter();
  const { credits: studyCredits } = usePaymentFunds();
  const {
    percentage,
    used,
    total,
    remaining,
    isLocked,
    isInfoModalOpen,
    openInfoModal,
    closeInfoModal,
  } = useTokenBudgetCard();

  return (
    <>
      <div className={styles.headerCard}>
        {/* Purchased Study Credits Row */}
        <div className={styles.studyCreditsRow}>
          <div className={styles.studyCreditsMeta}>
            <span className={styles.studyCreditsTitle}>Credits</span>
            <span className={styles.studyCreditsCount}>{studyCredits.toLocaleString()}</span>
          </div>
          <button
            type="button"
            className={styles.topUpPillBtn}
            onClick={(e) => {
              e.stopPropagation();
              window.open('/pricing', '_blank', 'noopener,noreferrer');
            }}
            title="Top up credits in new tab"
          >
            + Top Up
          </button>
        </div>

        {/* Daily Quota Header Row */}
        <div className={styles.headerTitleRow}>
          <div className={styles.headerTitleGroup}>
            <span className={styles.headerTitleText}>Daily AI Quota</span>
          </div>

          <button
            className={styles.infoIconBtn}
            onClick={(e) => {
              e.stopPropagation();
              openInfoModal();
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
        <div className={styles.modalOverlay} onClick={(e) => { e.stopPropagation(); closeInfoModal(); }}>
          <div className={styles.infoModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleGroup}>
                <Info size={18} className={styles.infoIconHeader} />
                <h4>Daily Token Credits Lock</h4>
              </div>
              <button 
                className={styles.closeBtn}
                onClick={closeInfoModal}
              >
                <X size={16} />
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <p>
                Each student account is allocated a daily quota of <strong>{total.toLocaleString()} AI token credits</strong>. Tokens are spent automatically in real time as you converse with your tutor, ask questions, upload study docs, and generate interactive blackboard cards.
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
                    Daily token quota reached ({total.toLocaleString()} tokens). New session creation and live tutoring will resume automatically tonight at midnight.
                  </strong>
                ) : (
                  'Your daily quota resets automatically every night at midnight. Tutoring sessions are also protected with real-time fair usage limits to ensure reliable, high-speed learning for all students.'
                )}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
