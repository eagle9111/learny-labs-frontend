import { useState, useEffect, useCallback, useRef } from 'react';
import { adminReviewsService } from '../services/adminReviews.service';
import {
  AdminReviewListResponse,
  AdminReviewRatingFilter,
  AdminReviewSortBy,
} from '../interfaces/admin.interface';

export const useAdminUserRates = () => {
  const [data, setData] = useState<AdminReviewListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(15);
  const [ratingFilter, setRatingFilter] = useState<AdminReviewRatingFilter>(
    AdminReviewRatingFilter.ALL
  );
  const [sortBy, setSortBy] = useState<AdminReviewSortBy>(
    AdminReviewSortBy.NEWEST
  );
  const [search, setSearch] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Debounce search input
  const handleSearchChange = (val: string) => {
    setSearch(val);
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearch(val);
      setPage(1);
    }, 350);
  };

  const handleRatingChange = (val: AdminReviewRatingFilter) => {
    setRatingFilter(val);
    setPage(1);
  };

  const handleSortChange = (val: AdminReviewSortBy) => {
    setSortBy(val);
    setPage(1);
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminReviewsService.getUserRates({
        page,
        pageSize,
        rating: ratingFilter,
        sortBy,
        search: debouncedSearch,
      });
      setData(res);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load user ratings.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page, pageSize, ratingFilter, sortBy]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    data,
    loading,
    error,
    page,
    ratingFilter,
    sortBy,
    search,
    setPage,
    handleRatingChange,
    handleSortChange,
    handleSearchChange,
    refreshRates: loadData,
  };
};
