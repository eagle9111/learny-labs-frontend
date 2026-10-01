'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { paymentApi } from '@/core/apis/payment.api';
import { usePaymentStore } from '../store/paymentStore';
import { showAlert } from '@/core/shared/alert';
import {
  TransferRecipientSearchItem,
  CreditTransferHistoryItem,
} from '../interfaces/payment.interface';

const MIN_TRANSFER_CREDITS = 25;
const MAX_TRANSFER_CREDITS = 1000000;

export const useCreditTransfer = (availableCredits: number) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TransferRecipientSearchItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<TransferRecipientSearchItem | null>(null);

  const [transferAmount, setTransferAmount] = useState<number | ''>(50);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [transferHistory, setTransferHistory] = useState<CreditTransferHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const updateCredits = usePaymentStore((state) => state.updateCredits);
  const fetchFunds = usePaymentStore((state) => state.fetchFunds);

  // Debounced recipient search
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = searchQuery.trim();
    if (!trimmed || selectedRecipient?.email === trimmed) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const results = await paymentApi.searchTransferRecipients(trimmed);
        setSearchResults(results);
      } catch {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery, selectedRecipient]);

  // Load transfer history
  const loadTransferHistory = useCallback(async () => {
    try {
      setIsLoadingHistory(true);
      const data = await paymentApi.getTransferHistory(30);
      setTransferHistory(data);
    } catch {
      setTransferHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadTransferHistory().catch(() => {});
  }, [loadTransferHistory]);

  const isSearchDropdownOpen = Boolean(
    isSearchFocused && searchQuery.trim().length > 0 && !selectedRecipient
  );

  const handleFocusSearch = () => {
    setIsSearchFocused(true);
  };

  const handleBlurSearch = () => {
    // Delay closing so that click events on dropdown items can fire first
    setTimeout(() => {
      setIsSearchFocused(false);
    }, 180);
  };

  const handleClearSearchQuery = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleSelectRecipient = (recipient: TransferRecipientSearchItem) => {
    setSelectedRecipient(recipient);
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchFocused(false);
  };

  const handleClearRecipient = () => {
    setSelectedRecipient(null);
    setSearchQuery('');
    setSearchResults([]);
    setIsSearchFocused(true);
  };

  const handleTransfer = async () => {
    if (!selectedRecipient) {
      showAlert.warning('Please search and select a user to receive your credits.');
      return;
    }

    const amount = Number(transferAmount);
    if (!amount || isNaN(amount) || amount < MIN_TRANSFER_CREDITS) {
      showAlert.warning(`Minimum transfer amount is ${MIN_TRANSFER_CREDITS} credits.`);
      return;
    }

    if (amount > MAX_TRANSFER_CREDITS) {
      showAlert.warning(`Maximum transfer amount is ${MAX_TRANSFER_CREDITS.toLocaleString()} credits.`);
      return;
    }

    if (amount > availableCredits) {
      showAlert.error(`You only have ${availableCredits.toLocaleString()} credits available.`);
      return;
    }

    try {
      setIsSubmitting(true);
      const idempotencyKey = `transfer_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const res = await paymentApi.transferCredits({
        recipient_id: selectedRecipient.id,
        credits: amount,
        note: note.trim() || undefined,
        idempotency_key: idempotencyKey,
      });

      showAlert.success(`Successfully sent ${amount.toLocaleString()} credits to ${res.recipient_name || res.recipient_email}.`);

      // Update remaining balance
      updateCredits(res.sender_remaining_credits);
      fetchFunds(true).catch(() => {});

      // Reset form
      handleClearRecipient();
      setNote('');
      setTransferAmount(50);

      // Refresh transfer history
      loadTransferHistory().catch(() => {});
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Credit transfer failed. Please try again.';
      showAlert.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    searchQuery,
    setSearchQuery,
    searchResults,
    isSearching,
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
    isSubmitting,
    handleTransfer,
    transferHistory,
    isLoadingHistory,
    refreshHistory: loadTransferHistory,
    minCredits: MIN_TRANSFER_CREDITS,
    maxCredits: MAX_TRANSFER_CREDITS,
  };
};
