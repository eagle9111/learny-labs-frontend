'use client';

import React, { useState, useEffect, useMemo, FormEvent } from 'react';
import { X, Tag, Sparkles, Mic, ListChecks, ArrowRight, Clock } from 'lucide-react';
import {
  AdminPricingPlan,
  CreatePricingPlanDto,
} from '../../interfaces/admin_pricing.interface';
import styles from './AdminPricingModal.module.css';

interface AdminPricingModalProps {
  isOpen: boolean;
  initialData: AdminPricingPlan | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (dto: CreatePricingPlanDto) => Promise<void>;
}

export const AdminPricingModal: React.FC<AdminPricingModalProps> = ({
  isOpen,
  initialData,
  isSubmitting,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState<string>('Standard Pack');
  const [credits, setCredits] = useState<number>(300);
  const [priceUsd, setPriceUsd] = useState<number>(3.5);
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [isActive, setIsActive] = useState<boolean>(true);

  // Simplified Sale State
  const [isSaleActive, setIsSaleActive] = useState<boolean>(false);
  const [salePriceUsd, setSalePriceUsd] = useState<string>('');
  const [saleDurationHours, setSaleDurationHours] = useState<string>('24');
  const [customBadgeText, setCustomBadgeText] = useState<string>('');

  // Estimates
  const [customSessionTime, setCustomSessionTime] = useState<string>('');
  const [customMcq, setCustomMcq] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setCredits(initialData.credits);
      setPriceUsd(initialData.price_usd);
      setDisplayOrder(initialData.display_order);
      setIsActive(initialData.is_active);

      setIsSaleActive(initialData.is_sale_active);
      setSalePriceUsd(
        initialData.sale_price_usd !== null && initialData.sale_price_usd !== undefined
          ? initialData.sale_price_usd.toString()
          : ''
      );

      // Remaining/Duration hours
      if (initialData.remaining_hours && initialData.remaining_hours > 0) {
        setSaleDurationHours(Math.round(initialData.remaining_hours).toString());
      } else if (initialData.sale_end_date && initialData.sale_start_date) {
        const diff = (new Date(initialData.sale_end_date).getTime() - new Date(initialData.sale_start_date).getTime()) / (1000 * 3600);
        setSaleDurationHours(Math.max(1, Math.round(diff)).toString());
      } else {
        setSaleDurationHours('24');
      }

      setCustomBadgeText(initialData.badge_text || '');
      setCustomSessionTime(initialData.session_time_estimate || '');
      setCustomMcq(initialData.mcq_estimate || '');
    } else {
      setName('Credit Pack');
      setCredits(300);
      setPriceUsd(3.5);
      setDisplayOrder(0);
      setIsActive(true);

      setIsSaleActive(false);
      setSalePriceUsd('');
      setSaleDurationHours('24');
      setCustomBadgeText('');

      setCustomSessionTime('');
      setCustomMcq('');
    }
  }, [initialData, isOpen]);

  // Live estimates calculation
  const computedEstimates = useMemo(() => {
    const totalMinutes = credits || 0;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    let sessionTime = '';
    if (hours === 0) sessionTime = `~${mins} Mins Live Session`;
    else if (mins === 0) sessionTime = `~${hours} ${hours === 1 ? 'Hour' : 'Hours'} Live Session`;
    else sessionTime = `~${hours} ${hours === 1 ? 'Hour' : 'Hours'} ${mins} Mins Live Session`;

    const totalMcqs = totalMinutes * 9;
    const mcqQuestions = `~${totalMcqs.toLocaleString()} MCQ Questions`;

    return { sessionTime, mcqQuestions };
  }, [credits]);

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
    const expDate = new Date(Date.now() + hours * 3600 * 1000);
    return `${expDate.toLocaleDateString()} at ${expDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${hours}h remaining)`;
  }, [isSaleActive, saleDurationHours]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const durationHrs = isSaleActive && saleDurationHours ? parseFloat(saleDurationHours) : null;

    const dto: CreatePricingPlanDto = {
      name: name.trim(),
      credits: Number(credits),
      price_usd: Number(priceUsd),
      display_order: Number(displayOrder),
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
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <div className={styles.headerLeft}>
            <div className={styles.headerIcon}>
              <Tag size={20} />
            </div>
            <div>
              <h2 className={styles.modalTitle}>
                {initialData ? `Edit "${initialData.name}"` : 'Create New Pricing Pack'}
              </h2>
              <p className={styles.modalSubtitle}>
                Set credit tier, pricing, promotional sales, and landing page appearance.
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
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Plan Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Starter Pack, Popular Pack"
                    className={styles.input}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Display Order</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0, 1, 2..."
                    className={styles.input}
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(parseInt(e.target.value, 10) || 0)}
                  />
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
                    placeholder="e.g. 100, 300, 750"
                    className={styles.input}
                    value={credits}
                    onChange={(e) => setCredits(parseInt(e.target.value, 10) || 0)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Regular Price ($ USD) <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g. 1.50, 3.50, 12"
                    className={styles.input}
                    value={priceUsd}
                    onChange={(e) => setPriceUsd(parseFloat(e.target.value) || 0)}
                  />
                </div>
              </div>

              {/* Simplified Sale Configuration Box */}
              <div className={styles.saleCardBox}>
                <div className={styles.saleHeaderRow}>
                  <div className={styles.saleTitleGroup}>
                    <Sparkles size={16} className={styles.saleSparkleIcon} />
                    <span className={styles.saleTitle}>Promotional Sale &amp; Discount</span>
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
                          New Sale Price ($ USD) <span className={styles.required}>*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          required={isSaleActive}
                          placeholder="e.g. 1.00"
                          className={styles.input}
                          value={salePriceUsd}
                          onChange={(e) => setSalePriceUsd(e.target.value)}
                        />
                      </div>

                      <div className={styles.formGroup}>
                        <label className={styles.label}>
                          <Clock size={13} /> Sale Duration (Hours)
                        </label>
                        <input
                          type="number"
                          min="1"
                          placeholder="e.g. 24, 48, 72"
                          className={styles.input}
                          value={saleDurationHours}
                          onChange={(e) => setSaleDurationHours(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Quick Duration Buttons */}
                    <div className={styles.quickDurationRow}>
                      <span className={styles.quickDurationLabel}>Quick presets:</span>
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
                        className={`${styles.presetBtn} ${saleDurationHours === '72' ? styles.presetBtnActive : ''}`}
                        onClick={() => setSaleDurationHours('72')}
                      >
                        3 Days (72h)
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
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? 'Saving Pack...' : initialData ? 'Save Changes' : 'Create Pricing Pack'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
