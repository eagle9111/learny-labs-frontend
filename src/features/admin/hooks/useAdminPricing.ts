'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { adminPricingService } from '../services/admin_pricing.service';
import {
  AdminPricingPlan,
  CreatePricingPlanDto,
  PricingPlanCategory,
} from '../interfaces/admin_pricing.interface';
import { showAlert } from '@/core/shared/alert';

export type PricingFilterStatus = 'all' | 'active' | 'inactive' | 'sale';
export type PricingFilterCategory = 'all' | PricingPlanCategory;

export const useAdminPricing = () => {
  const [plans, setPlans] = useState<AdminPricingPlan[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<PricingFilterStatus>('all');
  const [filterCategory, setFilterCategory] = useState<PricingFilterCategory>('all');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingPlan, setEditingPlan] = useState<AdminPricingPlan | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const fetchPlans = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminPricingService.getPricingPlans();
      setPlans(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to fetch pricing plans';
      showAlert.error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    adminPricingService
      .getPricingPlans()
      .then((data) => {
        if (isMounted) {
          setPlans(data);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Failed to fetch pricing plans';
          showAlert.error(message);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const openCreateModal = useCallback(() => {
    setEditingPlan(null);
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback((plan: AdminPricingPlan) => {
    setEditingPlan(plan);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingPlan(null);
  }, []);

  const handleSavePlan = useCallback(
    async (formData: CreatePricingPlanDto) => {
      setIsSubmitting(true);
      try {
        if (editingPlan) {
          const updated = await adminPricingService.updatePricingPlan(editingPlan.id, formData);
          setPlans((prev) =>
            prev.map((p) => (p.id === editingPlan.id ? updated : p)).sort((a, b) => a.price_usd - b.price_usd)
          );
          showAlert.success(`Updated "${updated.name}" successfully.`);
        } else {
          const created = await adminPricingService.createPricingPlan(formData);
          setPlans((prev) => [...prev, created].sort((a, b) => a.price_usd - b.price_usd));
          showAlert.success(`Created "${created.name}" successfully.`);
        }
        closeModal();
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to save pricing plan';
        showAlert.error(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [editingPlan, closeModal]
  );

  const handleDeletePlan = useCallback(async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the pricing plan "${name}"?`)) {
      return;
    }
    try {
      await adminPricingService.deletePricingPlan(id);
      setPlans((prev) => prev.filter((p) => p.id !== id));
      showAlert.success(`Deleted "${name}".`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete pricing plan';
      showAlert.error(message);
    }
  }, []);

  const handleToggleActive = useCallback(async (plan: AdminPricingPlan) => {
    const nextState = !plan.is_active;
    try {
      const updated = await adminPricingService.updatePricingPlan(plan.id, { is_active: nextState });
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? updated : p)));
      showAlert.success(`Pack "${plan.name}" is now ${nextState ? 'Active' : 'Inactive'}.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update plan status';
      showAlert.error(message);
    }
  }, []);

  const handleToggleSale = useCallback(async (plan: AdminPricingPlan) => {
    const nextState = !plan.is_sale_active;
    try {
      const updated = await adminPricingService.updatePricingPlan(plan.id, { is_sale_active: nextState });
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? updated : p)));
      showAlert.success(`Sale for "${plan.name}" is now ${nextState ? 'Enabled' : 'Disabled'}.`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update sale status';
      showAlert.error(message);
    }
  }, []);

  const handleSeedDefaults = useCallback(async () => {
    try {
      await adminPricingService.seedDefaultPacks();
      await fetchPlans();
      showAlert.success('Default pricing packs verified & loaded.');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to seed default packs';
      showAlert.error(message);
    }
  }, [fetchPlans]);

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const matchesSearch =
        plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.credits.toString().includes(searchTerm) ||
        plan.price_usd.toString().includes(searchTerm);

      if (!matchesSearch) return false;

      if (filterCategory !== 'all') {
        const planCat = plan.category || PricingPlanCategory.USERS;
        if (planCat !== filterCategory) return false;
      }

      if (filterStatus === 'active') return plan.is_active;
      if (filterStatus === 'inactive') return !plan.is_active;
      if (filterStatus === 'sale') return plan.is_sale_active;

      return true;
    });
  }, [plans, searchTerm, filterStatus, filterCategory]);

  const metrics = useMemo(() => {
    const total = plans.length;
    const active = plans.filter((p) => p.is_active).length;
    const usersCount = plans.filter((p) => (p.category || PricingPlanCategory.USERS) === PricingPlanCategory.USERS).length;
    const orgCount = plans.filter((p) => p.category === PricingPlanCategory.ORG).length;
    const onSale = plans.filter((p) => p.is_sale_active && p.is_active).length;
    const maxDiscount = plans.reduce((max, p) => {
      if (p.is_sale_active && p.sale_discount_percent) {
        return Math.max(max, p.sale_discount_percent);
      }
      return max;
    }, 0);

    return { total, active, usersCount, orgCount, onSale, maxDiscount };
  }, [plans]);

  return {
    plans: filteredPlans,
    rawPlans: plans,
    metrics,
    isLoading,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    filterCategory,
    setFilterCategory,
    isModalOpen,
    editingPlan,
    isSubmitting,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSavePlan,
    handleDeletePlan,
    handleToggleActive,
    handleToggleSale,
    handleSeedDefaults,
    refreshPlans: fetchPlans,
  };
};
