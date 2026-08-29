import { getRequest, postRequest, putRequest, deleteRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';
import {
  AdminPricingPlan,
  CreatePricingPlanDto,
  UpdatePricingPlanDto,
} from '../interfaces/admin_pricing.interface';

const getAdminConfig = () => {
  const token = adminTokenStorage.get();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
};

class AdminPricingService {
  public async getPricingPlans(): Promise<AdminPricingPlan[]> {
    return await getRequest<AdminPricingPlan[]>('/admin/pricing', getAdminConfig());
  }

  public async createPricingPlan(dto: CreatePricingPlanDto): Promise<AdminPricingPlan> {
    return await postRequest<AdminPricingPlan>('/admin/pricing', dto, getAdminConfig());
  }

  public async updatePricingPlan(id: string, dto: UpdatePricingPlanDto): Promise<AdminPricingPlan> {
    return await putRequest<AdminPricingPlan>(`/admin/pricing/${id}`, dto, getAdminConfig());
  }

  public async deletePricingPlan(id: string): Promise<{ message: string }> {
    return await deleteRequest<{ message: string }>(`/admin/pricing/${id}`, getAdminConfig());
  }

  public async seedDefaultPacks(): Promise<{ message: string }> {
    return await postRequest<{ message: string }>('/admin/pricing/seed-defaults', {}, getAdminConfig());
  }
}

export const adminPricingService = new AdminPricingService();
