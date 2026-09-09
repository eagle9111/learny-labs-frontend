'use client';

import React from 'react';
import Link from 'next/link';
import {
  Users,
  Building2,
  ShieldAlert,
  UserX,
  GraduationCap,
  HelpCircle,
  RefreshCw,
  Star,
} from 'lucide-react';
import { useAdminOverview } from '../../hooks/useAdminOverview';
import { AdminUserTable } from '../../components/AdminUserTable/AdminUserTable';
import styles from './AdminOverviewView.module.css';

export const AdminOverviewView: React.FC = () => {
  const { kpis, loading, error, refreshKpis } = useAdminOverview();

  const formatNumber = (num: number | undefined) => {
    if (num === undefined || num === null) return '0';
    return new Intl.NumberFormat('en-US').format(num);
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>System KPI Overview</h1>
          <p className={styles.subtitle}>
            Real-time platform metrics and organization status
          </p>
        </div>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={refreshKpis}
          disabled={loading}
          title="Refresh metrics"
        >
          <RefreshCw
            size={15}
            className={loading ? styles.spinningIcon : ''}
          />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorAlert} role="alert">
          <span>{error}</span>
          <button type="button" onClick={refreshKpis} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className={styles.kpiGrid}>
        {/* Total Users */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>Total Users</span>
            <div className={styles.iconWrapper}>
              <Users size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_users)}
          </div>
          <span className={styles.kpiSubtext}>Registered platform accounts</span>
        </div>

        {/* Active Organizations */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>Active Organizations</span>
            <div className={`${styles.iconWrapper} ${styles.iconSuccess}`}>
              <Building2 size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_active_organizations)}
          </div>
          <span className={styles.kpiSubtext}>Verified & active institutions</span>
        </div>

        {/* Blocked Organizations */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>Blocked Organizations</span>
            <div className={`${styles.iconWrapper} ${styles.iconWarning}`}>
              <ShieldAlert size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_blocked_organizations)}
          </div>
          <span className={styles.kpiSubtext}>Deactivated or unverified</span>
        </div>

        {/* Blocked Personal Users */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>Blocked Personal Users</span>
            <div className={`${styles.iconWrapper} ${styles.iconDanger}`}>
              <UserX size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_blocked_personal_users)}
          </div>
          <span className={styles.kpiSubtext}>Deactivated student accounts</span>
        </div>

        {/* Total Sessions */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>Total Sessions</span>
            <div className={`${styles.iconWrapper} ${styles.iconPrimary}`}>
              <GraduationCap size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_sessions)}
          </div>
          <span className={styles.kpiSubtext}>Interactive tutoring sessions</span>
        </div>

        {/* Total MCQs Generated */}
        <div className={styles.kpiCard}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>MCQs Generated</span>
            <div className={`${styles.iconWrapper} ${styles.iconInfo}`}>
              <HelpCircle size={18} />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? <div className={styles.skeletonValue} /> : formatNumber(kpis?.total_mcq_generated)}
          </div>
          <span className={styles.kpiSubtext}>Quiz questions created</span>
        </div>

        {/* Total Avg Rate from 5 (User Rates) */}
        <Link href="/admin/user-rates" className={`${styles.kpiCard} ${styles.kpiCardLink}`}>
          <div className={styles.cardHeader}>
            <span className={styles.kpiLabel}>User Rates (Avg)</span>
            <div className={`${styles.iconWrapper} ${styles.iconRating}`}>
              <Star size={18} fill="currentColor" />
            </div>
          </div>
          <div className={styles.kpiValue}>
            {loading ? (
              <div className={styles.skeletonValue} />
            ) : (
              `${kpis?.average_user_rating ? kpis.average_user_rating.toFixed(1) : '0.0'} / 5.0`
            )}
          </div>
          <span className={styles.kpiSubtext}>
            {kpis?.total_reviews_count ? `${formatNumber(kpis.total_reviews_count)} user reviews • View all →` : 'No reviews yet • View all →'}
          </span>
        </Link>
      </div>

      {/* Users Management Section */}
      <AdminUserTable />
    </div>
  );
};
