'use client';

import React from 'react';
import { Select } from '@/core/shared/components/Select/Select';
import { TranscriptSenderFilter, TranscriptTimeSort, TranscriptTimeFilter } from '@/core/interfaces/session.interface';
import styles from './TranscriptFilters.module.css';

export interface TranscriptFiltersProps {
  senderFilter: TranscriptSenderFilter;
  onSenderFilterChange: (filter: TranscriptSenderFilter) => void;
  timeFilter: TranscriptTimeFilter;
  onTimeFilterChange: (filter: TranscriptTimeFilter) => void;
  timeSort: TranscriptTimeSort;
  onTimeSortChange: (sort: TranscriptTimeSort) => void;
  disabled?: boolean;
  variant?: 'sm' | 'md';
}

export const TranscriptFilters: React.FC<TranscriptFiltersProps> = ({
  senderFilter,
  onSenderFilterChange,
  timeFilter,
  onTimeFilterChange,
  timeSort,
  onTimeSortChange,
  disabled = false,
  variant = 'md',
}) => {
  const senderOptions = [
    { value: TranscriptSenderFilter.BOTH, label: 'All Speakers' },
    { value: TranscriptSenderFilter.ONLY_ME, label: 'User Messages' },
    { value: TranscriptSenderFilter.ONLY_AI, label: 'AI Responses' },
  ];

  const timeFilterOptions = [
    { value: TranscriptTimeFilter.ALL_TIME, label: 'All Time' },
    { value: TranscriptTimeFilter.TODAY, label: 'Today' },
    { value: TranscriptTimeFilter.YESTERDAY, label: 'Yesterday' },
    { value: TranscriptTimeFilter.LAST_7_DAYS, label: 'Last 7 Days' },
  ];

  const timeSortOptions = [
    { value: TranscriptTimeSort.OLDEST, label: 'Oldest First' },
    { value: TranscriptTimeSort.NEWEST, label: 'Newest First' },
  ];

  return (
    <div className={styles.filterGroup}>
      <div className={styles.filterItem}>
        <span className={styles.filterLabel}>Sender</span>
        <Select
          options={senderOptions}
          value={senderFilter}
          onChange={(e) => onSenderFilterChange(e.target.value as TranscriptSenderFilter)}
          disabled={disabled}
          searchable={false}
          variant={variant}
        />
      </div>
      <div className={styles.filterItem}>
        <span className={styles.filterLabel}>Time Period</span>
        <Select
          options={timeFilterOptions}
          value={timeFilter}
          onChange={(e) => onTimeFilterChange(e.target.value as TranscriptTimeFilter)}
          disabled={disabled}
          searchable={false}
          variant={variant}
        />
      </div>
      <div className={styles.filterItem}>
        <span className={styles.filterLabel}>Sort Order</span>
        <Select
          options={timeSortOptions}
          value={timeSort}
          onChange={(e) => onTimeSortChange(e.target.value as TranscriptTimeSort)}
          disabled={disabled}
          searchable={false}
          variant={variant}
        />
      </div>
    </div>
  );
};
