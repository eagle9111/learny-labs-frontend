'use client';

import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Search,
  Edit2,
  Trash2,
} from 'lucide-react';
import {
  useAdminPricing,
  PricingFilterStatus,
  PricingFilterCategory,
} from '../../hooks/useAdminPricing';
import { AdminPricingModal } from '../../components/AdminPricingModal/AdminPricingModal';
import { AdminPricingPlan, PricingPlanCategory } from '../../interfaces/admin_pricing.interface';
import styles from './AdminPricingView.module.css';

export const AdminPricingView: React.FC = () => {
  const [mountTime] = useState(() => Date.now());

  const {
    plans,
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
  } = useAdminPricing();

  const getSaleDurationLeft = (plan: AdminPricingPlan): string => {
    if (plan.remaining_hours !== null && plan.remaining_hours !== undefined) {
      if (plan.remaining_hours <= 0) return 'Ended';
      if (plan.remaining_hours < 1) return '< 1h left';
      if (plan.remaining_hours < 24) return `${Math.round(plan.remaining_hours)}h left`;
      const days = Math.floor(plan.remaining_hours / 24);
      const hours = Math.round(plan.remaining_hours % 24);
      return `${days}d ${hours > 0 ? `${hours}h ` : ''}left`;
    }
    if (plan.sale_end_date) {
      const diff = (new Date(plan.sale_end_date).getTime() - mountTime) / (1000 * 3600);
      if (diff <= 0) return 'Ended';
      if (diff < 1) return '< 1h left';
      if (diff < 24) return `${Math.round(diff)}h left`;
      const days = Math.floor(diff / 24);
      return `${days}d left`;
    }
    return 'Ongoing';
  };

  return (
    <div className={styles.container}>
      {/* 1. Header & Summary Stats */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>Pricing Plans</h1>
          <p className={styles.subtitle}>
            Manage credit packages for individual students and enterprise organizations.
          </p>
        </div>

        {/* Minimalist Summary Stats (No Badges) */}
        <div className={styles.summaryBar}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Total:</span>
            <span className={styles.summaryValue}>{metrics.total}</span>
          </div>
          <span className={styles.summaryDot}>•</span>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Users:</span>
            <span className={styles.summaryValue}>{metrics.usersCount}</span>
          </div>
          <span className={styles.summaryDot}>•</span>
          <div className={styles.summaryItem}>
            <span className={styles.summaryLabel}>Organizations:</span>
            <span className={styles.summaryValue}>{metrics.orgCount}</span>
          </div>
          {metrics.onSale > 0 && (
            <>
              <span className={styles.summaryDot}>•</span>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>On Sale:</span>
                <span className={styles.summaryValueSale}>{metrics.onSale}</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Actions & Filter Toolbar */}
      <div className={styles.actionsBar}>
        <div className={styles.searchFilterGroup}>
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by name, credits, or price..."
              className={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Audience Filter */}
          <select
            className={styles.filterSelect}
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as PricingFilterCategory)}
            aria-label="Filter by audience"
          >
            <option value="all">All Audiences ({metrics.total})</option>
            <option value={PricingPlanCategory.USERS}>Users Only ({metrics.usersCount})</option>
            <option value={PricingPlanCategory.ORG}>Organizations Only ({metrics.orgCount})</option>
          </select>

          {/* Status Filter */}
          <select
            className={styles.filterSelect}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as PricingFilterStatus)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active ({metrics.active})</option>
            <option value="inactive">Draft Only</option>
            <option value="sale">On Sale ({metrics.onSale})</option>
          </select>
        </div>

        <div className={styles.rightButtonsGroup}>
          <button type="button" className={styles.createBtn} onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Pricing Plan</span>
          </button>
        </div>
      </div>

      {/* 3. Extremely Clear, Pro-Level Pricing Cards (Zero Badges) */}
      {isLoading ? (
        <div className={styles.loadingState}>
          <span>Loading pricing plans...</span>
        </div>
      ) : plans.length === 0 ? (
        <div className={styles.emptyState}>
          <Tag size={36} color="#64748b" />
          <h3 className={styles.emptyStateTitle}>No Pricing Plans Found</h3>
          <p>No plans match your current filters. Create a new plan to get started.</p>
          <button type="button" className={styles.createBtn} onClick={openCreateModal}>
            <Plus size={16} />
            <span>Create New Plan</span>
          </button>
        </div>
      ) : (
        <div className={styles.plansGrid}>
          {plans.map((plan: AdminPricingPlan) => {
            const isOrg = plan.category === PricingPlanCategory.ORG;
            const hasSale = plan.is_sale_active && plan.sale_price_usd !== null && plan.sale_price_usd !== undefined;

            return (
              <div
                key={plan.id}
                className={`${styles.planCard} ${!plan.is_active ? styles.planCardInactive : ''}`}
              >
                {/* Card Header: Plan Name & Audience Text (No Badges) */}
                <div className={styles.cardHeader}>
                  <div className={styles.titleArea}>
                    <h3 className={styles.planName}>{plan.name || `${plan.credits.toLocaleString()} Credits`}</h3>
                    <span className={styles.categorySubtext}>
                      {isOrg ? 'Organization' : 'Individual User'}
                    </span>
                  </div>

                  {/* Clean Status Switch / Link (No Badge) */}
                  <button
                    type="button"
                    className={`${styles.statusBtn} ${plan.is_active ? styles.statusBtnActive : styles.statusBtnDraft}`}
                    onClick={() => handleToggleActive(plan)}
                    title={plan.is_active ? 'Click to deactivate' : 'Click to activate'}
                  >
                    <span className={styles.statusDot} />
                    <span>{plan.is_active ? 'Active' : 'Draft'}</span>
                  </button>
                </div>

                {/* Price, Sale & Duration Left (No Badges) */}
                <div className={styles.pricingSection}>
                  <div className={styles.pricingMainRow}>
                    <div className={styles.priceContainer}>
                      {hasSale ? (
                        <div className={styles.salePriceStack}>
                          <div className={styles.priceRow}>
                            <span className={styles.priceCrossed}>${plan.price_usd.toFixed(2)}</span>
                            <span className={styles.priceSale}>${plan.sale_price_usd?.toFixed(2)}</span>
                          </div>
                          <div className={styles.saleMetaRow}>
                            <span className={styles.saleActiveIndicator}>Sale active</span>
                            <span className={styles.metaDot}>•</span>
                            <span className={styles.durationLeft}>{getSaleDurationLeft(plan)}</span>
                            {plan.sale_discount_percent && (
                              <>
                                <span className={styles.metaDot}>•</span>
                                <span className={styles.discountText}>{plan.sale_discount_percent}% off</span>
                              </>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className={styles.normalPriceRow}>
                          <span className={styles.priceRegular}>${plan.price_usd.toFixed(2)}</span>
                        </div>
                      )}
                    </div>

                    <div className={styles.creditsContainer}>
                      <span className={styles.creditsNumber}>{plan.credits.toLocaleString()}</span>
                      <span className={styles.creditsLabel}>credits</span>
                    </div>
                  </div>
                </div>

                {/* Value Estimates */}
                <div className={styles.estimatesText}>
                  <span>
                    {plan.session_time_estimate || (() => {
                      const hrs = Math.floor(plan.credits / 60);
                      const mins = plan.credits % 60;
                      if (hrs === 0) return `~${mins}m Live`;
                      if (mins === 0) return `~${hrs}h Live`;
                      return `~${hrs}h ${mins}m Live`;
                    })()}
                  </span>
                  <span className={styles.estimatesDot}>•</span>
                  <span>
                    {plan.mcq_estimate || `~${(plan.credits * 4).toLocaleString()} MCQs`}
                  </span>
                </div>

                {/* Clean Footer Actions */}
                <div className={styles.cardFooter}>
                  <span className={styles.orderText}>${plan.price_usd.toFixed(2)} Regular</span>

                  <div className={styles.actionsGroup}>
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeletePlan(plan.id, plan.name || `${plan.credits} Credits`)}
                      title="Delete plan"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      type="button"
                      className={styles.editBtn}
                      onClick={() => openEditModal(plan)}
                    >
                      <Edit2 size={13} />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 4. Edit/Create Modal */}
      <AdminPricingModal
        isOpen={isModalOpen}
        initialData={editingPlan}
        isSubmitting={isSubmitting}
        onClose={closeModal}
        onSave={handleSavePlan}
      />
    </div>
  );
};
