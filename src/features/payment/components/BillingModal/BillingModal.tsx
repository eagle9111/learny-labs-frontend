'use client';

import React from 'react';
import {
  X,
  Copy,
  Check,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Search,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useBillingModal } from '../../hooks/useBillingModal';
import { BillingModalTab, TransferFilterType, PaymentStatus, CreditTransferDirection } from '../../enums/payment.enums';
import styles from './BillingModal.module.css';

export const BillingModal: React.FC = () => {
  const {
    isOpen,
    activeTab,
    closeBillingModal,
    setBillingModalTab,

    credits,
    funds,

    transactions,
    purchaseTotal,
    purchasePage,
    setPurchasePage,
    isPurchasesLoading,
    refreshPurchases,

    searchQuery,
    setSearchQuery,
    searchResults,
    isSearchingRecipients,
    isSearchDropdownOpen,
    handleFocusSearch,
    handleBlurSearch,
    handleClearSearchQuery,
    selectedRecipient,
    handleSelectRecipient,
    handleClearRecipient,
    transferAmount,
    setTransferAmount,
    note,
    setNote,
    isSubmittingTransfer,
    handleTransfer,
    transferHistory,
    isLoadingTransferHistory,
    refreshTransferHistory,
    minCredits,
    transferFilter,
    setTransferFilter,
    handleSelectPresetAmount,

    handleCopyTxId,
    copiedTxId,
    handleNavigateToPricing,
  } = useBillingModal();

  if (!isOpen) return null;

  const totalPages = Math.max(1, Math.ceil(purchaseTotal / 10));

  const formatTxDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const now = new Date();
      const isToday = d.toDateString() === now.toDateString();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const isYesterday = d.toDateString() === yesterday.toDateString();
      const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
      if (isToday) return `Today, ${time}`;
      if (isYesterday) return `Yesterday, ${time}`;
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + `, ${time}`;
    } catch { return dateStr; }
  };

  const formatTransferDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        + ', ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } catch { return dateStr; }
  };

  const getStatusMeta = (status: string): { cls: string; label: string; dotCls: string } => {
    const s = status.toLowerCase();
    if (s === PaymentStatus.SUCCESS.toLowerCase())
      return { cls: styles.statusSuccess, label: 'Completed', dotCls: styles.dotSuccess };
    if (s === PaymentStatus.PENDING.toLowerCase())
      return { cls: styles.statusPending, label: 'Pending', dotCls: styles.dotPending };
    return { cls: styles.statusFailed, label: 'Failed', dotCls: styles.dotFailed };
  };

  const isPresetActive = (amount: number) => Number(transferAmount) === amount;

  return (
    <div className={styles.overlay} onClick={closeBillingModal}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>

        {/* ── Header ── */}
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <div className={styles.headerTitleGroup}>
              <h2 className={styles.headerTitle}>Credits &amp; Billing</h2>

              {/* Credits badge — black pill, no icon */}
              <div className={styles.creditsDisplay}>
                <span className={styles.creditsCount}>{credits.toLocaleString()}</span>
                <span className={styles.creditsLabel}>Credits</span>
                <span className={styles.creditsDivider} />
                <button
                  type="button"
                  className={styles.topUpLink}
                  onClick={handleNavigateToPricing}
                >
                  Top up ↗
                </button>
              </div>
            </div>

            <button
              type="button"
              className={styles.closeBtn}
              onClick={closeBillingModal}
              aria-label="Close"
            >
              <X size={15} />
            </button>
          </div>

          <nav className={styles.tabBar} aria-label="Billing sections">
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === BillingModalTab.PURCHASES ? styles.tabBtnActive : ''}`}
              onClick={() => setBillingModalTab(BillingModalTab.PURCHASES)}
            >
              Purchase History
            </button>
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === BillingModalTab.TRANSFERS ? styles.tabBtnActive : ''}`}
              onClick={() => setBillingModalTab(BillingModalTab.TRANSFERS)}
            >
              Transfer History
            </button>
          </nav>
        </header>

        {/* ── Body ── */}
        <main className={styles.body}>

          {/* TAB 1: PURCHASE HISTORY */}
          {activeTab === BillingModalTab.PURCHASES && (
            <div className={styles.historyContainer}>
              {/* Top bar */}
              <div className={styles.topBar}>
                <div className={styles.topBarLeft}>
                  <span className={styles.sectionLabel}>Transactions</span>
                  <span className={styles.countChip}>{purchaseTotal}</span>
                </div>
                <div className={styles.topBarRight}>
                  {funds && (
                    <span className={styles.totalSpent}>
                      Total: <strong>${(funds.total_spent_usd ?? 0).toFixed(2)} USD</strong>
                    </span>
                  )}
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={refreshPurchases}
                    disabled={isPurchasesLoading}
                    title="Refresh"
                  >
                    <RefreshCw size={12} className={isPurchasesLoading ? styles.spin : ''} />
                  </button>
                </div>
              </div>

              {/* Rows */}
              {isPurchasesLoading && transactions.length === 0 ? (
                <div className={styles.emptyState}>
                  <Loader2 size={18} className={styles.spin} />
                  <span>Loading…</span>
                </div>
              ) : transactions.length === 0 ? (
                <div className={styles.emptyState}>
                  <span>No transactions yet.</span>
                  <button type="button" className={styles.ctaBtn} onClick={handleNavigateToPricing}>
                    View Credit Packs
                  </button>
                </div>
              ) : (
                <div className={styles.table}>
                  {transactions.map((tx) => {
                    const { cls: statusCls, label: statusLabel, dotCls } = getStatusMeta(tx.status);
                    const isCopied = copiedTxId === tx.id || copiedTxId === tx.external_id;
                    const displayRef = tx.external_id || tx.id;
                    const truncRef = displayRef.length > 22
                      ? `${displayRef.slice(0, 14)}…${displayRef.slice(-5)}`
                      : displayRef;

                    return (
                      <div key={tx.id} className={styles.txRow}>
                        {/* All metadata in a single wrapping flex row */}
                        <div className={styles.txInfo}>
                          <span className={`${styles.statusDot} ${dotCls}`} />
                          <span className={styles.txCredits}>+{tx.credits.toLocaleString()} Credits</span>
                          <span className={`${styles.statusText} ${statusCls}`}>{statusLabel}</span>
                          <span className={styles.sep}>·</span>
                          <span className={styles.txDate}>{formatTxDate(tx.created_at)}</span>
                          <span className={styles.sep}>·</span>
                          <button
                            type="button"
                            className={styles.copyBtn}
                            onClick={() => handleCopyTxId(displayRef)}
                            title="Copy reference"
                          >
                            <span className={styles.refCode}>{truncRef}</span>
                            {isCopied
                              ? <Check size={10} className={styles.copyOk} />
                              : <Copy size={10} />
                            }
                          </button>
                        </div>

                        {/* Right: amount */}
                        <div className={styles.txRight}>
                          <span className={styles.txAmount}>${Number(tx.amount).toFixed(2)}</span>
                          <span className={styles.txCurrency}>{tx.currency}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {purchaseTotal > 10 && (
                <div className={styles.pagination}>
                  <button
                    type="button"
                    className={styles.pageBtn}
                    onClick={() => setPurchasePage(Math.max(1, purchasePage - 1))}
                    disabled={purchasePage <= 1 || isPurchasesLoading}
                  >
                    <ChevronLeft size={12} /> Previous
                  </button>
                  <span className={styles.pageInfo}>Page {purchasePage} of {totalPages}</span>
                  <button
                    type="button"
                    className={styles.pageBtn}
                    onClick={() => setPurchasePage(Math.min(totalPages, purchasePage + 1))}
                    disabled={purchasePage >= totalPages || isPurchasesLoading}
                  >
                    Next <ChevronRight size={12} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TRANSFERS */}
          {activeTab === BillingModalTab.TRANSFERS && (
            <div className={styles.transfersLayout}>

              {/* Send Credits Form */}
              <section className={styles.sendForm}>
                <div className={styles.formHeader}>
                  <h3 className={styles.formTitle}>Send Credits</h3>
                  <p className={styles.formSubtitle}>Transfer credits instantly to another peer.</p>
                </div>

                {/* Recipient */}
                <div className={styles.field}>
                  <div className={styles.fieldLabelRow}>
                    <label className={styles.fieldLabel} htmlFor="recipientSearch">Recipient</label>
                    {selectedRecipient && (
                      <span className={styles.selectedBadge}>
                        <Check size={10} /> Selected
                      </span>
                    )}
                  </div>

                  {selectedRecipient ? (
                    <div className={styles.recipientCard}>
                      <div className={styles.recipientCardLeft}>
                        <div className={styles.avatar}>
                          {(selectedRecipient.full_name || selectedRecipient.email).charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.recipientInfo}>
                          <span className={styles.recipientName}>
                            {selectedRecipient.full_name || selectedRecipient.email.split('@')[0]}
                          </span>
                          <span className={styles.recipientEmail}>{selectedRecipient.email}</span>
                        </div>
                      </div>
                      <button type="button" className={styles.removeBtn} onClick={handleClearRecipient} aria-label="Remove">
                        <X size={13} />
                      </button>
                    </div>
                  ) : (
                    <div className={styles.inputWrap}>
                      <Search size={14} className={styles.inputIcon} />
                      <input
                        id="recipientSearch"
                        type="text"
                        className={`${styles.input} ${styles.inputWithIcon}`}
                        placeholder="Search by email or name…"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={handleFocusSearch}
                        onBlur={handleBlurSearch}
                        autoComplete="off"
                      />
                      {searchQuery.length > 0 && !isSearchingRecipients && (
                        <button type="button" className={styles.inputClearBtn} onClick={handleClearSearchQuery} aria-label="Clear">
                          <X size={12} />
                        </button>
                      )}
                      {isSearchingRecipients && (
                        <Loader2 size={13} className={`${styles.inputLoaderRight} ${styles.spin}`} />
                      )}
                      {isSearchDropdownOpen && (
                        <div className={styles.dropdown}>
                          {isSearchingRecipients ? (
                            <div className={styles.dropdownStatus}>
                              <Loader2 size={12} className={styles.spin} /> Searching…
                            </div>
                          ) : searchResults.length > 0 ? (
                            searchResults.map((rec) => (
                              <button
                                key={rec.id}
                                type="button"
                                className={styles.dropdownItem}
                                onMouseDown={(e) => { e.preventDefault(); handleSelectRecipient(rec); }}
                              >
                                <div className={styles.dropdownAvatar}>
                                  {(rec.full_name || rec.email || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div className={styles.dropdownInfo}>
                                  <span className={styles.dropdownName}>{rec.full_name || rec.email.split('@')[0]}</span>
                                  <span className={styles.dropdownEmail}>{rec.email}</span>
                                </div>
                              </button>
                            ))
                          ) : searchQuery.trim().length >= 1 ? (
                            <div className={styles.dropdownEmpty}>No users found for &ldquo;{searchQuery}&rdquo;</div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Amount */}
                <div className={styles.field}>
                  <div className={styles.fieldLabelRow}>
                    <label className={styles.fieldLabel} htmlFor="transferAmount">Amount</label>
                    <span className={styles.balanceHint}>Available: <strong>{credits.toLocaleString()}</strong></span>
                  </div>
                  <div className={styles.amountWrap}>
                    <input
                      id="transferAmount"
                      type="number"
                      min={minCredits}
                      className={styles.input}
                      placeholder={`Min. ${minCredits}`}
                      value={transferAmount}
                      onChange={(e) => {
                        const val = e.target.value;
                        setTransferAmount(val === '' ? '' : Math.max(0, parseInt(val, 10) || 0));
                      }}
                    />
                    <span className={styles.amountSuffix}>Credits</span>
                  </div>
                  <div className={styles.presets}>
                    {[50, 100, 250, 500].map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`${styles.preset} ${isPresetActive(p) ? styles.presetActive : ''}`}
                        onClick={(e) => { e.preventDefault(); handleSelectPresetAmount(p); }}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                  {Number(transferAmount) > credits && credits > 0 && (
                    <p className={styles.fieldError}>Exceeds your balance of {credits.toLocaleString()} Credits.</p>
                  )}
                  {credits < minCredits && (
                    <p className={styles.fieldError}>You need at least {minCredits} credits to send.</p>
                  )}
                </div>

                {/* Note */}
                <div className={styles.field}>
                  <div className={styles.fieldLabelRow}>
                    <label className={styles.fieldLabel} htmlFor="transferNote">Note (Optional)</label>
                    <span className={styles.charCount}>{note.length}/140</span>
                  </div>
                  <input
                    id="transferNote"
                    type="text"
                    maxLength={140}
                    className={styles.input}
                    placeholder="e.g., Study session collaboration"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className={styles.sendBtn}
                  onClick={handleTransfer}
                  disabled={
                    isSubmittingTransfer || !selectedRecipient ||
                    !transferAmount || Number(transferAmount) < minCredits ||
                    Number(transferAmount) > credits
                  }
                >
                  {isSubmittingTransfer
                    ? <><Loader2 size={14} className={styles.spin} /> Transferring…</>
                    : <><span>Transfer {Number(transferAmount || 0).toLocaleString()} Credits</span><ArrowUpRight size={14} /></>
                  }
                </button>
              </section>

              {/* Transfer Activity */}
              <section className={styles.activitySection}>
                <div className={styles.activityHeader}>
                  <div className={styles.activityTitleGroup}>
                    <h4 className={styles.activityTitle}>Transfer Activity</h4>
                    <span className={styles.countChip}>{transferHistory.length}</span>
                  </div>
                  <div className={styles.activityActions}>
                    <div className={styles.filterGroup} role="tablist">
                      {[TransferFilterType.ALL, TransferFilterType.SENT, TransferFilterType.RECEIVED].map((f) => (
                        <button
                          key={f}
                          type="button"
                          className={`${styles.filterBtn} ${transferFilter === f ? styles.filterBtnActive : ''}`}
                          onClick={() => setTransferFilter(f)}
                          role="tab"
                          aria-selected={transferFilter === f}
                        >
                          {f.charAt(0).toUpperCase() + f.slice(1).toLowerCase()}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      onClick={refreshTransferHistory}
                      disabled={isLoadingTransferHistory}
                      title="Refresh"
                    >
                      <RefreshCw size={12} className={isLoadingTransferHistory ? styles.spin : ''} />
                    </button>
                  </div>
                </div>

                {isLoadingTransferHistory && transferHistory.length === 0 ? (
                  <div className={styles.emptyState}>
                    <Loader2 size={18} className={styles.spin} />
                    <span>Loading…</span>
                  </div>
                ) : transferHistory.length === 0 ? (
                  <div className={styles.emptyState}>
                    <span>
                      {transferFilter === TransferFilterType.SENT
                        ? 'No credits sent yet.'
                        : transferFilter === TransferFilterType.RECEIVED
                        ? 'No credits received yet.'
                        : 'No transfer activity yet.'}
                    </span>
                  </div>
                ) : (
                  <div className={styles.table}>
                    {transferHistory.map((item) => {
                      const isSent = item.direction.toLowerCase() === CreditTransferDirection.SENT.toLowerCase();
                      const peerInitial = (item.other_user_name || item.other_user_email || 'U').charAt(0).toUpperCase();
                      const peerName = item.other_user_name || item.other_user_email?.split('@')[0] || '';

                      return (
                        <div key={item.transfer_id} className={styles.txRow}>
                          {/* Single inline row: avatar, name, arrow, email, date, note */}
                          <div className={styles.txInfo}>
                            <div className={styles.peerAvatarWrap}>
                              <div className={styles.peerAvatar}>{peerInitial}</div>
                              <div className={`${styles.dirBadge} ${isSent ? styles.dirSent : styles.dirReceived}`}>
                                {isSent ? <ArrowUpRight size={8} /> : <ArrowDownLeft size={8} />}
                              </div>
                            </div>
                            <span className={styles.peerName}>{peerName}</span>
                            {/* Direction arrow → name (id) */}
                            {isSent
                              ? <ArrowUpRight size={12} className={styles.txDirArrow} />
                              : <ArrowDownLeft size={12} className={styles.txDirArrow} />
                            }
                            <span className={styles.peerEmail}>
                              {item.other_user_name || item.other_user_email?.split('@')[0]}
                              {item.other_user_email && (
                                <span className={styles.peerId}>&nbsp;({item.other_user_email.split('@')[0]})</span>
                              )}
                            </span>
                            <span className={styles.sep}>·</span>
                            <span className={styles.txDate}>{formatTransferDate(item.created_at)}</span>
                            {item.note && (
                              <>
                                <span className={styles.sep}>·</span>
                                <span className={styles.txNote}>&ldquo;{item.note}&rdquo;</span>
                              </>
                            )}
                          </div>

                          <div className={styles.txRight}>
                            <span className={isSent ? styles.txAmountSent : styles.txAmountReceived}>
                              {isSent ? '−' : '+'}{item.credits.toLocaleString()}
                              <span className={styles.txCurrency}> cr</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

            </div>
          )}
        </main>
      </div>
    </div>
  );
};
