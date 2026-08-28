'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Users,
  Shield,
  Sliders,
  Edit2,
  Trash2,
  Clock,
  BookOpen,
  CheckCircle2,
  XCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import {
  AdminOrgDetailResponse,
  AdminOrgStudentItem,
} from '../../interfaces/admin.interface';
import styles from './AdminOrgDetailsModal.module.css';

interface AdminOrgDetailsModalProps {
  organization: AdminOrgDetailResponse | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onToggleStatus: (orgId: string, currentActive: boolean) => void;
  onUpdateLimit: (orgId: string, newLimit: number) => void;
  onOpenEditStudent: (student: AdminOrgStudentItem) => void;
  onDeleteStudent: (studentId: string) => void;
  onApprove?: (orgId: string) => void;
  actionLoading: boolean;
}

export const AdminOrgDetailsModal: React.FC<AdminOrgDetailsModalProps> = ({
  organization,
  loading,
  error,
  onClose,
  onToggleStatus,
  onUpdateLimit,
  onOpenEditStudent,
  onDeleteStudent,
  onApprove,
  actionLoading,
}) => {
  const [limitInput, setLimitInput] = useState<number>(50);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentStatusFilter, setStudentStatusFilter] = useState<'all' | 'active' | 'disabled'>('all');
  const [studentPage, setStudentPage] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    if (organization) {
      setLimitInput(organization.max_students);
      setStudentSearch('');
      setStudentStatusFilter('all');
      setStudentPage(1);
    }
  }, [organization]);

  // Filter students
  const filteredStudents = useMemo(() => {
    if (!organization?.students) return [];
    let list = organization.students;

    if (studentSearch.trim()) {
      const term = studentSearch.trim().toLowerCase();
      list = list.filter(
        (s) =>
          (s.full_name && s.full_name.toLowerCase().includes(term)) ||
          s.email.toLowerCase().includes(term)
      );
    }

    if (studentStatusFilter === 'active') {
      list = list.filter((s) => s.is_active);
    } else if (studentStatusFilter === 'disabled') {
      list = list.filter((s) => !s.is_active);
    }

    return list;
  }, [organization?.students, studentSearch, studentStatusFilter]);

  // Paginate filtered students
  const totalStudentPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedStudents = useMemo(() => {
    const start = (studentPage - 1) * pageSize;
    return filteredStudents.slice(start, start + pageSize);
  }, [filteredStudents, studentPage, pageSize]);

  if (!organization && !loading && !error) return null;

  const handleLimitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!organization || limitInput <= 0) return;
    onUpdateLimit(organization.id, limitInput);
  };

  const percentCapacity = organization && organization.max_students > 0
    ? Math.min(100, Math.round((organization.students_count / organization.max_students) * 100))
    : 0;
  const isHighCapacity = percentCapacity >= 85;
  const isFullCapacity = percentCapacity >= 100;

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
          {organization ? (
            <div className={styles.headerIdentity}>
              <div className={styles.modalLogo}>
                {organization.logo_url ? (
                  <img
                    src={organization.logo_url}
                    alt={`${organization.org_name} logo`}
                    className={styles.modalLogoImg}
                  />
                ) : (
                  <span className={styles.modalFallbackLogo}>
                    {organization.org_name.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className={styles.headerTitles}>
                <div className={styles.orgTitleRow}>
                  <h2 className={styles.orgTitle}>{organization.org_name}</h2>
                  {organization.is_active ? (
                    <span className={styles.badgeActive}>Active</span>
                  ) : (
                    <span className={styles.badgeNotActivated}>Not Activated</span>
                  )}
                </div>
                <div className={styles.orgMetaTags}>
                  <span className={styles.metaSlugPill}>
                    {organization.org_email_slug}@learny-labs.com
                  </span>
                  <span>&bull;</span>
                  <span>Contact: {organization.verification_email}</span>
                  {organization.owner_name && (
                    <>
                      <span>&bull;</span>
                      <span>Owner: {organization.owner_name}</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.headerTitles}>
              <h2 className={styles.orgTitle}>Organization Profile</h2>
            </div>
          )}

          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        {loading ? (
          <div className={styles.loadingContainer}>Loading organization details...</div>
        ) : error ? (
          <div className={styles.loadingContainer}>{error}</div>
        ) : organization ? (
          <div className={styles.modalBody}>
            {/* Not Activated Notice Banner */}
            {!organization.is_active && (
              <div className={styles.rejectionNotice}>
                <div className={styles.rejectionHeader}>
                  <ShieldAlert size={16} className={styles.rejectionIcon} />
                  <span className={styles.rejectionTitle}>Organization Not Activated</span>
                </div>
                {organization.rejection_reason && (
                  <p className={styles.rejectionReason}>
                    <strong>Note:</strong> {organization.rejection_reason}
                  </p>
                )}
                {onApprove && (
                  <button
                    type="button"
                    className={styles.reAcceptButton}
                    onClick={() => onApprove(organization.id)}
                    disabled={actionLoading}
                  >
                    <CheckCircle2 size={14} />
                    <span>Activate Organization</span>
                  </button>
                )}
              </div>
            )}

            {/* KPI Controls Grid */}
            <div className={styles.controlGrid}>
              {/* Capacity Card */}
              <div className={styles.controlCard}>
                <h4 className={styles.cardHeaderTitle}>
                  <Users size={14} /> Student Capacity
                </h4>
                <div className={styles.cardMainInfo}>
                  <span className={styles.capacityText}>
                    {organization.students_count}{' '}
                    <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
                      / {organization.max_students}
                    </span>
                  </span>
                  <span className={styles.capacityPercent}>{percentCapacity}% Enrolled</span>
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

              {/* Status Toggle Card */}
              <div className={styles.controlCard}>
                <h4 className={styles.cardHeaderTitle}>
                  <Shield size={14} /> Institution Access
                </h4>
                <div className={styles.cardMainInfo}>
                  <span
                    className={`${styles.statusPill} ${
                      organization.is_active ? styles.statusPillActive : styles.statusPillDisabled
                    }`}
                  >
                    {organization.is_active ? (
                      <>
                        <CheckCircle2 size={13} /> Active & Enabled
                      </>
                    ) : (
                      <>
                        <XCircle size={13} /> Disabled
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    className={`${styles.toggleActionBtn} ${
                      organization.is_active ? styles.toggleDisableBtn : styles.toggleEnableBtn
                    }`}
                    onClick={() => onToggleStatus(organization.id, organization.is_active)}
                    disabled={actionLoading}
                  >
                    {organization.is_active ? 'Disable Access' : 'Enable Access'}
                  </button>
                </div>
              </div>

              {/* Student Limit Card */}
              <div className={styles.controlCard}>
                <h4 className={styles.cardHeaderTitle}>
                  <Sliders size={14} /> Adjust Student Limit
                </h4>
                <form onSubmit={handleLimitSubmit} className={styles.limitForm}>
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    value={limitInput}
                    onChange={(e) => setLimitInput(parseInt(e.target.value, 10) || 1)}
                    className={styles.limitInput}
                  />
                  <button
                    type="submit"
                    className={styles.saveLimitBtn}
                    disabled={actionLoading || limitInput === organization.max_students}
                  >
                    Save Limit
                  </button>
                </form>
              </div>
            </div>

            {/* Students Roster Section */}
            <div className={styles.rosterSection}>
              <div className={styles.rosterHeader}>
                <div className={styles.rosterTitleGroup}>
                  <h3 className={styles.rosterTitle}>
                    <Users size={16} /> Enrolled Students
                  </h3>
                  <span className={styles.rosterCountBadge}>
                    {filteredStudents.length} total
                  </span>
                </div>

                {/* Filter & Search Bar */}
                <div className={styles.rosterControls}>
                  <div className={styles.searchBox}>
                    <Search size={14} className={styles.searchIcon} />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={studentSearch}
                      onChange={(e) => {
                        setStudentSearch(e.target.value);
                        setStudentPage(1);
                      }}
                      className={styles.searchInput}
                    />
                  </div>

                  <select
                    value={studentStatusFilter}
                    onChange={(e) => {
                      setStudentStatusFilter(e.target.value as 'all' | 'active' | 'disabled');
                      setStudentPage(1);
                    }}
                    className={styles.filterSelect}
                  >
                    <option value="all">All Statuses</option>
                    <option value="active">Active Only</option>
                    <option value="disabled">Disabled Only</option>
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className={styles.tableContainer}>
                {filteredStudents.length === 0 ? (
                  <div className={styles.emptyState}>
                    <ShieldAlert size={28} style={{ opacity: 0.4 }} />
                    <p>No students match your criteria.</p>
                  </div>
                ) : (
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Account Status</th>
                        <th>Engagement</th>
                        <th style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedStudents.map((student) => (
                        <tr key={student.id}>
                          <td>
                            <div className={styles.studentIdentity}>
                              <div className={styles.studentAvatar}>
                                {(student.full_name || student.email).charAt(0).toUpperCase()}
                              </div>
                              <div className={styles.studentNames}>
                                <span className={styles.studentName}>
                                  {student.full_name || 'Unnamed Student'}
                                </span>
                                <span className={styles.studentEmail}>{student.email}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            {student.is_active ? (
                              <span className={`${styles.statusIndicator} ${styles.statusActive}`}>
                                <CheckCircle2 size={13} /> Active
                              </span>
                            ) : (
                              <span className={`${styles.statusIndicator} ${styles.statusDisabled}`}>
                                <XCircle size={13} /> Disabled
                              </span>
                            )}
                          </td>

                          <td>
                            <div className={styles.metricsPills}>
                              <span className={styles.metricBadge} title="Sessions count">
                                <BookOpen size={12} /> {student.sessions_count} sessions
                              </span>
                              <span className={styles.metricBadge} title="Study minutes">
                                <Clock size={12} /> {student.total_study_minutes}m
                              </span>
                            </div>
                          </td>

                          <td style={{ textAlign: 'right' }}>
                            <div className={styles.actionsGroup}>
                              <button
                                type="button"
                                className={styles.actionBtn}
                                onClick={() => onOpenEditStudent(student)}
                                title="Edit student"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                type="button"
                                className={`${styles.actionBtn} ${styles.deleteBtn}`}
                                onClick={() => onDeleteStudent(student.id)}
                                title="Delete student"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Inner Pagination */}
              {totalStudentPages > 1 && (
                <div className={styles.rosterPagination}>
                  <span>
                    Page {studentPage} of {totalStudentPages}
                  </span>
                  <div className={styles.paginationControls}>
                    <button
                      type="button"
                      className={styles.pageBtn}
                      onClick={() => setStudentPage((prev) => Math.max(1, prev - 1))}
                      disabled={studentPage <= 1}
                    >
                      <ChevronLeft size={13} /> Previous
                    </button>
                    <button
                      type="button"
                      className={styles.pageBtn}
                      onClick={() => setStudentPage((prev) => Math.min(totalStudentPages, prev + 1))}
                      disabled={studentPage >= totalStudentPages}
                    >
                      Next <ChevronRight size={13} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button type="button" className={styles.closeFooterBtn} onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
