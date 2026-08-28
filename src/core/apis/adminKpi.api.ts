import { getRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from './adminAuth.api';
import { AdminKPIOverview } from '@/features/admin/interfaces/admin.interface';

export const adminKpiApi = {
  getOverviewKPIs: async (): Promise<AdminKPIOverview> => {
    const token = adminTokenStorage.get();
    const config = token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined;
    return await getRequest<AdminKPIOverview>('/admin/kpis/overview', config);
  },
};
