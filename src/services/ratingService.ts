import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { RatingDTO } from '@/types';

export const ratingService = {
  async getByRestaurant(restaurantId: number): Promise<RatingDTO[]> {
    return apiClient.get<RatingDTO[]>(
      `${API_ENDPOINTS.RATINGS}/restaurant/${restaurantId}`
    );
  },

  async getAverage(restaurantId: number): Promise<number> {
    return apiClient.get<number>(
      `${API_ENDPOINTS.RATINGS}/average/${restaurantId}`
    );
  },

  async create(data: Partial<RatingDTO>): Promise<RatingDTO> {
    return apiClient.post<RatingDTO>(API_ENDPOINTS.RATINGS, data);
  },
};
