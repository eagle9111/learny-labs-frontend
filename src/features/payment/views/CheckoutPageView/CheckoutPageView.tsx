'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Check, Loader2, Mic, BookOpen, Shuffle } from 'lucide-react';
import { useCheckoutPage } from '../../hooks/useCheckoutPage';
import { WhishIcon } from '../../components/WhishIcon/WhishIcon';
import styles from './CheckoutPageView.module.css';

export const CheckoutPageView: React.FC = () => {
  const {
    user,
    selectedPlan,
    isLoadingPlans,
    isProcessing,
    allAgreed,
    setAllAgreed,
    handleProceedPayment,
    router,
  } = useCheckoutPage();

  const displayPrice = selectedPlan
    ? selectedPlan.isSaleActive && selectedPlan.salePrice
      ? selectedPlan.salePrice
      : selectedPlan.price
    : '$0.00';

  return (
    <div className={styles.container}>
      {/* Top Header */}
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => router.back()}
          aria-label="Return to previous page"
        >
          <ArrowLeft size={14} />
          <span>Back to Plans</span>
        </button>

        <Link href="/" className={styles.brandLink}>
          <span className={styles.brandName}>Learny Labs</span>
        </Link>

        <div className={styles.secureIconBtn} title="256-Bit SSL Encrypted Checkout">
          <ShieldCheck size={16} />
        </div>
      </header>

      {/* Centered layout */}
      <main className={styles.popupWrapper}>
        {isLoadingPlans ? (
          <div className={styles.cardLoadingState}>
            <Loader2 size={28} className={styles.cardSpinner} />
            <span className={styles.cardLoadingText}>Loading checkout details...</span>
          </div>
        ) : (
          <div className={styles.checkoutCard}>

            {/* LEFT COLUMN — Order summary */}
            <div className={styles.leftCol}>
              <div className={styles.colLabel}>Order Summary</div>

              <div className={styles.planNameRow}>
                <span className={styles.planName}>{selectedPlan?.name || 'Credit Pack'}</span>
              </div>

              <div className={styles.orderRows}>
                <div className={styles.orderRow}>
                  <span className={styles.orderKey}>Credits</span>
                  <span className={styles.orderVal}>+{selectedPlan?.credits?.toLocaleString() || '—'}</span>
                </div>
                <div className={styles.orderRow}>
                  <span className={styles.orderKey}>Expires</span>
                  <span className={styles.orderVal}>Never</span>
                </div>
                <div className={styles.orderRow}>
                  <span className={styles.orderKey}>Billing</span>
                  <span className={styles.orderVal}>One-time</span>
                </div>
              </div>

              {/* What You'll Get */}
              <div className={styles.allocationSection}>
                <div className={styles.allocationLabel}>What you&apos;ll get</div>
                <p className={styles.allocationHint}>
                  Your <strong>{selectedPlan?.credits?.toLocaleString() || '—'} credits</strong> are
                  a flexible pool — spend them on any mix below.
                </p>

                <div className={styles.allocationList}>
                  <div className={styles.allocationItem}>
                    <Mic size={15} className={styles.allocationIcon} />
                    <div className={styles.allocationText}>
                      <strong>{selectedPlan?.sessionTime || '~2 Hours 50 Mins'}</strong>
                      <span>Live AI Voice Tutoring</span>
                    </div>
                  </div>

                  <div className={styles.orRow}>
                    <span className={styles.orLine} />
                    <span className={styles.orWord}>or</span>
                    <span className={styles.orLine} />
                  </div>

                  <div className={styles.allocationItem}>
                    <BookOpen size={15} className={styles.allocationIcon} />
                    <div className={styles.allocationText}>
                      <strong>{selectedPlan?.mcqQuestions || '~680 Questions'}</strong>
                      <span>Practice MCQs &amp; Study Decks</span>
                    </div>
                  </div>

                  <div className={styles.orRow}>
                    <span className={styles.orLine} />
                    <span className={styles.orWord}>or</span>
                    <span className={styles.orLine} />
                  </div>

                  <div className={styles.allocationItem}>
                    <Shuffle size={15} className={styles.allocationIcon} />
                    <div className={styles.allocationText}>
                      <strong>Any Custom Mix</strong>
                      <span>Sessions + MCQs + Document Processing</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* DIVIDER */}
            <div className={styles.colDivider} />

            {/* RIGHT COLUMN — Payment action */}
            <div className={styles.rightCol}>
              <div className={styles.colLabel}>Payment</div>

              {/* Account */}
              <div className={styles.accountBar}>
                <div className={styles.userInitial}>
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className={styles.accountEmail}>{user?.email || 'Authenticated User'}</span>
              </div>

              {/* Gateway */}
              <div className={styles.gatewayBox}>
                <div className={styles.gatewayIconBox}>
                  <WhishIcon size={18} />
                </div>
                <div className={styles.gatewayText}>
                  <span className={styles.gatewayName}>Whish Pay</span>
                  <span className={styles.gatewayDesc}>Balance, bank card, or OTP</span>
                </div>
              </div>

              {/* Agreement */}
              <label className={styles.checkRow}>
                <input
                  type="checkbox"
                  checked={allAgreed}
                  onChange={(e) => setAllAgreed(e.target.checked)}
                  className={styles.checkbox}
                />
                <span className={styles.checkLabel}>
                  I agree to the{' '}
                  <Link href="/terms" target="_blank" className={styles.inlineLink}>Terms</Link>
                  ,{' '}
                  <Link href="/privacy" target="_blank" className={styles.inlineLink}>Privacy Policy</Link>
                  , and{' '}
                  <Link href="/refund" target="_blank" className={styles.inlineLink}>Refund Policy</Link>.
                </span>
              </label>

              {/* Total + CTA */}
              <div className={styles.totalRow}>
                <span className={styles.totalLabel}>Total Due</span>
                <span className={styles.totalAmount}>{displayPrice} USD</span>
              </div>

              <button
                type="button"
                className={styles.payBtn}
                onClick={handleProceedPayment}
                disabled={isProcessing || !allAgreed || isLoadingPlans || !selectedPlan}
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={16} className={styles.btnSpinner} />
                    <span>Connecting to Whish...</span>
                  </>
                ) : (
                  <>
                    <WhishIcon size={16} />
                    <span>Pay {displayPrice} via Whish</span>
                  </>
                )}
              </button>

              <p className={styles.secNote}>
                <ShieldCheck size={12} />
                <span>Encrypted &amp; secured by Whish Money</span>
              </p>
            </div>
          </div>
        )}
      </main>

      {/* MOBILE FIXED DOCK */}
      <aside className={styles.mobileFixedBar} aria-label="Mobile Checkout Actions">
        <label className={styles.mobileAgreementRow}>
          <input
            type="checkbox"
            checked={allAgreed}
            onChange={(e) => setAllAgreed(e.target.checked)}
            className={styles.mobileCheckbox}
          />
          <span className={styles.mobileAgreementLabel}>
            I agree to the{' '}
            <Link href="/terms" target="_blank" className={styles.inlineLink}>Terms</Link>
            ,{' '}
            <Link href="/privacy" target="_blank" className={styles.inlineLink}>Privacy</Link>
            , &amp;{' '}
            <Link href="/refund" target="_blank" className={styles.inlineLink}>Refunds</Link>.
          </span>
        </label>

        <div className={styles.mobileActionRow}>
          <div className={styles.mobilePriceGroup}>
            <span className={styles.mobilePriceLabel}>Total Due</span>
            <span className={styles.mobilePriceValue}>{displayPrice} USD</span>
          </div>

          <button
            type="button"
            className={styles.mobilePayBtn}
            onClick={handleProceedPayment}
            disabled={isProcessing || !allAgreed || isLoadingPlans || !selectedPlan}
          >
            {isProcessing ? (
              <>
                <Loader2 size={14} className={styles.btnSpinner} />
                <span>Connecting...</span>
              </>
            ) : (
              <>
                <WhishIcon size={15} />
                <span>Pay via Whish</span>
              </>
            )}
          </button>
        </div>

        <div className={styles.mobileSecNote}>
          <ShieldCheck size={11} />
          <span>Encrypted &amp; secured by Whish Money</span>
        </div>
      </aside>
    </div>
  );
};
