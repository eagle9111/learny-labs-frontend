'use client';

import React from 'react';
import {
  Tag,
  Plus,
  Search,
  Sparkles,
  Layers,
  Percent,
  CheckCircle2,
  Calendar,
  Mic,
  ListChecks,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import { useAdminPricing, PricingFilterStatus } from '../../hooks/useAdminPricing';
import { AdminPricingModal } from '../../components/AdminPricingModal/AdminPricingModal';
import { AdminPricingPlan } from '../../interfaces/admin_pricing.interface';
import styles from './AdminPricingView.module.css';

export const AdminPricingView: React.FC = () => {
  const {
    plans,
    metrics,
    isLoading,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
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
    refreshPlans,
  } = useAdminPricing();

  const formatSaleDuration = (plan: AdminPricingPlan) => {
    if (plan.remaining_hours !== null && plan.remaining_hours !== undefined) {
      if (plan.remaining_hours <= 0) return 'Sale ended';
      if (plan.remaining_hours < 24) return `Expires in ${plan.remaining_hours} hours`;
      const days = Math.floor(plan.remaining_hours / 24);
      const hours = Math.round(plan.remaining_hours % 24);
      return `Expires in ${days}d ${hours > 0 ? `${hours}h` : ''} (${plan.remaining_hours}h total)`;
    }
    if (plan.sale_end_date) {
      return `Ends ${new Date(plan.sale_end_date).toLocaleDateString()}`;
    }
    return 'Ongoing promotional sale';
  };

  return (
    <div className={styles.container}>
      {/* 1. Metrics Grid */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={`${styles.metricIconWrapper} ${styles.iconPrimary}`}>
            <Layers size={20} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Total Plans</span>
            <span className={styles.metricValue}>{metrics.total}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={`${styles.metricIconWrapper} ${styles.iconSuccess}`}>
            <CheckCircle2 size={20} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Active on Landing</span>
            <span className={styles.metricValue}>{metrics.active}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={`${styles.metricIconWrapper} ${styles.iconPurple}`}>
            <Sparkles size={20} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Packs on Sale</span>
            <span className={styles.metricValue}>{metrics.onSale}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={`${styles.metricIconWrapper} ${styles.iconDanger}`}>
            <Percent size={20} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Max Active Discount</span>
            <span className={styles.metricValue}>{metrics.maxDiscount > 0 ? `${metrics.maxDiscount}%` : '—'}</span>
          </div>
        </div>
      </div>

      {/* 2. Actions & Filter Toolbar */}
      <div className={styles.actionsBar}>
        <div className={styles.searchFilterGroup}>
          <div className={styles.searchWrapper}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search plans by name, credits, or price..."
              className={styles.searchInput}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className={styles.filterSelect}
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as PricingFilterStatus)}
          >
            <option value="all">All Plans ({metrics.total})</option>
            <option value="active">Active Only ({metrics.active})</option>
            <option value="inactive">Inactive Only</option>
            <option value="sale">On Sale ({metrics.onSale})</option>
          </select>
        </div>

        <div className={styles.rightButtonsGroup}>
          <button type="button" className={styles.seedBtn} onClick={handleSeedDefaults} title="Verify/Seed default packs">
            <RefreshCw size={14} />
            <span>Seed Defaults</span>
          </button>
          <button type="button" className={styles.createBtn} onClick={openCreateModal}>
            <Plus size={16} />
            <span>Add Pricing Plan</span>
          </button>
        </div>
      </div>

      {/* 3. Pricing Plans Cards Grid */}
      {isLoading ? (
        <div className={styles.loadingState}>
          <span>Loading pricing plans...</span>
        </div>
      ) : plans.length === 0 ? (
        <div className={styles.emptyState}>
          <Tag size={36} color="#64748b" />
          <h3 className={styles.emptyStateTitle}>No Pricing Plans Found</h3>
          <p>Create your first pricing plan or seed the standard default packs.</p>
          <button type="button" className={styles.createBtn} onClick={openCreateModal}>
            <Plus size={16} />
            <span>Create New Plan</span>
          </button>
        </div>
      ) : (
        <div className={styles.plansGrid}>
          {plans.map((plan: AdminPricingPlan) => {
            const hasSale = plan.is_sale_active;
            const salePrice = plan.sale_price_usd;

            return (
              <div
                key={plan.id}
                className={`${styles.planCard} ${!plan.is_active ? styles.planCardInactive : ''}`}
              >
                <div>
                  {/* Top: Name & Badges */}
                  <div className={styles.cardTop}>
                    <div className={styles.planNameGroup}>
                      <h3 className={styles.planName}>{plan.name}</h3>
                      <span className={styles.orderBadge}>Display Order: #{plan.display_order}</span>
                    </div>
                    <div className={styles.statusPills}>
                      {plan.is_active ? (
                        <span className={styles.activePill}>Active</span>
                      ) : (
                        <span className={styles.inactivePill}>Draft</span>
                      )}
                      {hasSale && (
                        <span className={styles.saleBadgePill}>
                          {plan.badge_text || 'Sale'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Credits */}
                  <div className={styles.creditsValueBox}>
                    <span className={styles.creditsHuge}>{plan.credits.toLocaleString()}</span>
                    <span className={styles.creditsHugeLabel}>Credits</span>
                  </div>

                  {/* Pricing Display */}
                  <div className={styles.priceContainer}>
                    {hasSale && salePrice !== null && salePrice !== undefined ? (
                      <>
                        <span className={styles.crossedPrice}>${plan.price_usd.toFixed(2)}</span>
                        <span className={styles.salePriceHighlight}>${salePrice.toFixed(2)}</span>
                        {plan.sale_discount_percent && (
                          <span className={styles.discountPercentage}>
                            -{plan.sale_discount_percent}%
                          </span>
                        )}
                      </>
                    ) : (
                      <span className={styles.regularPrice}>${plan.price_usd.toFixed(2)}</span>
                    )}
                  </div>

                  {/* Sale Duration Banner (if on sale) */}
                  {hasSale && (
                    <div className={styles.saleDurationBanner}>
                      <div className={styles.saleDurationLabel}>
                        <Calendar size={12} />
                        <span>Sale Duration</span>
                      </div>
                      <span className={styles.saleDurationValue}>
                        {formatSaleDuration(plan)}
                      </span>
                    </div>
                  )}

                  {/* Estimates */}
                  <div className={styles.estimatesList}>
                    <div className={styles.estimateRow}>
                      <Mic size={14} color="#818cf8" />
                      <span>{plan.session_time_estimate || `~${Math.floor(plan.credits / 60)}h Live Session`}</span>
                    </div>
                    <div className={styles.estimateRow}>
                      <ListChecks size={14} color="#38bdf8" />
                      <span>{plan.mcq_estimate || `~${(plan.credits * 9).toLocaleString()} MCQ Questions`}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className={styles.cardActionsRow}>
                  <div className={styles.actionBtnGroup}>
                    {/* Toggle Active */}
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${plan.is_active ? styles.iconBtnActive : ''}`}
                      onClick={() => handleToggleActive(plan)}
                      title={plan.is_active ? 'Deactivate Pack' : 'Activate on Landing Page'}
                    >
                      {plan.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                    </button>

                    {/* Toggle Sale */}
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${plan.is_sale_active ? styles.iconBtnActive : ''}`}
                      onClick={() => handleToggleSale(plan)}
                      title={plan.is_sale_active ? 'Disable Sale' : 'Enable Sale'}
                    >
                      <Sparkles size={15} />
                    </button>

                    {/* Delete Plan */}
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeletePlan(plan.id, plan.name)}
                      title="Delete Plan"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {/* Edit Button */}
                  <button
                    type="button"
                    className={styles.editPlanBtn}
                    onClick={() => openEditModal(plan)}
                  >
                    <Edit2 size={13} className={styles.editIcon} />
                    Edit Pack
                  </button>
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
