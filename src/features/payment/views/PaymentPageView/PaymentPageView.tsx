'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Zap,
  Send,
  History,
  ShoppingCart,
  Mic,
  ListChecks,
  DollarSign,
  ShieldCheck,
  Check,
  Search,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  Clock,
  Sparkles,
  CreditCard,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/core/shared/components/Navbar/Navbar';
import { usePaymentFunds } from '../../hooks/usePaymentFunds';
import { usePaymentCheckout } from '../../hooks/usePaymentCheckout';
import { useCreditTransfer } from '../../hooks/useCreditTransfer';
import { usePaymentHistory } from '../../hooks/usePaymentHistory';
import { PaymentPageTab } from '../../enums/payment.enums';
import { PaymentConfirmModal } from '../../components/PaymentConfirmModal/PaymentConfirmModal';
import styles from './PaymentPageView.module.css';

export const PaymentPageView: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<PaymentPageTab>(PaymentPageTab.BUY);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);

  const { credits, funds, refreshFunds } = usePaymentFunds();
  const {
    plans,
    isLoadingPlans,
    selectedPlanId,
    selectedPlan,
    setSelectedPlanId,
    isCheckingOut,
    handleInitiateCheckout,
    reconcileTransaction,
  } = usePaymentCheckout();

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
    selectedRecipient,
    handleSelectRecipient,
    handleClearRecipient,
    transferAmount,
    setTransferAmount,
    note,
    setNote,
    isSubmitting: isTransferring,
    handleTransfer,
    transferHistory,
    minCredits,
  } = useCreditTransfer(credits);

  const { transactions, isLoading: isLoadingTx, refreshHistory } = usePaymentHistory(1, 20);

  // Check URL params for checkout returns or tab switches
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'transfer') {
      setActiveTab(PaymentPageTab.TRANSFER);
    } else if (tabParam === 'history') {
      setActiveTab(PaymentPageTab.HISTORY);
    }

    const txId = searchParams.get('transaction_id') || searchParams.get('externalId') || searchParams.get('external_id');
    if (txId) {
      reconcileTransaction(txId).then(() => {
        refreshHistory();
        refreshFunds();
      });
    }
  }, [searchParams, reconcileTransaction, refreshHistory, refreshFunds]);

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className={styles.container}>
      <Navbar
        title="Study Credits & Billing"
        hideMenuOnDesktop={false}
        showProjectSelector={false}
      />

      <div className={styles.mainArea}>
        <div className={styles.scrollArea}>
          <div className={styles.contentWrapper}>
            {/* Hero Balance Card */}
            <div className={styles.heroCard}>
              <div className={styles.heroBackgroundAura} />
              <div className={styles.heroContent}>
                <div className={styles.heroTopRow}>
                  <div className={styles.balanceMeta}>
                    <div className={styles.balanceBadge}>
                      <Zap size={13} fill="currentColor" />
                      <span>Available Study Credits</span>
                    </div>
                    <div className={styles.balanceValueRow}>
                      <span className={styles.balanceNumber}>
                        {credits.toLocaleString()}
                      </span>
                      <span className={styles.balanceUnit}>Credits</span>
                    </div>
                  </div>

                  <div className={styles.heroActions}>
                    <button
                      type="button"
                      className={styles.topUpActionBtn}
                      onClick={() => setActiveTab(PaymentPageTab.BUY)}
                    >
                      <ShoppingCart size={16} />
                      <span>Top Up Credits</span>
                    </button>
                    <button
                      type="button"
                      className={styles.transferActionBtn}
                      onClick={() => setActiveTab(PaymentPageTab.TRANSFER)}
                    >
                      <Send size={15} />
                      <span>Send to Peer</span>
                    </button>
                  </div>
                </div>

                {/* Estimates row computed from backend */}
                <div className={styles.estimatesRow}>
                  <div className={styles.estimateChip}>
                    <div className={styles.estimateIconWrap}>
                      <Mic size={17} />
                    </div>
                    <div className={styles.estimateContent}>
                      <span className={styles.estimateLabel}>Socratic Voice Tutoring</span>
                      <span className={styles.estimateValue}>
                        {funds?.session_minutes_estimate || `~${credits} Minutes`}
                      </span>
                    </div>
                  </div>

                  <div className={styles.estimateChip}>
                    <div className={styles.estimateIconWrap}>
                      <ListChecks size={17} />
                    </div>
                    <div className={styles.estimateContent}>
                      <span className={styles.estimateLabel}>Practice MCQs</span>
                      <span className={styles.estimateValue}>
                        {funds?.mcq_questions_estimate || `~${(credits * 6).toLocaleString()} Questions`}
                      </span>
                    </div>
                  </div>

                  <div className={styles.estimateChip}>
                    <div className={styles.estimateIconWrap}>
                      <DollarSign size={17} />
                    </div>
                    <div className={styles.estimateContent}>
                      <span className={styles.estimateLabel}>Estimated Value</span>
                      <span className={styles.estimateValue}>
                        {funds?.usd_value_estimate || `$${(credits / 60).toFixed(2)} USD`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className={styles.tabsNav} role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === PaymentPageTab.BUY}
                className={`${styles.tabBtn} ${activeTab === PaymentPageTab.BUY ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(PaymentPageTab.BUY)}
              >
                <ShoppingCart size={15} />
                <span>Top Up Credits</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === PaymentPageTab.TRANSFER}
                className={`${styles.tabBtn} ${activeTab === PaymentPageTab.TRANSFER ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(PaymentPageTab.TRANSFER)}
              >
                <Send size={15} />
                <span>Transfer Credits</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === PaymentPageTab.HISTORY}
                className={`${styles.tabBtn} ${activeTab === PaymentPageTab.HISTORY ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(PaymentPageTab.HISTORY)}
              >
                <History size={15} />
                <span>Payment History</span>
              </button>
            </div>

            {/* TAB 1: BUY CREDITS (WHISH PAY) */}
            {activeTab === PaymentPageTab.BUY && (
              <div>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Select a Study Credit Pack</h2>
                  <p className={styles.sectionSubtitle}>
                    Instant top-up with Whish Pay. Credits never expire and apply to all live voice sessions and adaptive quizzes.
                  </p>
                </div>

                {isLoadingPlans ? (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIconWrap}>
                      <Loader2 size={24} className="spin-icon" />
                    </div>
                    <p className={styles.emptySubtitle}>Loading credit packs...</p>
                  </div>
                ) : plans.length === 0 ? (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIconWrap}>
                      <Sparkles size={24} />
                    </div>
                    <h3 className={styles.emptyTitle}>No Credit Packs Available</h3>
                    <p className={styles.emptySubtitle}>
                      There are currently no active packs for this category.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className={styles.packsGrid}>
                      {plans.map((pack) => {
                        const isSelected = selectedPlanId === pack.id;
                        const isSale = pack.isSaleActive && pack.salePrice;

                        return (
                          <div
                            key={pack.id}
                            className={`${styles.packCard} ${isSelected ? styles.packCardSelected : ''}`}
                            onClick={() => setSelectedPlanId(pack.id)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                setSelectedPlanId(pack.id);
                              }
                            }}
                          >
                            {isSale && (
                              <span className={styles.packBadge}>
                                {pack.badgeText || `${pack.saleDiscountPercent}% OFF`}
                              </span>
                            )}

                            <div className={styles.packHeader}>
                              <span className={styles.packCredits}>
                                {pack.credits.toLocaleString()}
                              </span>
                              <span className={styles.packCreditsLabel}>Credits</span>
                            </div>

                            <div className={styles.packPriceRow}>
                              {isSale && (
                                <span className={styles.originalPrice}>{pack.price}</span>
                              )}
                              <span className={styles.packPrice}>
                                {isSale ? pack.salePrice : pack.price}
                              </span>
                            </div>

                            <div className={styles.packBenefits}>
                              <div className={styles.packBenefitItem}>
                                <Mic size={14} className={styles.benefitIcon} />
                                <span>{pack.sessionTime}</span>
                              </div>
                              <div className={styles.packBenefitItem}>
                                <ListChecks size={14} className={styles.benefitIcon} />
                                <span>{pack.mcqQuestions}</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              className={`${styles.packSelectBtn} ${isSelected ? styles.packSelectBtnSelected : ''}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedPlanId(pack.id);
                              }}
                            >
                              {isSelected ? (
                                <>
                                  <Check size={14} />
                                  <span>Selected</span>
                                </>
                              ) : (
                                <span>Select Pack</span>
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Checkout Panel */}
                    {selectedPlan && (
                      <div className={styles.checkoutPanel}>
                        <div className={styles.checkoutSummary}>
                          <span className={styles.checkoutTitle}>
                            Selected: {selectedPlan.name || `${selectedPlan.credits.toLocaleString()} Credits`}
                          </span>
                          <span className={styles.checkoutSubtitle}>
                            Pay {selectedPlan.isSaleActive && selectedPlan.salePrice ? selectedPlan.salePrice : selectedPlan.price} via Whish Pay gateway (Instant account credit)
                          </span>
                        </div>

                        <div className={styles.checkoutActions}>
                          <button
                            type="button"
                            className={styles.whishButton}
                            onClick={() => router.push(`/checkout?plan_id=${selectedPlan.id}`)}
                            disabled={isCheckingOut}
                          >
                            <CreditCard size={17} />
                            <span>
                              Proceed to Checkout
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB 2: TRANSFER CREDITS */}
            {activeTab === PaymentPageTab.TRANSFER && (
              <div className={styles.transferCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Transfer Study Credits to a Peer</h2>
                  <p className={styles.sectionSubtitle}>
                    Send credits instantly to any active Learny Labs student or peer. Minimum transfer is {minCredits} credits.
                  </p>
                </div>

                {/* Recipient Selection */}
                <div className={styles.formGroup}>
                  <label htmlFor="recipientSearch" className={styles.formLabel}>
                    Recipient (Search by Name, Email, or User ID)
                  </label>

                  {selectedRecipient ? (
                    <div className={styles.selectedRecipientCard}>
                      <div className={styles.selectedRecipientInfo}>
                        <div className={styles.selectedAvatar}>
                          {selectedRecipient.full_name?.charAt(0).toUpperCase() ||
                            selectedRecipient.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.recipientName}>
                            {selectedRecipient.full_name || 'Student'}
                          </div>
                          <div className={styles.recipientEmail}>
                            {selectedRecipient.email}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={styles.clearRecipientBtn}
                        onClick={handleClearRecipient}
                        title="Change recipient"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className={styles.inputWrap}>
                      <Search size={16} className={styles.inputIcon} />
                      <input
                        id="recipientSearch"
                        type="text"
                        className={styles.formInput}
                        placeholder="Type student email, name, or UUID..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoComplete="off"
                      />
                    </div>
                  )}

                  {!selectedRecipient && isSearching && (
                    <span className={styles.formHint}>Searching users...</span>
                  )}

                  {!selectedRecipient && searchResults.length > 0 && (
                    <div className={styles.searchResultsList}>
                      {searchResults.map((rec) => (
                        <button
                          key={rec.id}
                          type="button"
                          className={styles.recipientResultItem}
                          onClick={() => handleSelectRecipient(rec)}
                        >
                          <div className={styles.recipientResultMeta}>
                            <span className={styles.recipientName}>
                              {rec.full_name || 'Learny Labs Student'}
                            </span>
                            <span className={styles.recipientEmail}>{rec.email}</span>
                          </div>
                          <Check size={14} color="#10b981" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Amount Input */}
                <div className={styles.formGroup}>
                  <label htmlFor="creditAmountInput" className={styles.formLabel}>
                    Credits to Send (Minimum: {minCredits})
                  </label>
                  <input
                    id="creditAmountInput"
                    type="number"
                    min={minCredits}
                    max={credits}
                    className={styles.formInput}
                    value={transferAmount}
                    onChange={(e) =>
                      setTransferAmount(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    placeholder="Enter credits amount (e.g. 50)"
                  />

                  <div className={styles.quickPillsRow}>
                    <button
                      type="button"
                      className={styles.quickPill}
                      onClick={() => setTransferAmount(50)}
                    >
                      50 Credits
                    </button>
                    <button
                      type="button"
                      className={styles.quickPill}
                      onClick={() => setTransferAmount(100)}
                    >
                      100 Credits
                    </button>
                    <button
                      type="button"
                      className={styles.quickPill}
                      onClick={() => setTransferAmount(250)}
                    >
                      250 Credits
                    </button>
                    <button
                      type="button"
                      className={styles.quickPill}
                      onClick={() => setTransferAmount(500)}
                    >
                      500 Credits
                    </button>
                    {credits >= minCredits && (
                      <button
                        type="button"
                        className={styles.quickPill}
                        onClick={() => setTransferAmount(credits)}
                      >
                        All Available ({credits.toLocaleString()})
                      </button>
                    )}
                  </div>
                </div>

                {/* Note */}
                <div className={styles.formGroup}>
                  <label htmlFor="transferNote" className={styles.formLabel}>
                    Transfer Note (Optional)
                  </label>
                  <input
                    id="transferNote"
                    type="text"
                    maxLength={200}
                    className={styles.formInput}
                    placeholder="e.g. For study group session or quiz sharing"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className={styles.transferSubmitBtn}
                  onClick={handleTransfer}
                  disabled={
                    isTransferring ||
                    !selectedRecipient ||
                    !transferAmount ||
                    Number(transferAmount) < minCredits ||
                    Number(transferAmount) > credits
                  }
                >
                  <Send size={16} />
                  <span>
                    {isTransferring
                      ? 'Processing Transfer...'
                      : `Transfer ${transferAmount ? Number(transferAmount).toLocaleString() : 0} Credits`}
                  </span>
                </button>

                {/* Recent Transfers List */}
                {transferHistory.length > 0 && (
                  <div className={styles.historyCard}>
                    <div className={styles.tableWrap}>
                      <table className={styles.historyTable}>
                        <thead>
                          <tr>
                            <th>Type</th>
                            <th>Peer</th>
                            <th>Credits</th>
                            <th>Date</th>
                            <th>Note</th>
                          </tr>
                        </thead>
                        <tbody>
                          {transferHistory.map((item) => {
                            const isSent = item.direction === 'sent';
                            return (
                              <tr key={item.transfer_id}>
                                <td>
                                  {isSent ? (
                                    <span className={styles.statusFailed}>
                                      <ArrowUpRight size={12} /> Sent
                                    </span>
                                  ) : (
                                    <span className={styles.statusSuccess}>
                                      <ArrowDownLeft size={12} /> Received
                                    </span>
                                  )}
                                </td>
                                <td>{item.other_user_name || item.other_user_email}</td>
                                <td>
                                  <strong>
                                    {isSent ? '-' : '+'}
                                    {item.credits.toLocaleString()}
                                  </strong>
                                </td>
                                <td>{formatDate(item.created_at)}</td>
                                <td>{item.note || '—'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: TRANSACTION HISTORY */}
            {activeTab === PaymentPageTab.HISTORY && (
              <div className={styles.historyCard}>
                <div className={`${styles.sectionHeader} ${styles.historyHeader}`}>
                  <h2 className={styles.sectionTitle}>Whish Pay Transaction History</h2>
                  <p className={styles.sectionSubtitle}>
                    Official record of all study credit purchases and settlements.
                  </p>
                </div>

                {isLoadingTx ? (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIconWrap}>
                      <Clock size={24} />
                    </div>
                    <p className={styles.emptySubtitle}>Loading transaction history...</p>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className={styles.emptyState}>
                    <div className={styles.emptyIconWrap}>
                      <ShieldCheck size={24} />
                    </div>
                    <h3 className={styles.emptyTitle}>No Transactions Yet</h3>
                    <p className={styles.emptySubtitle}>
                      You haven&apos;t made any purchases yet. Top up credits to view payment logs and invoices here.
                    </p>
                  </div>
                ) : (
                  <div className={styles.tableWrap}>
                    <table className={styles.historyTable}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Reference</th>
                          <th>Gateway</th>
                          <th>Credits</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx) => {
                          const isSuccess = tx.status === 'success';
                          const isPending = tx.status === 'pending';

                          return (
                            <tr key={tx.id}>
                              <td>{formatDate(tx.created_at)}</td>
                              <td>
                                <code>{tx.external_id || tx.id.slice(0, 12)}</code>
                              </td>
                              <td>Whish Pay</td>
                              <td>
                                <strong>+{tx.credits.toLocaleString()}</strong>
                              </td>
                              <td>${tx.amount.toFixed(2)} USD</td>
                              <td>
                                {isSuccess && (
                                  <span className={styles.statusSuccess}>
                                    <Check size={12} /> Success
                                  </span>
                                )}
                                {isPending && (
                                  <span className={styles.statusPending}>
                                    <Clock size={12} /> Pending
                                  </span>
                                )}
                                {!isSuccess && !isPending && (
                                  <span className={styles.statusFailed}>
                                    <X size={12} /> {tx.status}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pre-Payment Legal & Confirmation Modal */}
      <PaymentConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={() => {
          setIsConfirmModalOpen(false);
          handleInitiateCheckout();
        }}
        pack={selectedPlan}
        isProcessing={isCheckingOut}
      />
    </div>
  );
};
