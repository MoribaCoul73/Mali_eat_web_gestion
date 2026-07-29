import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { HoraireDTO, RestaurantDTO } from '@/types';

export const restaurantService = {
  async getByOwner(owner: string): Promise<RestaurantDTO> {
    return apiClient.get<RestaurantDTO>(
      `${API_ENDPOINTS.RESTAURANTS}/owner/profile?owner=${encodeURIComponent(owner)}`
    );
  },

  async getById(id: number): Promise<RestaurantDTO> {
    return apiClient.get<RestaurantDTO>(
      `${API_ENDPOINTS.RESTAURANTS}/byId/${id}`
    );
  },

  async update(id: number, data: Partial<RestaurantDTO>): Promise<RestaurantDTO> {
    return apiClient.put<RestaurantDTO>(
      `${API_ENDPOINTS.RESTAURANTS}/${id}`,
      data
    );
  },

  async setAvailability(id: number, isAvailable: boolean): Promise<void> {
    return apiClient.patch(
      `${API_ENDPOINTS.RESTAURANTS}/${id}?isAvailable=${isAvailable}`
    );
  },

  async getOpeningHours(restaurantId: number): Promise<HoraireDTO[]> {
    return apiClient.get<HoraireDTO[]>(
      `${API_ENDPOINTS.HOURS}/${restaurantId}`
    );
  },

  async updateOpeningHours(
    restaurantId: number,
    hours: HoraireDTO[]
  ): Promise<string> {
    return apiClient.post<string>(
      `${API_ENDPOINTS.HOURS}/${restaurantId}`,
      hours
    );
  },

  async updateSingleHour(
    horaireId: number,
    data: HoraireDTO
  ): Promise<string> {
    return apiClient.put<string>(
      `${API_ENDPOINTS.HOURS}/${horaireId}`,
      data
    );
  },
};
