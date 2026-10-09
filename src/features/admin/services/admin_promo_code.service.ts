import { getRequest, postRequest, putRequest, deleteRequest } from '@/core/apis/api_helpers';
import { adminTokenStorage } from '@/core/apis/adminAuth.api';
import {
  AdminPromoCode,
  CreatePromoCodeDto,
  UpdatePromoCodeDto,
  AdminPromoCodeLimits,
} from '../interfaces/admin_promo_code.interface';

const getAdminConfig = () => {
  const token = adminTokenStorage.get();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
};

class AdminPromoCodeService {
  public async getPromoCodes(): Promise<AdminPromoCode[]> {
    return await getRequest<AdminPromoCode[]>('/admin/promo-codes', getAdminConfig());
  }

  public async getLimits(): Promise<AdminPromoCodeLimits> {
    return await getRequest<AdminPromoCodeLimits>('/admin/promo-codes/limits', getAdminConfig());
  }

  public async createPromoCode(dto: CreatePromoCodeDto): Promise<AdminPromoCode> {
    return await postRequest<AdminPromoCode>('/admin/promo-codes', dto, getAdminConfig());
  }

  public async updatePromoCode(id: string, dto: UpdatePromoCodeDto): Promise<AdminPromoCode> {
    return await putRequest<AdminPromoCode>(`/admin/promo-codes/${id}`, dto, getAdminConfig());
  }

  public async deletePromoCode(id: string): Promise<{ message: string }> {
    return await deleteRequest<{ message: string }>(`/admin/promo-codes/${id}`, getAdminConfig());
  }
}

export const adminPromoCodeService = new AdminPromoCodeService();
