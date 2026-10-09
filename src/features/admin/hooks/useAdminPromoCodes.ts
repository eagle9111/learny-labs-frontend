'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { adminPromoCodeService } from '../services/admin_promo_code.service';
import {
  AdminPromoCode,
  CreatePromoCodeDto,
  UpdatePromoCodeDto,
} from '../interfaces/admin_promo_code.interface';

import { showAlert } from '@/core/shared/alert';

export const useAdminPromoCodes = () => {
  const [promoCodes, setPromoCodes] = useState<AdminPromoCode[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Modal & Form State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingPromo, setEditingPromo] = useState<AdminPromoCode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'depleted'>('all');

  const fetchPromoCodes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await adminPromoCodeService.getPromoCodes();
      setPromoCodes(data);
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'response' in err) {
        const axiosErr = err as { response?: { data?: { detail?: string } } };
        setError(axiosErr.response?.data?.detail || 'Failed to fetch promo codes');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to fetch promo codes');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPromoCodes();
  }, [fetchPromoCodes]);

  const openCreateModal = useCallback(() => {
    setEditingPromo(null);
    setFormError(null);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((promo: AdminPromoCode) => {
    setEditingPromo(promo);
    setFormError(null);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingPromo(null);
    setFormError(null);
  }, [isSubmitting]);

  const handleSave = useCallback(
    async (dto: CreatePromoCodeDto | UpdatePromoCodeDto) => {
      setIsSubmitting(true);
      setFormError(null);
      try {
        if (editingPromo) {
          const updated = await adminPromoCodeService.updatePromoCode(editingPromo.id, dto);
          setPromoCodes((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
          showAlert.success(`Promo code "${updated.code}" updated successfully.`);
        } else {
          const created = await adminPromoCodeService.createPromoCode(dto as CreatePromoCodeDto);
          setPromoCodes((prev) => [created, ...prev]);
          showAlert.success(`Promo code "${created.code}" created successfully.`);
        }
        setIsModalOpen(false);
        setEditingPromo(null);
      } catch (err: unknown) {
        const msg =
          typeof err === 'object' && err !== null && 'response' in err
            ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail || 'Failed to save promo code'
            : err instanceof Error
            ? err.message
            : 'Failed to save promo code';
        setFormError(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingPromo]
  );

  const handleDelete = useCallback(async (id: string) => {
    setIsDeleting(true);
    try {
      await adminPromoCodeService.deletePromoCode(id);
      setPromoCodes((prev) => prev.filter((p) => p.id !== id));
      setDeletingId(null);
      showAlert.success('Promo code deleted successfully.');
    } catch (err: unknown) {
      const msg =
        typeof err === 'object' && err !== null && 'response' in err
          ? (err as { response?: { data?: { detail?: string } } }).response?.data?.detail || 'Failed to delete promo code'
          : err instanceof Error
          ? err.message
          : 'Failed to delete promo code';
      setError(msg);
    } finally {
      setIsDeleting(false);
    }
  }, []);

  const filteredPromoCodes = useMemo(() => {
    return promoCodes.filter((item) => {
      const matchesSearch = item.code.toLowerCase().includes(searchQuery.toLowerCase().trim());
      if (!matchesSearch) return false;

      if (statusFilter === 'active') return item.is_active && item.redemption_count < item.max_redemptions;
      if (statusFilter === 'inactive') return !item.is_active;
      if (statusFilter === 'depleted') return item.redemption_count >= item.max_redemptions;
      return true;
    });
  }, [promoCodes, searchQuery, statusFilter]);

  return {
    promoCodes: filteredPromoCodes,
    rawCount: promoCodes.length,
    isLoading,
    error,
    refresh: fetchPromoCodes,
    isModalOpen,
    editingPromo,
    isSubmitting,
    formError,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSave,
    deletingId,
    setDeletingId,
    isDeleting,
    handleDelete,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
  };
};
