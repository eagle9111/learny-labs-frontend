'use client';

import React from 'react';
import {
  X,
  Zap,
  Clock,
  Target,
  User,
  GraduationCap,
  Sparkles,
  MessageSquare,
  Building2,
  FolderKanban,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AdminSessionDetailResponse } from '../../interfaces/adminSession.interface';
import styles from './AdminSessionDetailsModal.module.css';

interface AdminSessionDetailsModalProps {
  session: AdminSessionDetailResponse | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onToggleFlag?: (sessionId: string, reason?: string) => void;
  isToggleLoading?: boolean;
}

export const AdminSessionDetailsModal: React.FC<AdminSessionDetailsModalProps> = ({
  session,
  loading,
  error,
  onClose,
  onToggleFlag,
  isToggleLoading = false,
}) => {
  if (!session && !loading && !error) return null;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const formatTokens = (tokens: number) => {
    return new Intl.NumberFormat().format(tokens);
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalContent}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className={styles.modalHeader}>
          {session ? (
            <div className={styles.headerIdentity}>
              <h2 className={styles.sessionTitle}>
                <GraduationCap size={20} />
                <span>{session.name}</span>
              </h2>
              <div className={styles.sessionMetaTags}>
                <span>Created {formatDate(session.created_at)}</span>
                {session.project_name && (
                  <>
                    <span>&bull;</span>
                    <span>Project: {session.project_name}</span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <h2 className={styles.sessionTitle}>Session Details</h2>
          )}

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close session details"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className={styles.loadingContainer}>Loading session details...</div>
        ) : error ? (
          <div className={styles.loadingContainer}>{error}</div>
        ) : session ? (
          <div className={styles.modalBody}>
            {/* KPI Metric Cards */}
            <div className={styles.metricGrid}>
              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>
                  <Zap size={14} /> Total Tokens
                </span>
                <span className={styles.metricValue}>
                  {formatTokens(session.total_tokens)}
                  {session.token_allowance_addon ? (
                    <span className={styles.addonBadge}>
                      +{formatTokens(session.token_allowance_addon)} addon
                    </span>
                  ) : null}
                </span>
                <div className={styles.tokenBreakdown}>
                  <span>In: {formatTokens(session.input_tokens)}</span>
                  <span>&bull;</span>
                  <span>Out: {formatTokens(session.output_tokens)}</span>
                  <span>&bull;</span>
                  <span>Cap: $0.50{session.token_allowance_addon ? ` (+${formatTokens(session.token_allowance_addon)})` : ''}</span>
                </div>
              </div>

              <div className={styles.metricCard}>
                <span className={styles.metricLabel}>
                  <Clock size={14} /> Study Duration
                </span>
                <span className={styles.metricValue}>
                  {session.time_consumed_minutes} min
                </span>
                <div className={styles.tokenBreakdown}>
                  <span>Target: {session.max_time_minutes} min</span>
                  <span>&bull;</span>
                  <span>Pings: {session.auto_ping_count}</span>
                </div>
              </div>
            </div>

            {/* Fair Usage & Moderation Status Card */}
            <div className={session.is_flagged ? styles.flaggedCard : styles.activeStatusCard}>
              <div className={styles.statusCardLeft}>
                <div className={session.is_flagged ? styles.flaggedIconBox : styles.activeIconBox}>
                  {session.is_flagged ? <ShieldAlert size={20} /> : <ShieldCheck size={20} />}
                </div>
                <div className={styles.statusCardText}>
                  <div className={styles.statusCardTitle}>
                    {session.is_flagged ? 'Session Paused (Fair Usage Ban)' : 'Session Active & Healthy'}
                  </div>
                  <div className={styles.statusCardSubtitle}>
                    {session.is_flagged ? (
                      <>
                        Reason: <strong>{session.flag_reason || 'Automated policy threshold'}</strong> &bull; Flagged at {formatDate(session.flagged_at)}
                      </>
                    ) : (
                      'Normal student pacing. Session can connect and stream dialogue.'
                    )}
                  </div>
                  {session.unbanned_at && (
                    <div className={styles.unbanInfo}>
                      <ShieldCheck size={13} />
                      <span>Last unbanned on {formatDate(session.unbanned_at)} (granted +{formatTokens(session.token_allowance_addon || 0)} addon)</span>
                    </div>
                  )}
                </div>
              </div>
              {onToggleFlag && (
                <button
                  type="button"
                  className={session.is_flagged ? styles.unbanActionBtn : styles.banActionBtn}
                  onClick={() => onToggleFlag(session.id, session.is_flagged ? undefined : 'admin_manual_ban')}
                  disabled={isToggleLoading}
                >
                  {session.is_flagged ? (
                    <>
                      <ShieldCheck size={14} />
                      <span>{isToggleLoading ? 'Unbanning...' : 'Unban Session'}</span>
                    </>
                  ) : (
                    <>
                      <ShieldAlert size={14} />
                      <span>{isToggleLoading ? 'Banning...' : 'Pause / Ban Session'}</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Owner Details */}
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionTitle}>
                <User size={15} /> Student & Ownership
              </h4>
              <div className={styles.ownerCard}>
                <div className={styles.ownerLeft}>
                  <div className={styles.ownerAvatar}>
                    {(session.user_name || session.user_email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.ownerInfo}>
                    <span className={styles.ownerName}>
                      {session.user_name || 'Anonymous Student'}
                    </span>
                    <span className={styles.ownerEmail}>{session.user_email}</span>
                  </div>
                </div>

                {session.organization_name && (
                  <span className={styles.orgBadge}>
                    <Building2 size={12} className={styles.orgIcon} />
                    {session.organization_name}
                  </span>
                )}
              </div>
            </div>

            {/* Learning Goal */}
            <div className={styles.sectionBlock}>
              <h4 className={styles.sectionTitle}>
                <Target size={15} /> Learning Objective
              </h4>
              <div className={styles.goalCard}>
                {session.learning_goal || 'No explicit goal specified.'}
              </div>
            </div>

            {/* Mastery & Report (if present) */}
            {session.has_report && (
              <div className={styles.sectionBlock}>
                <h4 className={styles.sectionTitle}>
                  <Sparkles size={15} /> Session Report & Mastery
                </h4>
                <div className={styles.reportCard}>
                  {session.mastery_score !== null && (
                    <div className={styles.reportHeader}>
                      <span className={styles.reportTitle}>
                        Knowledge Mastery
                      </span>
                      <span className={styles.masteryBadge}>
                        {session.mastery_score}% Score
                      </span>
                    </div>
                  )}

                  {session.report_summary && (
                    <p className={styles.reportText}>
                      <strong>Key Takeaways:</strong> {session.report_summary}
                    </p>
                  )}

                  {session.report_feedback && (
                    <p className={styles.reportText}>
                      <strong>Next Steps:</strong> {session.report_feedback}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Transcripts Preview */}
            {session.recent_transcripts.length > 0 && (
              <div className={styles.sectionBlock}>
                <h4 className={styles.sectionTitle}>
                  <MessageSquare size={15} /> Recent Transcripts ({session.transcripts_count} messages)
                </h4>
                <div className={styles.transcriptStream}>
                  {session.recent_transcripts.map((t) => (
                    <div
                      key={t.id}
                      className={`${styles.transcriptItem} ${
                        t.role === 'user' ? styles.transcriptUser : styles.transcriptAi
                      }`}
                    >
                      <span className={styles.transcriptRole}>
                        {t.role === 'user' ? (session.user_name || 'Student') : 'AI Tutor'}
                      </span>
                      <p className={styles.transcriptContent}>{t.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};
