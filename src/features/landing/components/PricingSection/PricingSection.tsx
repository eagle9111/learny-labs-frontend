'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Mic, ListChecks, Loader2 } from 'lucide-react';
import { usePricing, PricingPack } from '../../hooks/usePricing';
import { useAuthStore } from '@/core/store/authStore';
import { usePaymentFunds } from '@/features/payment/hooks/usePaymentFunds';
import { usePaymentReturnHandler } from '@/features/payment/hooks/usePaymentReturnHandler';
import { usePaymentStore } from '@/features/payment/store/paymentStore';
import { BillingModal } from '@/features/payment/components/BillingModal/BillingModal';
import { WhishIcon } from '@/features/payment/components/WhishIcon/WhishIcon';
import { PaymentConfirmModal } from '@/features/payment/components/PaymentConfirmModal/PaymentConfirmModal';
import { paymentApi } from '@/core/apis/payment.api';
import { PaymentCurrency } from '@/features/payment/enums/payment.enums';
import { showAlert } from '@/core/shared/alert';
import { LANDING_ANIMATION, getLandingTransition } from '../../constants/animation.constants';
import styles from './PricingSection.module.css';

export const PricingSection: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const user = useAuthStore((state) => state.user);
  const { credits, refreshFunds } = usePaymentFunds();
  const openBillingModal = usePaymentStore((state) => state.openBillingModal);
  const [checkingOutPackId, setCheckingOutPackId] = useState<string | null>(null);
  const [selectedPackForConfirm, setSelectedPackForConfirm] = useState<PricingPack | null>(null);

  const {
    packs,
    activeCategory,
    setActiveCategory,
    activeTabConfig,
    categories,
    isLoading,
  } = usePricing();

  // Reconcile return from payment gateway (success or failure)
  usePaymentReturnHandler();

  const handleOpenCheckoutModal = (pack: PricingPack) => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/checkout?plan_id=${pack.id}`)}`);
      return;
    }
    router.push(`/checkout?plan_id=${pack.id}`);
  };

  const handleConfirmCheckout = async () => {
    if (!selectedPackForConfirm) return;
    const packId = selectedPackForConfirm.id;

    try {
      setCheckingOutPackId(packId);
      const redirectUrl =
        typeof window !== 'undefined'
          ? `${window.location.origin}/pricing?status=success`
          : undefined;

      const idempotencyKey = `whish_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const res = await paymentApi.checkoutWhish({
        plan_id: packId,
        currency: PaymentCurrency.USD,
        custom_redirect_url: redirectUrl,
        idempotency_key: idempotencyKey,
      });

      const paymentRedirectUrl = res?.collect_url || res?.checkout_url;
      if (paymentRedirectUrl) {
        window.location.href = paymentRedirectUrl;
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Unable to initiate checkout. Please try again.';
      showAlert.error(msg);
      setCheckingOutPackId(null);
    }
  };

  return (
    <section id="pricing" className={styles.sectionContainer}>
      {/* Rounded Black Background Surface */}
      <div className={styles.roundedBlackSurface}>
        {/* Clean Header with Title & Simple Switch on the Right */}
        <motion.div
          className={styles.header}
          initial={LANDING_ANIMATION.initial}
          whileInView={LANDING_ANIMATION.whileInView}
          viewport={LANDING_ANIMATION.viewport}
          transition={getLandingTransition(0)}
        >
          <h2 className={styles.title}>Pricing</h2>

          {/* Simple switch on the right side of the title (rendered when multiple categories exist) */}
          {categories.length > 1 && (
            <div
              className={styles.simpleSwitch}
              role="tablist"
              aria-label="Pricing audience switcher"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`${styles.switchBtn} ${isActive ? styles.switchBtnActive : ''}`}
                    onClick={() => setActiveCategory(cat.key)}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activePricingTabIndicator"
                        className={styles.activePill}
                        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                      />
                    )}
                    <span className={styles.switchText}>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Authenticated user current balance display */}
        {user && (
          <button
            type="button"
            className={styles.userBalanceBar}
            onClick={() => openBillingModal()}
            title="Click to view balance details, transaction history, and transfers"
          >
            <span className={styles.userBalanceLabel}>Your Balance:</span>
            <span className={styles.userBalanceAmount}>{credits.toLocaleString()} Credits</span>
          </button>
        )}

        {/* Dynamic Credit Packs Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            className={styles.packsGrid}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {isLoading ? (
              <div className={styles.loadingContainer}>
                <Loader2 size={32} className={styles.spinnerIcon} />
                <span className={styles.loadingText}>Loading pricing plans...</span>
              </div>
            ) : packs.length === 0 ? (
              <div className={styles.emptyContainer}>
                <p className={styles.emptyText}>
                  No active credit plans available at the moment.
                </p>
              </div>
            ) : (
              packs.map((pack: PricingPack, idx: number) => {
                const isSale = pack.isSaleActive && pack.salePrice;

                return (
                  <motion.div
                    key={pack.id}
                    className={styles.packCard}
                    initial={LANDING_ANIMATION.initial}
                    animate={LANDING_ANIMATION.animate}
                    transition={getLandingTransition(idx * 0.08)}
                  >
                    {/* Promotional Sale Badge */}
                    {isSale && (pack.badgeText || pack.saleDiscountPercent) && (
                      <span className={styles.promoBadge}>
                        {pack.badgeText || `${pack.saleDiscountPercent}% OFF`}
                      </span>
                    )}

                    {/* Credits Header */}
                    <div className={styles.cardHeader}>
                      <span className={styles.creditsAmount}>{pack.credits.toLocaleString()}</span>
                      <span className={styles.creditsLabel}>Credits</span>
                    </div>

                    {/* Price Display */}
                    <div className={styles.priceRow}>
                      {isSale ? (
                        <>
                          <span className={styles.originalPriceCrossed}>{pack.price}</span>
                          <span className={styles.priceText}>{pack.salePrice}</span>
                        </>
                      ) : (
                        <span className={styles.priceText}>{pack.price}</span>
                      )}
                    </div>

                    {/* Calculations */}
                    <div className={styles.calcsList}>
                      <div className={styles.calcItem}>
                        <Mic size={16} className={styles.calcIcon} />
                        <span className={styles.calcText}>{pack.sessionTime}</span>
                      </div>
                      <div className={styles.orDivider}>
                        <span className={styles.orText}>or</span>
                      </div>
                      <div className={styles.calcItem}>
                        <ListChecks size={16} className={styles.calcIcon} />
                        <span className={styles.calcText}>{pack.mcqQuestions}</span>
                      </div>
                    </div>

                    {/* Action CTA with Checkout for Logged-In Users */}
                    <div className={styles.cardActionRow}>
                      {user ? (
                        <button
                          type="button"
                          className={styles.cardActionBtn}
                          onClick={() => handleOpenCheckoutModal(pack)}
                          disabled={checkingOutPackId === pack.id}
                        >
                          {checkingOutPackId === pack.id ? (
                            <>
                              <Loader2 size={16} className={styles.btnSpinner} />
                              <span>Redirecting to Whish...</span>
                            </>
                          ) : (
                            <>
                              <WhishIcon size={14} className={styles.whishBtnIcon} />
                              <span>Pay via Whish</span>
                              <ArrowRight size={14} className={styles.btnArrow} />
                            </>
                          )}
                        </button>
                      ) : (
                        <Link href="/login?redirect=/pricing" className={styles.cardActionBtn}>
                          <WhishIcon size={14} className={styles.whishBtnIcon} />
                          <span>Pay via Whish</span>
                          <ArrowRight size={14} className={styles.btnArrow} />
                        </Link>
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>

        {/* Note: Mix services & billed individually */}
        {packs.length > 0 && (
          <motion.div
            className={styles.noteContainer}
            initial={LANDING_ANIMATION.initial}
            whileInView={LANDING_ANIMATION.whileInView}
            viewport={LANDING_ANIMATION.viewport}
            transition={getLandingTransition(0.15)}
          >
            <p className={styles.noteText}>
              Live sessions and MCQ estimates represent standalone usage. You can mix and match services freely as each service is billed separately based on your actual usage.
            </p>
          </motion.div>
        )}
      </div>

      {/* Pre-Payment Legal & Confirmation Modal */}
      <PaymentConfirmModal
        isOpen={selectedPackForConfirm !== null}
        onClose={() => setSelectedPackForConfirm(null)}
        onConfirm={handleConfirmCheckout}
        pack={selectedPackForConfirm}
        isProcessing={checkingOutPackId !== null}
      />

      {/* Global Billing & Transactions Modal */}
      <BillingModal />
    </section>
  );
};
