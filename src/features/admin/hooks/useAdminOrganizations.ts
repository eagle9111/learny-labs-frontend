'use client';

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { adminOrganizationService } from '../services/adminOrganization.service';
import {
  AdminOrgListItem,
  AdminOrgDetailResponse,
  AdminOrgStudentItem,
  AdminOrgStatusFilter,
  AdminOrgStudentUpdateRequest,
} from '../interfaces/admin.interface';

export type AdminOrgTab = 'active' | 'not_activated' | 'all';

export const useAdminOrganizations = () => {
  const [activeTab, setActiveTab] = useState<AdminOrgTab>('active');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminOrgStatusFilter>(AdminOrgStatusFilter.ACTIVE);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);

  const [organizations, setOrganizations] = useState<AdminOrgListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [activeCount, setActiveCount] = useState(0);
  const [notActivatedCount, setNotActivatedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected Org Details Modal
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [selectedOrgDetails, setSelectedOrgDetails] = useState<AdminOrgDetailResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  // Student Edit Modal
  const [editingStudent, setEditingStudent] = useState<AdminOrgStudentItem | null>(null);

  // Reject Modal
  const [rejectingOrg, setRejectingOrg] = useState<AdminOrgListItem | null>(null);

  // Action Loading
  const [actionLoading, setActionLoading] = useState(false);

  const fetchOrganizations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let effectiveStatus = statusFilter;
      if (activeTab === 'active') {
        effectiveStatus = AdminOrgStatusFilter.ACTIVE;
      } else if (activeTab === 'not_activated') {
        effectiveStatus = AdminOrgStatusFilter.NOT_ACTIVATED;
      } else if (activeTab === 'all') {
        effectiveStatus = statusFilter;
      }

      const res = await adminOrganizationService.fetchOrganizations({
        search: search.trim() || undefined,
        status: effectiveStatus,
        page,
        page_size: pageSize,
      });

      setOrganizations(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
      setActiveCount(res.active_count ?? 0);
      setNotActivatedCount(res.not_activated_count ?? res.pending_count ?? 0);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to load organizations');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while loading organizations');
      }
    } finally {
      setLoading(false);
    }
  }, [activeTab, search, statusFilter, page, pageSize]);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  const handleTabChange = (tab: AdminOrgTab) => {
    setActiveTab(tab);
    setPage(1);
    setSearch('');
    if (tab === 'active') {
      setStatusFilter(AdminOrgStatusFilter.ACTIVE);
    } else if (tab === 'not_activated') {
      setStatusFilter(AdminOrgStatusFilter.NOT_ACTIVATED);
    } else {
      setStatusFilter(AdminOrgStatusFilter.ALL);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handleStatusFilterChange = (filter: AdminOrgStatusFilter) => {
    setStatusFilter(filter);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  // Open Details Modal
  const handleOpenDetails = async (orgId: string) => {
    setSelectedOrgId(orgId);
    setDetailsLoading(true);
    setDetailsError(null);
    try {
      const details = await adminOrganizationService.fetchOrganizationDetails(orgId);
      setSelectedOrgDetails(details);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setDetailsError(err.response?.data?.detail || 'Failed to load organization details');
      } else {
        setDetailsError('Failed to load organization details');
      }
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setSelectedOrgId(null);
    setSelectedOrgDetails(null);
    setDetailsError(null);
  };

  // Toggle Org Status
  const handleToggleStatus = async (orgId: string, currentActive: boolean) => {
    setActionLoading(true);
    try {
      const updated = await adminOrganizationService.toggleOrganizationStatus(orgId, !currentActive);
      setOrganizations((prev) =>
        prev.map((o) => (o.id === orgId ? { ...o, is_active: updated.is_active } : o))
      );
      if (selectedOrgDetails && selectedOrgDetails.id === orgId) {
        setSelectedOrgDetails((prev) => prev ? { ...prev, is_active: updated.is_active } : null);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to update organization status');
      } else {
        alert('Failed to update organization status');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Update Student Limit
  const handleUpdateLimit = async (orgId: string, newLimit: number) => {
    setActionLoading(true);
    try {
      const updated = await adminOrganizationService.updateOrganizationLimit(orgId, newLimit);
      setOrganizations((prev) =>
        prev.map((o) => (o.id === orgId ? { ...o, max_students: updated.max_students } : o))
      );
      if (selectedOrgDetails && selectedOrgDetails.id === orgId) {
        setSelectedOrgDetails((prev) => prev ? { ...prev, max_students: updated.max_students } : null);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to update student capacity limit');
      } else {
        alert('Failed to update student capacity limit');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Approve Org
  const handleApproveOrg = async (orgId: string) => {
    setActionLoading(true);
    try {
      await adminOrganizationService.approveOrganization(orgId);
      await fetchOrganizations();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to approve organization');
      } else {
        alert('Failed to approve organization');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Open / Close Reject Modal
  const handleOpenReject = (org: AdminOrgListItem) => {
    setRejectingOrg(org);
  };

  const handleCloseReject = () => {
    setRejectingOrg(null);
  };

  const handleConfirmReject = async (reason?: string) => {
    if (!rejectingOrg) return;
    setActionLoading(true);
    try {
      await adminOrganizationService.rejectOrganization(rejectingOrg.id, reason);
      setRejectingOrg(null);
      await fetchOrganizations();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to reject organization');
      } else {
        alert('Failed to reject organization');
      }
    } finally {
      setActionLoading(false);
    }
  };

  // Student Actions
  const handleOpenEditStudent = (student: AdminOrgStudentItem) => {
    setEditingStudent(student);
  };

  const handleCloseEditStudent = () => {
    setEditingStudent(null);
  };

  const handleSaveStudent = async (data: AdminOrgStudentUpdateRequest) => {
    if (!selectedOrgId || !editingStudent) return;
    setActionLoading(true);
    try {
      const updated = await adminOrganizationService.updateStudent(selectedOrgId, editingStudent.id, data);
      if (selectedOrgDetails) {
        setSelectedOrgDetails({
          ...selectedOrgDetails,
          students: selectedOrgDetails.students.map((s) => (s.id === updated.id ? updated : s)),
        });
      }
      setEditingStudent(null);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to update student');
      } else {
        alert('Failed to update student');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!selectedOrgId) return;
    const confirmDelete = window.confirm('Are you sure you want to remove this student from the organization?');
    if (!confirmDelete) return;

    setActionLoading(true);
    try {
      await adminOrganizationService.deleteStudent(selectedOrgId, studentId);
      if (selectedOrgDetails) {
        setSelectedOrgDetails({
          ...selectedOrgDetails,
          students_count: Math.max(0, selectedOrgDetails.students_count - 1),
          students: selectedOrgDetails.students.filter((s) => s.id !== studentId),
        });
      }
      // Update count in card list
      setOrganizations((prev) =>
        prev.map((o) =>
          o.id === selectedOrgId ? { ...o, students_count: Math.max(0, o.students_count - 1) } : o
        )
      );
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.detail || 'Failed to delete student');
      } else {
        alert('Failed to delete student');
      }
    } finally {
      setActionLoading(false);
    }
  };

  return {
    activeTab,
    search,
    statusFilter,
    page,
    pageSize,
    organizations,
    total,
    totalPages,
    activeCount,
    notActivatedCount,
    loading,
    error,
    selectedOrgId,
    selectedOrgDetails,
    detailsLoading,
    detailsError,
    editingStudent,
    rejectingOrg,
    actionLoading,
    fetchOrganizations,
    handleTabChange,
    handleSearchChange,
    handleStatusFilterChange,
    handlePageChange,
    handleOpenDetails,
    handleCloseDetails,
    handleToggleStatus,
    handleUpdateLimit,
    handleApproveOrg,
    handleOpenReject,
    handleCloseReject,
    handleConfirmReject,
    handleOpenEditStudent,
    handleCloseEditStudent,
    handleSaveStudent,
    handleDeleteStudent,
  };
};
