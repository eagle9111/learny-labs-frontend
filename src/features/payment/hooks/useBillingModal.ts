'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { usePaymentStore } from '../store/paymentStore';
import { usePaymentHistory } from './usePaymentHistory';
import { useCreditTransfer } from './useCreditTransfer';
import { BillingModalTab, TransferFilterType, CreditTransferDirection } from '../enums/payment.enums';
import { showAlert } from '@/core/shared/alert';

export const useBillingModal = () => {
  const router = useRouter();

  // Global store state
  const isOpen = usePaymentStore((state) => state.isBillingModalOpen);
  const activeTab = usePaymentStore((state) => state.billingModalTab);
  const closeBillingModal = usePaymentStore((state) => state.closeBillingModal);
  const setBillingModalTab = usePaymentStore((state) => state.setBillingModalTab);

  const funds = usePaymentStore((state) => state.funds);
  const fetchFunds = usePaymentStore((state) => state.fetchFunds);

  // Transfer history filter
  const [transferFilter, setTransferFilter] = useState<TransferFilterType>(TransferFilterType.ALL);

  // Copied transaction ID state
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);

  // Available credits
  const credits = funds?.credits ?? 0;

  // Purchases history hook
  const {
    transactions,
    total: purchaseTotal,
    page: purchasePage,
    setPage: setPurchasePage,
    isLoading: isPurchasesLoading,
    refreshHistory: refreshPurchases,
  } = usePaymentHistory(1, 10);

  // Transfer hook
  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching: isSearchingRecipients,
    isSearchFocused,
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
    isSubmitting: isSubmittingTransfer,
    handleTransfer,
    transferHistory,
    isLoadingHistory: isLoadingTransferHistory,
    refreshHistory: refreshTransferHistory,
    minCredits,
    maxCredits,
  } = useCreditTransfer(credits);

  // Fetch funds when modal opens
  useEffect(() => {
    if (isOpen) {
      fetchFunds(true).catch(() => {});
      refreshPurchases().catch(() => {});
      refreshTransferHistory().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Auto-refresh funds and purchase history whenever the modal is opened
  useEffect(() => {
    if (isOpen) {
      fetchFunds(true).catch(() => {});
      refreshPurchases();
    }
  }, [isOpen, fetchFunds, refreshPurchases]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeBillingModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeBillingModal]);

  // Copy transaction ID to clipboard
  const handleCopyTxId = useCallback((id: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedTxId(id);
      showAlert.success('Transaction ID copied to clipboard');
      setTimeout(() => setCopiedTxId(null), 2000);
    }
  }, []);

  // Filtered transfer history
  const filteredTransferHistory = useMemo(() => {
    if (transferFilter === TransferFilterType.ALL) return transferHistory;
    if (transferFilter === TransferFilterType.SENT) {
      return transferHistory.filter(
        (item) => item.direction.toLowerCase() === CreditTransferDirection.SENT.toLowerCase()
      );
    }
    if (transferFilter === TransferFilterType.RECEIVED) {
      return transferHistory.filter(
        (item) => item.direction.toLowerCase() === CreditTransferDirection.RECEIVED.toLowerCase()
      );
    }
    return transferHistory;
  }, [transferHistory, transferFilter]);

  // Preset credit transfer chip select
  const handleSelectPresetAmount = (preset: number) => {
    setTransferAmount(preset);
  };

  const handleSelectMaxAmount = () => {
    setTransferAmount(credits > 0 ? credits : 50);
  };

  // Navigate to pricing page to buy credits in a new tab
  const handleNavigateToPricing = () => {
    window.open('/pricing', '_blank', 'noopener,noreferrer');
  };

  return {
    isOpen,
    activeTab,
    closeBillingModal,
    setBillingModalTab,

    // Balance data
    credits,
    funds,

    // Purchases
    transactions,
    purchaseTotal,
    purchasePage,
    setPurchasePage,
    isPurchasesLoading,
    refreshPurchases,

    // Transfers
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearchingRecipients,
    isSearchFocused,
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
    transferHistory: filteredTransferHistory,
    isLoadingTransferHistory,
    refreshTransferHistory,
    minCredits,
    maxCredits,
    transferFilter,
    setTransferFilter,
    handleSelectPresetAmount,
    handleSelectMaxAmount,

    // Navigation and actions
    handleCopyTxId,
    copiedTxId,
    handleNavigateToPricing,
  };
};
