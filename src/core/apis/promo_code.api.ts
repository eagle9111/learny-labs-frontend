import { postRequest } from './api_helpers';
import {
  PromoCodeRedeemRequest,
  PromoCodeRedeemResponse,
} from '@/features/promo_code/interfaces/promo_code.interface';

export const promoCodeApi = {
  redeemPromoCode: async (code: string): Promise<PromoCodeRedeemResponse> => {
    const payload: PromoCodeRedeemRequest = { code };
    return await postRequest<PromoCodeRedeemResponse>('/promo-codes/redeem', payload);
  },
};
