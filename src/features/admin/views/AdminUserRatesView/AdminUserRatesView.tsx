'use client';

import React from 'react';
import {
  Star,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  MessageSquareOff,
} from 'lucide-react';
import { useAdminUserRates } from '../../hooks/useAdminUserRates';
import {
  AdminReviewRatingFilter,
  AdminReviewSortBy,
} from '../../interfaces/admin.interface';
import styles from './AdminUserRatesView.module.css';

export const AdminUserRatesView: React.FC = () => {
  const {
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
    refreshRates,
  } = useAdminUserRates();

  const totalReviews = data?.total || 0;
  const avgRating = data?.average_rating ? data.average_rating.toFixed(1) : '0.0';

  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  const renderStars = (rating: number, size = 16) => {
    return (
      <div className={styles.starsCell}>
        {[1, 2, 3, 4, 5].map((starVal) => {
          const isFilled = starVal <= rating;
          return (
            <Star
              key={starVal}
              size={size}
              className={isFilled ? styles.starFilled : styles.starEmpty}
              fill={isFilled ? 'currentColor' : 'none'}
              stroke="currentColor"
            />
          );
        })}
        <span className={styles.ratingBadge}>{rating}.0</span>
      </div>
    );
  };

  const getWidthTier = (pct: number) => {
    if (pct >= 95) return styles.w100;
    if (pct >= 85) return styles.w90;
    if (pct >= 75) return styles.w80;
    if (pct >= 65) return styles.w70;
    if (pct >= 55) return styles.w60;
    if (pct >= 45) return styles.w50;
    if (pct >= 35) return styles.w40;
    if (pct >= 25) return styles.w30;
    if (pct >= 15) return styles.w20;
    if (pct >= 8) return styles.w10;
    if (pct > 0) return styles.w5;
    return styles.w0;
  };

  return (
    <div className={styles.container}>
      {/* Header Section */}
      <div className={styles.headerSection}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>User Rates & App Reviews</h1>
          <p className={styles.subtitle}>
            Monitor student ratings, tutoring session experiences, and platform feedback
          </p>
        </div>
        <button
          type="button"
          className={styles.refreshBtn}
          onClick={refreshRates}
          disabled={loading}
          title="Refresh reviews"
        >
          <RefreshCw
            size={15}
            className={loading ? styles.spinningIcon : ''}
          />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className={styles.errorAlert} role="alert">
          <span>{error}</span>
          <button type="button" onClick={refreshRates} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* Summary KPI Strip */}
      <div className={styles.summarySection}>
        {/* Big Avg Rating Card */}
        <div className={styles.avgCard}>
          <div className={styles.avgValueBig}>{avgRating}</div>
          <div className={styles.avgStarsRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={22}
                fill={star <= Math.round(data?.average_rating || 0) ? 'currentColor' : 'none'}
              />
            ))}
          </div>
          <div className={styles.avgSubtext}>
            Average Rating out of 5 • {totalReviews} Total Reviews
          </div>
        </div>

        {/* Rating Breakdown Bars */}
        <div className={styles.breakdownCard}>
          {[5, 4, 3, 2, 1].map((starCount) => {
            const count = data?.rating_breakdown?.[starCount] || 0;
            const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
            return (
              <div key={starCount} className={styles.breakdownRow}>
                <div className={styles.breakdownLabel}>
                  <span>{starCount}</span>
                  <Star size={12} fill="currentColor" className={styles.breakdownLabelStar} />
                </div>
                <div className={styles.breakdownBarBg}>
                  <div
                    className={`${styles.breakdownBarFill} ${getWidthTier(pct)}`}
                  />
                </div>
                <div className={styles.breakdownCount}>
                  {count} ({pct.toFixed(0)}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className={styles.filterBar}>
        <div className={styles.searchWrapper}>
          <Search size={16} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search by student name, email, feedback, or session..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className={styles.filterControls}>
          <div className={styles.selectWrapper}>
            <label htmlFor="rating-filter" className={styles.selectLabel}>
              Stars:
            </label>
            <select
              id="rating-filter"
              className={styles.selectInput}
              value={ratingFilter}
              onChange={(e) =>
                handleRatingChange(e.target.value as AdminReviewRatingFilter)
              }
            >
              <option value={AdminReviewRatingFilter.ALL}>All Ratings</option>
              <option value={AdminReviewRatingFilter.FIVE_STARS}>5 Stars</option>
              <option value={AdminReviewRatingFilter.FOUR_STARS}>4 Stars</option>
              <option value={AdminReviewRatingFilter.THREE_STARS}>3 Stars</option>
              <option value={AdminReviewRatingFilter.TWO_STARS}>2 Stars</option>
              <option value={AdminReviewRatingFilter.ONE_STAR}>1 Star</option>
            </select>
          </div>

          <div className={styles.selectWrapper}>
            <label htmlFor="sort-filter" className={styles.selectLabel}>
              Sort:
            </label>
            <select
              id="sort-filter"
              className={styles.selectInput}
              value={sortBy}
              onChange={(e) =>
                handleSortChange(e.target.value as AdminReviewSortBy)
              }
            >
              <option value={AdminReviewSortBy.NEWEST}>Newest First</option>
              <option value={AdminReviewSortBy.OLDEST}>Oldest First</option>
              <option value={AdminReviewSortBy.RATING_HIGH}>Highest Rating</option>
              <option value={AdminReviewSortBy.RATING_LOW}>Lowest Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className={styles.tableContainer}>
        {data && data.items.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>Student</th>
                <th className={styles.th}>Rating</th>
                <th className={styles.th}>Feedback</th>
                <th className={styles.th}>Session</th>
                <th className={styles.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item.id} className={styles.tr}>
                  {/* User info */}
                  <td className={styles.td}>
                    <div className={styles.userCell}>
                      {item.user_pic ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.user_pic}
                          alt={item.user_name}
                          className={styles.avatarImg}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className={styles.avatarFallback}>
                          {item.user_name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className={styles.userInfo}>
                        <span className={styles.userName}>{item.user_name}</span>
                        <span className={styles.userEmail}>{item.user_email}</span>
                      </div>
                    </div>
                  </td>

                  {/* Rating Stars */}
                  <td className={styles.td}>{renderStars(item.rating)}</td>

                  {/* Feedback Text */}
                  <td className={styles.td}>
                    {item.feedback_text ? (
                      <p className={styles.feedbackText}>{item.feedback_text}</p>
                    ) : (
                      <span className={styles.noFeedbackText}>No written review provided</span>
                    )}
                  </td>

                  {/* Session Associated */}
                  <td className={styles.td}>
                    {item.session_name ? (
                      <span className={styles.sessionTag} title={item.session_name}>
                        {item.session_name}
                      </span>
                    ) : (
                      <span className={styles.sessionTag}>General App Review</span>
                    )}
                  </td>

                  {/* Date */}
                  <td className={styles.td}>
                    <span className={styles.dateText}>{formatDateTime(item.created_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIconWrapper}>
              <MessageSquareOff size={28} />
            </div>
            <h3 className={styles.emptyTitle}>No Reviews Found</h3>
            <p className={styles.emptySubtitle}>
              {search || ratingFilter !== AdminReviewRatingFilter.ALL
                ? 'No user reviews match your current filters. Try resetting the search or stars filter.'
                : 'No reviews have been submitted by students yet.'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination Bar */}
      {data && data.total_pages > 1 && (
        <div className={styles.paginationBar}>
          <div className={styles.pageInfo}>
            Page {data.page} of {data.total_pages} ({data.total} total reviews)
          </div>
          <div className={styles.paginationButtons}>
            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setPage(page + 1)}
              disabled={page >= data.total_pages}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
