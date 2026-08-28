'use client';

import React from 'react';
import { Mail, Globe, User, Check, X, ShieldCheck } from 'lucide-react';
import { AdminOrgListItem } from '../../interfaces/admin.interface';
import styles from './AdminOrgPendingList.module.css';

interface AdminOrgPendingListProps {
  organizations: AdminOrgListItem[];
  loading: boolean;
  onApprove: (orgId: string) => void;
  onOpenReject: (org: AdminOrgListItem) => void;
  actionLoading: boolean;
}

export const AdminOrgPendingList: React.FC<AdminOrgPendingListProps> = ({
  organizations,
  loading,
  onApprove,
  onOpenReject,
  actionLoading,
}) => {
  if (organizations.length === 0 && !loading) {
    return (
      <div className={styles.emptyState}>
        <ShieldCheck size={36} className={styles.emptyIcon} />
        <h4 className={styles.emptyTitle}>All Caught Up!</h4>
        <p className={styles.emptyText}>
          There are no pending organization registration requests at this time.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.pendingContainer}>
      {organizations.map((org) => (
        <div key={org.id} className={styles.pendingCard}>
          <div className={styles.orgLeft}>
            <div className={styles.logoBox}>
              {org.logo_url ? (
                <img
                  src={org.logo_url}
                  alt={`${org.org_name} logo`}
                  className={styles.logoImg}
                />
              ) : (
                <span className={styles.fallbackLogo}>
                  {org.org_name.charAt(0).toUpperCase()}
                </span>
              )}
            </div>

            <div className={styles.orgMeta}>
              <div className={styles.orgNameRow}>
                <h4 className={styles.orgName}>{org.org_name}</h4>
                <span className={styles.pendingBadge}>Pending Review</span>
              </div>

              <div className={styles.detailsRow}>
                <span className={styles.detailItem}>
                  <Mail size={12} /> {org.verification_email}
                </span>
                <span className={styles.detailItem}>
                  Domain: {org.org_email_slug}@learny-labs.com
                </span>
                {org.owner_name && (
                  <span className={styles.detailItem}>
                    <User size={12} /> Owner: {org.owner_name}
                  </span>
                )}
                {org.website_url && (
                  <span className={styles.detailItem}>
                    <Globe size={12} /> {org.website_url}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className={styles.actionsRight}>
            <button
              type="button"
              className={styles.approveBtn}
              onClick={() => onApprove(org.id)}
              disabled={actionLoading}
            >
              <Check size={14} />
              <span>Approve</span>
            </button>

            <button
              type="button"
              className={styles.rejectBtn}
              onClick={() => onOpenReject(org)}
              disabled={actionLoading}
            >
              <X size={14} />
              <span>Reject</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
