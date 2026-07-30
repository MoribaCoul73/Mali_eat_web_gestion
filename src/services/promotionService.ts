import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { FoodDTO, PromoCode } from '@/types';

export const promotionService = {
  async getActivePromos(): Promise<FoodDTO[]> {
    return apiClient.get<FoodDTO[]>(`${API_ENDPOINTS.PROMO}/active`);
  },

  async createPromo(
    foodId: number,
    promoPrice: number,
    promoStartDate: string,
    promoEndDate: string,
    promoQuantityLimit: number
  ): Promise<FoodDTO> {
    return apiClient.post<FoodDTO>(
      `${API_ENDPOINTS.PROMO}/create?foodId=${foodId}&promoPrice=${promoPrice}&promoStartDate=${promoStartDate}&promoEndDate=${promoEndDate}&promoQuantityLimit=${promoQuantityLimit}`
    );
  },

  async deactivatePromo(foodId: number): Promise<string> {
    return apiClient.put<string>(
      `${API_ENDPOINTS.PROMO}/deactivate/${foodId}`
    );
  },

  // Codes promo du restaurant courant
  async getAllPromoCodes(): Promise<PromoCode[]> {
    return apiClient.get<PromoCode[]>(`${API_ENDPOINTS.PROMO_CODES}/mine`);
  },

  async createPromoCode(data: Partial<PromoCode>): Promise<PromoCode> {
    return apiClient.post<PromoCode>(
      `${API_ENDPOINTS.PROMO_CODES}/create`,
      data
    );
  },

  async updatePromoCode(
    id: number,
    data: Partial<PromoCode>
  ): Promise<PromoCode> {
    return apiClient.put<PromoCode>(
      `${API_ENDPOINTS.PROMO_CODES}/update/${id}`,
      data
    );
  },

  async togglePromoCode(id: number): Promise<PromoCode> {
    return apiClient.put<PromoCode>(
      `${API_ENDPOINTS.PROMO_CODES}/toggle/${id}`
    );
  },

  async deletePromoCode(id: number): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.PROMO_CODES}/delete/${id}`);
  },
};
