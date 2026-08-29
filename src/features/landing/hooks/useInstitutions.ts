'use client';

import { useState, useEffect, useCallback } from 'react';
import { institutionsApi, PublicInstitutionItem } from '@/core/apis/institutions.api';

export const useInstitutions = () => {
  const [institutions, setInstitutions] = useState<PublicInstitutionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchAllInstitutions = async () => {
      try {
        let currentPage = 1;
        let totalPages = 1;
        const allItems: PublicInstitutionItem[] = [];

        do {
          const res = await institutionsApi.getActiveInstitutions(currentPage, 50);
          if (res?.institutions && Array.isArray(res.institutions)) {
            allItems.push(...res.institutions);
          }
          totalPages = res?.total_pages || 1;
          currentPage++;
        } while (currentPage <= totalPages && isMounted);

        if (isMounted) {
          setInstitutions(allItems);
        }
      } catch (err) {
        console.warn('[useInstitutions] Failed to load active institutions:', err);
        if (isMounted) {
          setInstitutions([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchAllInstitutions();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMouseEnter = useCallback((id: string) => {
    setHoveredId(id);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHoveredId(null);
  }, []);

  return {
    institutions,
    isLoading,
    hoveredId,
    handleMouseEnter,
    handleMouseLeave,
  };
};
