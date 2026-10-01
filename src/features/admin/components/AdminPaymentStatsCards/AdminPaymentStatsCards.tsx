'use client';

import React from 'react';
import { DollarSign, Flame, Coins, CheckCircle, TrendingUp } from 'lucide-react';
import { AdminPaymentAnalytics } from '../../interfaces/adminPayment.interface';
import styles from './AdminPaymentStatsCards.module.css';

interface AdminPaymentStatsCardsProps {
  analytics: AdminPaymentAnalytics | null;
  isLoading: boolean;
}

export const AdminPaymentStatsCards: React.FC<AdminPaymentStatsCardsProps> = ({
  analytics,
  isLoading,
}) => {
  const formatUSD = (val: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(val);
  };

  const formatNumber = (val: number): string => {
    return new Intl.NumberFormat('en-US').format(val);
  };

  const successRate =
    analytics && analytics.total_transactions_count > 0
      ? Math.round(
          (analytics.successful_transactions_count / analytics.total_transactions_count) *
            100
        )
      : 0;

  return (
    <div className={styles.statsGrid}>
      {/* 1. Total Revenue / Earnings */}
      <div className={styles.statCard}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Total Earnings</span>
          <div className={`${styles.iconWrapper} ${styles.iconEmerald}`}>
            <DollarSign size={18} />
          </div>
        </div>
        <div className={styles.cardBody}>
          {isLoading ? (
            <>
              <div className={styles.skeletonValue} />
              <div className={styles.skeletonSubtitle} />
            </>
          ) : (
            <>
              <span className={styles.statValue}>
                {formatUSD(analytics?.total_money_collected_usd || 0)}
              </span>
              <span className={styles.statSubtitle}>
                {analytics?.successful_transactions_count || 0} successful sales
              </span>
            </>
          )}
        </div>
      </div>

      {/* 2. Total Credits Spent in App */}
      <div className={styles.statCard}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Credits Spent (App-wide)</span>
          <div className={`${styles.iconWrapper} ${styles.iconRose}`}>
            <Flame size={18} />
          </div>
        </div>
        <div className={styles.cardBody}>
          {isLoading ? (
            <>
              <div className={styles.skeletonValue} />
              <div className={styles.skeletonSubtitle} />
            </>
          ) : (
            <>
              <span className={styles.statValue}>
                {formatNumber(analytics?.total_credits_spent_in_app || 0)}
              </span>
              <span className={styles.statSubtitle}>
                Consolidated tutoring & AI usage
              </span>
            </>
          )}
        </div>
      </div>

      {/* 3. Total Credits Remaining in App */}
      <div className={styles.statCard}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Credits Remaining in App</span>
          <div className={`${styles.iconWrapper} ${styles.iconAmber}`}>
            <Coins size={18} />
          </div>
        </div>
        <div className={styles.cardBody}>
          {isLoading ? (
            <>
              <div className={styles.skeletonValue} />
              <div className={styles.skeletonSubtitle} />
            </>
          ) : (
            <>
              <span className={styles.statValue}>
                {formatNumber(analytics?.total_credits_remaining_in_app || 0)}
              </span>
              <span className={styles.statSubtitle}>
                Current user float across platform
              </span>
            </>
          )}
        </div>
      </div>

      {/* 4. Total Credits Purchased */}
      <div className={styles.statCard}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Credits Purchased</span>
          <div className={`${styles.iconWrapper} ${styles.iconBlue}`}>
            <TrendingUp size={18} />
          </div>
        </div>
        <div className={styles.cardBody}>
          {isLoading ? (
            <>
              <div className={styles.skeletonValue} />
              <div className={styles.skeletonSubtitle} />
            </>
          ) : (
            <>
              <span className={styles.statValue}>
                {formatNumber(analytics?.total_credits_purchased || 0)}
              </span>
              <span className={styles.statSubtitle}>
                {formatNumber(analytics?.total_credits_transferred || 0)} peer transfers
              </span>
            </>
          )}
        </div>
      </div>

      {/* 5. Transactions Volume & Health */}
      <div className={styles.statCard}>
        <div className={styles.cardHeader}>
          <span className={styles.cardLabel}>Checkout Success Rate</span>
          <div className={`${styles.iconWrapper} ${styles.iconPurple}`}>
            <CheckCircle size={18} />
          </div>
        </div>
        <div className={styles.cardBody}>
          {isLoading ? (
            <>
              <div className={styles.skeletonValue} />
              <div className={styles.skeletonSubtitle} />
            </>
          ) : (
            <>
              <span className={styles.statValue}>{successRate}%</span>
              <span className={styles.statSubtitle}>
                <span className={styles.badgeSuccess}>
                  {analytics?.successful_transactions_count || 0}
                </span>{' '}
                / {analytics?.total_transactions_count || 0} total attempts
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
