'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import {
  AdminSessionEconomicsItem,
  AdminSessionEconomicsResponse,
  EconomicsProfitabilityFilter,
  EconomicsDurationFilter,
} from '../interfaces/adminEconomics.interface';
import { adminEconomicsService } from '../services/adminEconomics.service';

export const useAdminSessionEconomics = () => {
  // 3 Primary Inputs
  const [inputCostPerM, setInputCostPerM] = useState<number>(0.14);
  const [outputCostPerM, setOutputCostPerM] = useState<number>(0.28);
  const [fullHourSessionCost, setFullHourSessionCost] = useState<number>(1.0);

  // Filters
  const [profitabilityFilter, setProfitabilityFilter] = useState<EconomicsProfitabilityFilter>(
    EconomicsProfitabilityFilter.ALL
  );
  const [durationFilter, setDurationFilter] = useState<EconomicsDurationFilter>(
    EconomicsDurationFilter.ALL
  );
  const [search, setSearch] = useState<string>('');

  // Pagination
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(15);

  // Raw data from server
  const [rawItems, setRawItems] = useState<AdminSessionEconomicsItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Copied session ID feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Fetch data from server
  const fetchEconomicsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res: AdminSessionEconomicsResponse = await adminEconomicsService.fetchEconomics({
        input_cost_per_m: inputCostPerM,
        output_cost_per_m: outputCostPerM,
        full_hour_session_cost: fullHourSessionCost,
        search: search.trim() || undefined,
        page,
        page_size: pageSize,
      });

      setRawItems(res.items);
      setTotal(res.total);
      setTotalPages(res.total_pages);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.detail || 'Failed to fetch session economics data');
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred while loading session economics');
      }
    } finally {
      setLoading(false);
    }
  }, [inputCostPerM, outputCostPerM, fullHourSessionCost, search, page, pageSize]);

  useEffect(() => {
    fetchEconomicsData();
  }, [fetchEconomicsData]);

  // Dynamically recompute current items on 3 input changes and apply local filters
  const computedItems = useMemo<AdminSessionEconomicsItem[]>(() => {
    let list = rawItems.map((item) =>
      adminEconomicsService.recalculateItem(
        item,
        inputCostPerM,
        outputCostPerM,
        fullHourSessionCost
      )
    );

    // Apply Profitability Filter
    if (profitabilityFilter === EconomicsProfitabilityFilter.PROFITABLE) {
      list = list.filter((it) => it.is_profitable);
    } else if (profitabilityFilter === EconomicsProfitabilityFilter.LOSS) {
      list = list.filter((it) => !it.is_profitable);
    }

    // Apply Duration Filter
    if (durationFilter === EconomicsDurationFilter.UNDER_15_MIN) {
      list = list.filter((it) => it.time_consumed_minutes < 15);
    } else if (durationFilter === EconomicsDurationFilter.OVER_15_MIN) {
      list = list.filter((it) => it.time_consumed_minutes >= 15);
    }

    return list;
  }, [rawItems, inputCostPerM, outputCostPerM, fullHourSessionCost, profitabilityFilter, durationFilter]);

  // Handlers for the 3 Inputs
  const handleInputCostChange = (val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    setInputCostPerM(safeVal);
  };

  const handleOutputCostChange = (val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    setOutputCostPerM(safeVal);
  };

  const handleFullHourCostChange = (val: number) => {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    setFullHourSessionCost(safeVal);
  };

  const handleProfitabilityFilterChange = (filter: EconomicsProfitabilityFilter) => {
    setProfitabilityFilter(filter);
  };

  const handleDurationFilterChange = (filter: EconomicsDurationFilter) => {
    setDurationFilter(filter);
  };

  const handleSearchChange = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Ignore clipboard write failures gracefully
    }
  };

  return {
    // 3 Primary Inputs
    inputCostPerM,
    outputCostPerM,
    fullHourSessionCost,

    // Filters & Search
    profitabilityFilter,
    durationFilter,
    search,
    page,
    pageSize,
    totalPages,
    total,

    // Data
    items: computedItems,
    loading,
    error,
    copiedId,

    // Actions
    handleInputCostChange,
    handleOutputCostChange,
    handleFullHourCostChange,
    handleProfitabilityFilterChange,
    handleDurationFilterChange,
    handleSearchChange,
    handlePageChange,
    handleCopyId,
    refresh: fetchEconomicsData,
  };
};
