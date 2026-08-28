'use client';

import React from 'react';
import { Mail, Globe, Users, ArrowUpRight } from 'lucide-react';
import { AdminOrgListItem } from '../../interfaces/admin.interface';
import styles from './AdminOrgCard.module.css';

interface AdminOrgCardProps {
  organization: AdminOrgListItem;
  onOpenDetails: (orgId: string) => void;
  onToggleStatus: (orgId: string, currentActive: boolean) => void;
  actionLoading: boolean;
}

export const AdminOrgCard: React.FC<AdminOrgCardProps> = ({
  organization,
  onOpenDetails,
  onToggleStatus,
  actionLoading,
}) => {
  const percentCapacity = organization.max_students > 0
    ? Math.min(100, Math.round((organization.students_count / organization.max_students) * 100))
    : 0;

  const isHighCapacity = percentCapacity >= 90;
  const isFullCapacity = percentCapacity >= 100;

  return (
    <div
      className={`${styles.card} ${!organization.is_active ? styles.cardDisabled : ''}`}
      onClick={() => onOpenDetails(organization.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onOpenDetails(organization.id);
        }
      }}
    >
      <div className={styles.cardHeader}>
        <div className={styles.orgIdentity}>
          <div className={styles.logoWrapper}>
            {organization.logo_url ? (
              <img
                src={organization.logo_url}
                alt={`${organization.org_name} logo`}
                className={styles.logoImg}
              />
            ) : (
              <span className={styles.fallbackAvatar}>
                {organization.org_name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className={styles.orgInfo}>
            <h3 className={styles.orgName} title={organization.org_name}>
              {organization.org_name}
            </h3>
            <span className={styles.orgSlug}>
              {organization.org_email_slug}@learny-labs.com
            </span>
          </div>
        </div>

        <div className={styles.statusBadges}>
          {organization.is_active ? (
            <span className={styles.badgeActive}>Active</span>
          ) : (
            <span className={styles.badgeNotActivated}>Not Activated</span>
          )}
        </div>
      </div>

      <div className={styles.cardBody}>
        {organization.verification_email && (
          <div className={styles.metaRow}>
            <Mail size={13} className={styles.metaIcon} />
            <span className={styles.metaText} title={organization.verification_email}>
              {organization.verification_email}
            </span>
          </div>
        )}

        {organization.website_url && (
          <div className={styles.metaRow}>
            <Globe size={13} className={styles.metaIcon} />
            <span className={styles.metaText} title={organization.website_url}>
              {organization.website_url}
            </span>
          </div>
        )}

        {/* Student Capacity Bar */}
        <div className={styles.capacitySection}>
          <div className={styles.capacityHeader}>
            <span className={styles.capacityLabel}>Enrolled Capacity</span>
            <span className={styles.capacityCount}>
              {organization.students_count} / {organization.max_students} Students
            </span>
          </div>

          <div className={styles.progressBarBg}>
            <div
              className={`${styles.progressBarFill} ${
                isFullCapacity
                  ? styles.progressBarFull
                  : isHighCapacity
                  ? styles.progressBarWarning
                  : ''
              }`}
              style={{ width: `${percentCapacity}%` }}
            />
          </div>
        </div>
      </div>

      <div
        className={styles.cardFooter}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.toggleContainer}>
          <label className={styles.statusSwitch}>
            <input
              type="checkbox"
              checked={organization.is_active}
              disabled={actionLoading}
              onChange={() => onToggleStatus(organization.id, organization.is_active)}
            />
            <span className={styles.switchSlider} />
          </label>
          <span className={styles.statusText}>
            {organization.is_active ? 'Active' : 'Not Activated'}
          </span>
        </div>

        <button
          type="button"
          className={styles.manageBtn}
          onClick={() => onOpenDetails(organization.id)}
        >
          <span>Manage</span>
          <ArrowUpRight size={13} />
        </button>
      </div>
    </div>
  );
};
