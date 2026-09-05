'use client';

import React, { useState, useMemo, FormEvent } from 'react';
import { X, Tag, Sparkles, Mic, ListChecks, ArrowRight } from 'lucide-react';
import {
  AdminPricingPlan,
  CreatePricingPlanDto,
  PricingPlanCategory,
} from '../../interfaces/admin_pricing.interface';
import { calculateDynamicPrice } from '../../utils/pricingCalculator';
import styles from './AdminPricingModal.module.css';

interface AdminPricingModalProps {
  isOpen: boolean;
  initialData: AdminPricingPlan | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (dto: CreatePricingPlanDto) => Promise<void>;
}

interface InnerFormProps {
  initialData: AdminPricingPlan | null;
  onClose: () => void;
  onSave: (dto: CreatePricingPlanDto) => Promise<void>;
}

const AdminPricingForm: React.FC<InnerFormProps> = ({
  initialData,
  onClose,
  onSave,
}) => {
  const [mountedTime] = useState(() => Date.now());
  const [category, setCategory] = useState<PricingPlanCategory>(
    initialData?.category || PricingPlanCategory.USERS
  );
  const [credits, setCredits] = useState<number>(initialData?.credits ?? 100);
  const [priceUsd, setPriceUsd] = useState<number>(initialData?.price_usd ?? 1.0);
  const [isActive, setIsActive] = useState<boolean>(initialData?.is_active ?? true);

  // Simplified Sale State
  const [isSaleActive, setIsSaleActive] = useState<boolean>(initialData?.is_sale_active ?? false);
  const [salePriceUsd, setSalePriceUsd] = useState<string>(
    initialData?.sale_price_usd !== null && initialData?.sale_price_usd !== undefined
      ? initialData.sale_price_usd.toString()
      : ''
  );
  const [saleDurationHours, setSaleDurationHours] = useState<string>(() => {
    if (initialData?.remaining_hours && initialData.remaining_hours > 0) {
      return Math.round(initialData.remaining_hours).toString();
    }
    if (initialData?.sale_end_date && initialData?.sale_start_date) {
      const diff =
        (new Date(initialData.sale_end_date).getTime() -
          new Date(initialData.sale_start_date).getTime()) /
        (1000 * 3600);
      return Math.max(1, Math.round(diff)).toString();
    }
    return '24';
  });
  const [customBadgeText, setCustomBadgeText] = useState<string>(initialData?.badge_text || '');

  // Estimates
  const customSessionTime = initialData?.session_time_estimate || '';
  const customMcq = initialData?.mcq_estimate || '';

  // Live estimates calculation (60 Credits = $1.00, 1 Credit = 1 min live session, 25 Credits = 150 MCQs)
  const computedEstimates = useMemo(() => {
    const totalMinutes = credits || 0;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    let sessionTime = '';
    if (hours === 0) sessionTime = `~${mins} Mins Live Session`;
    else if (mins === 0) sessionTime = `~${hours} ${hours === 1 ? 'Hour' : 'Hours'} Live Session`;
    else sessionTime = `~${hours} ${hours === 1 ? 'Hour' : 'Hours'} ${mins} Mins Live Session`;

    const totalMcqs = (credits || 0) * 6;
    const mcqQuestions = `~${totalMcqs.toLocaleString()} MCQ Questions`;

    return { sessionTime, mcqQuestions };
  }, [credits]);

  const dynamicPricing = useMemo(() => {
    return calculateDynamicPrice(credits || 0);
  }, [credits]);

  const handleCreditsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10) || 0;
    setCredits(val);
    const { price } = calculateDynamicPrice(val);
    setPriceUsd(price);
  };

  // Effective parsed sale price
  const parsedSalePrice = useMemo(() => {
    if (!isSaleActive || !salePriceUsd) return null;
    const val = parseFloat(salePriceUsd);
    return isNaN(val) ? null : val;
  }, [isSaleActive, salePriceUsd]);

  // Auto-calculated discount percentage
  const autoDiscountPercent = useMemo(() => {
    if (!isSaleActive || parsedSalePrice === null || priceUsd <= 0) return null;
    return Math.round((1 - parsedSalePrice / priceUsd) * 100);
  }, [isSaleActive, parsedSalePrice, priceUsd]);

  // Auto-calculated or custom badge
  const effectiveBadge = useMemo(() => {
    if (!isSaleActive) return null;
    if (customBadgeText.trim()) return customBadgeText.trim();
    if (autoDiscountPercent && autoDiscountPercent > 0) return `${autoDiscountPercent}% OFF`;
    return 'SALE';
  }, [isSaleActive, customBadgeText, autoDiscountPercent]);

  // Expiration preview text
  const expirationPreview = useMemo(() => {
    if (!isSaleActive) return null;
    const hours = parseFloat(saleDurationHours);
    if (isNaN(hours) || hours <= 0) return 'Ongoing (No expiration)';
    const expDate = new Date(mountedTime + hours * 3600 * 1000);
    return `${expDate.toLocaleDateString()} at ${expDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${hours}h remaining)`;
  }, [isSaleActive, saleDurationHours, mountedTime]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const durationHrs = isSaleActive && saleDurationHours ? parseFloat(saleDurationHours) : null;
    const generatedName = initialData?.name || `${Number(credits).toLocaleString()} Credits`;

    const dto: CreatePricingPlanDto = {
      name: generatedName,
      category,
      credits: Number(credits),
      price_usd: Number(priceUsd),
      display_order: Math.round(Number(priceUsd) * 100),
      is_active: isActive,
      is_sale_active: isSaleActive,
      sale_price_usd: parsedSalePrice,
      sale_duration_hours: durationHrs && durationHrs > 0 ? durationHrs : undefined,
      sale_discount_percent: autoDiscountPercent,
      badge_text: effectiveBadge,
      session_time_estimate: customSessionTime.trim() || null,
      mcq_estimate: customMcq.trim() || null,
    };

    onSave(dto);
  };

  return (
    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
      {/* Header */}
      <div className={styles.modalHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <Tag size={20} />
          </div>
          <div>
            <h2 className={styles.modalTitle}>
              {initialData ? `Edit Pack (${credits.toLocaleString()} Credits)` : 'Create New Pricing Pack'}
            </h2>
            <p className={styles.modalSubtitle}>
              Set target audience (Org vs User), credit tier, pricing, and promotional sales.
            </p>
          </div>
        </div>
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit}>
        <div className={styles.modalBody}>
          {/* Left: Configuration Form */}
          <div className={styles.formSection}>
            {/* Target Audience / Category */}
            <div className={styles.formGroup}>
              <label className={styles.label}>
                Target Audience / Category <span className={styles.required}>*</span>
              </label>
              <div className={styles.categorySelector}>
                <button
                  type="button"
                  className={`${styles.categoryOption} ${category === PricingPlanCategory.USERS ? styles.categoryOptionActive : ''}`}
                  onClick={() => setCategory(PricingPlanCategory.USERS)}
                >
                  <span>👤 Individual Users / Students</span>
                </button>
                <button
                  type="button"
                  className={`${styles.categoryOption} ${category === PricingPlanCategory.ORG ? styles.categoryOptionActive : ''}`}
                  onClick={() => setCategory(PricingPlanCategory.ORG)}
                >
                  <span>🏢 Organizations & Institutions</span>
                </button>
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Credits Amount <span className={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="100, 300, 750..."
                  className={styles.input}
                  value={credits || ''}
                  onChange={handleCreditsChange}
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Regular Price (USD) <span className={styles.required}>*</span>
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="1.00, 3.00..."
                  className={styles.input}
                  value={priceUsd || ''}
                  onChange={(e) => setPriceUsd(parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
            <div className={styles.rateHintRow}>
              <span className={styles.rateHint}>
                {dynamicPricing.discountPercent > 0 ? (
                  <>
                    1 Credit ≈ {dynamicPricing.effectiveCentsPerCredit.toFixed(2)}¢ •{' '}
                    <span className={styles.volumeBadge}>
                      {dynamicPricing.discountPercent}% bulk savings applied
                    </span>
                  </>
                ) : (
                  '60 Credits = $1.00 (1 Credit ≈ 1.67¢)'
                )}
              </span>
            </div>

            {/* Live Auto Estimates Box */}
            <div className={styles.estimatesComputedBox}>
              <div className={styles.estimatesHeader}>
                <span>Computed Estimates (1 credit = 1 min live dashboard, 25 credits = 150 MCQs)</span>
              </div>
              <div className={styles.estimatesRow}>
                <div className={styles.computedPill}>
                  <Mic size={14} className={styles.calcIcon} />
                  <span>{computedEstimates.sessionTime}</span>
                </div>
                <div className={styles.computedPill}>
                  <ListChecks size={14} className={styles.calcIcon} />
                  <span>{computedEstimates.mcqQuestions}</span>
                </div>
              </div>
            </div>

            {/* Sale Settings Box */}
            <div className={styles.saleCardBox}>
              <div className={styles.saleHeaderRow}>
                <div className={styles.saleTitleGroup}>
                  <Sparkles size={16} className={styles.saleSparkleIcon} />
                  <span className={styles.saleTitle}>Promotional Sale</span>
                </div>
                <label className={styles.toggleSwitch}>
                  <input
                    type="checkbox"
                    checked={isSaleActive}
                    onChange={(e) => setIsSaleActive(e.target.checked)}
                  />
                  <span className={styles.slider} />
                </label>
              </div>

              {isSaleActive && (
                <>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label className={styles.label}>
                        Sale Price (USD) <span className={styles.required}>*</span>
                      </label>
                      <input
                        type="number"
                        required={isSaleActive}
                        min="0"
                        step="0.01"
                        placeholder="e.g. 1.00"
                        className={styles.input}
                        value={salePriceUsd}
                        onChange={(e) => setSalePriceUsd(e.target.value)}
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label}>Sale Duration (Hours)</label>
                      <input
                        type="number"
                        min="1"
                        placeholder="24"
                        className={styles.input}
                        value={saleDurationHours}
                        onChange={(e) => setSaleDurationHours(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Quick Preset Buttons */}
                  <div className={styles.presetsRow}>
                    <span className={styles.presetLabel}>Quick Presets:</span>
                    <button
                      type="button"
                      className={`${styles.presetBtn} ${saleDurationHours === '12' ? styles.presetBtnActive : ''}`}
                      onClick={() => setSaleDurationHours('12')}
                    >
                      12 Hours
                    </button>
                    <button
                      type="button"
                      className={`${styles.presetBtn} ${saleDurationHours === '24' ? styles.presetBtnActive : ''}`}
                      onClick={() => setSaleDurationHours('24')}
                    >
                      24 Hours
                    </button>
                    <button
                      type="button"
                      className={`${styles.presetBtn} ${saleDurationHours === '48' ? styles.presetBtnActive : ''}`}
                      onClick={() => setSaleDurationHours('48')}
                    >
                      48 Hours
                    </button>
                    <button
                      type="button"
                      className={`${styles.presetBtn} ${saleDurationHours === '168' ? styles.presetBtnActive : ''}`}
                      onClick={() => setSaleDurationHours('168')}
                    >
                      1 Week (168h)
                    </button>
                  </div>

                  {/* Auto Computed Summary Notice */}
                  <div className={styles.saleAutoCalculations}>
                    <div className={styles.calcRow}>
                      <span className={styles.calcLabel}>Calculated Discount:</span>
                      <span className={styles.calcValueHighlight}>
                        {autoDiscountPercent !== null ? `${autoDiscountPercent}% OFF` : '—'}
                      </span>
                    </div>
                    <div className={styles.calcRow}>
                      <span className={styles.calcLabel}>Sale Expiration:</span>
                      <span className={styles.calcValue}>{expirationPreview}</span>
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      Promo Badge Text (Optional override)
                    </label>
                    <input
                      type="text"
                      placeholder={`Default: ${autoDiscountPercent ? `${autoDiscountPercent}% OFF` : '33% OFF'}`}
                      className={styles.input}
                      maxLength={50}
                      value={customBadgeText}
                      onChange={(e) => setCustomBadgeText(e.target.value)}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Pack Visibility */}
            <div className={styles.formGroup}>
              <label className={styles.label}>Visibility on Landing Page</label>
              <select
                className={styles.select}
                value={isActive ? 'true' : 'false'}
                onChange={(e) => setIsActive(e.target.value === 'true')}
              >
                <option value="true">Active (Visible to public)</option>
                <option value="false">Inactive / Draft (Hidden from landing)</option>
              </select>
            </div>
          </div>

          {/* Right: Live Landing Preview */}
          <div className={styles.previewSection}>
            <span className={styles.previewHeading}>Live Landing Page Preview</span>

            <div className={styles.previewCard}>
              <div className={styles.previewAudienceTag}>
                {category === PricingPlanCategory.ORG ? '🏢 Organization Pack' : '👤 Individual Student Pack'}
              </div>

              {isSaleActive && effectiveBadge && (
                <div className={styles.previewBadge}>{effectiveBadge}</div>
              )}

              <div className={styles.previewCreditsRow}>
                <span className={styles.previewCreditsNumber}>{credits.toLocaleString()}</span>
                <span className={styles.previewCreditsLabel}>Credits</span>
              </div>

              <div className={styles.previewPriceRow}>
                {isSaleActive && parsedSalePrice !== null ? (
                  <>
                    <span className={styles.previewOriginalPrice}>${priceUsd.toFixed(2)}</span>
                    <span className={styles.previewSalePrice}>${parsedSalePrice.toFixed(2)}</span>
                  </>
                ) : (
                  <span className={styles.previewSalePrice}>${priceUsd.toFixed(2)}</span>
                )}
              </div>

              <div className={styles.previewCalcs}>
                <div className={styles.previewCalcItem}>
                  <Mic size={14} />
                  <span>{customSessionTime || computedEstimates.sessionTime}</span>
                </div>
                <div className={styles.previewCalcItem}>
                  <ListChecks size={14} />
                  <span>{customMcq || computedEstimates.mcqQuestions}</span>
                </div>
              </div>

              <button type="button" className={styles.previewActionBtn}>
                <span>Get Started</span>
                <ArrowRight size={13} className={styles.previewArrow} />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={styles.saveBtn}
          >
            <span>{initialData ? 'Update Plan' : 'Create Plan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export const AdminPricingModal: React.FC<AdminPricingModalProps> = ({
  isOpen,
  initialData,
  onClose,
  onSave,
}) => {
  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <AdminPricingForm
        key={initialData?.id || 'new'}
        initialData={initialData}
        onClose={onClose}
        onSave={onSave}
      />
    </div>
  );
};
