import { useState, useEffect, useCallback } from 'react';
import { adminKpiService } from '../services/adminKpi.service';
import { AdminKPIOverview } from '../interfaces/admin.interface';

export const useAdminOverview = () => {
  const [kpis, setKpis] = useState<AdminKPIOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminKpiService.getOverviewKPIs();
      setKpis(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load KPI metrics.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    adminKpiService
      .getOverviewKPIs()
      .then((data) => {
        if (isMounted) {
          setKpis(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          const message = err instanceof Error ? err.message : 'Failed to load KPI metrics.';
          setError(message);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    kpis,
    loading,
    error,
    refreshKpis: loadData,
  };
};
