import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { FoodDTO } from '@/types';

export const foodService = {
  async getAll(): Promise<FoodDTO[]> {
    return apiClient.get<FoodDTO[]>(API_ENDPOINTS.FOOD);
  },

  async getByRestaurant(restaurantId: number): Promise<FoodDTO[]> {
    return apiClient.get<FoodDTO[]>(
      `${API_ENDPOINTS.FOOD}/restaurant-foods/${restaurantId}`
    );
  },

  async getById(id: number): Promise<FoodDTO> {
    return apiClient.get<FoodDTO>(`${API_ENDPOINTS.FOOD}/${id}`);
  },

  async create(data: Partial<FoodDTO>): Promise<FoodDTO> {
    return apiClient.post<FoodDTO>(API_ENDPOINTS.FOOD, data);
  },

  async update(id: number, data: Partial<FoodDTO>): Promise<FoodDTO> {
    return apiClient.put<FoodDTO>(
      `${API_ENDPOINTS.FOOD}/update/${id}`,
      data
    );
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.FOOD}/${id}`);
  },

  async setAvailability(id: number, isAvailable: boolean): Promise<void> {
    return apiClient.patch(
      `${API_ENDPOINTS.FOOD}/${id}?isAvailable=${isAvailable}`
    );
  },

  async search(query: string): Promise<FoodDTO[]> {
    return apiClient.get<FoodDTO[]>(
      `${API_ENDPOINTS.FOOD}/search?query=${encodeURIComponent(query)}`
    );
  },
};
