import { adminKpiApi } from '@/core/apis/adminKpi.api';
import { AdminKPIOverview } from '../interfaces/admin.interface';

export const adminKpiService = {
  getOverviewKPIs: async (): Promise<AdminKPIOverview> => {
    return await adminKpiApi.getOverviewKPIs();
  },
};
