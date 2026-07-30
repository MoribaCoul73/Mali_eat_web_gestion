import { apiClient } from '@/api/axios';
import { API_ENDPOINTS, ORDER_STATUS } from '@/constants';
import type { OrderDTO } from '@/types';

export const orderService = {
  async getRestaurantOrders(restaurantId: number): Promise<OrderDTO[]> {
    return apiClient.get<OrderDTO[]>(
      `${API_ENDPOINTS.ORDER}/orderslist/${restaurantId}`
    );
  },

  async getById(id: number): Promise<OrderDTO> {
    return apiClient.get<OrderDTO>(`${API_ENDPOINTS.ORDER}/${id}`);
  },

  async updateStatus(id: number, status: string): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.ORDER}/status/${id}?status=${status}`
    );
  },

  async process(id: number, status: string): Promise<void> {
    return apiClient.put(
      `${API_ENDPOINTS.ORDER}/process/${id}/${status}`
    );
  },

  async markDelivered(id: number): Promise<void> {
    return apiClient.put(`${API_ENDPOINTS.ORDER}/delivered/${id}`);
  },

  async getByRestaurantAndStatus(
    restaurantId: number,
    status: string
  ): Promise<OrderDTO[]> {
    return apiClient.get<OrderDTO[]>(
      `${API_ENDPOINTS.ORDER}/restaurant/${restaurantId}/status/${status}`
    );
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.ORDER}/${id}`);
  },

  async updatePaymentStatus(id: number, status: string): Promise<void> {
    return apiClient.post(
      `${API_ENDPOINTS.ORDER}/payment-status/${id}?status=${status}`
    );
  },

  async getPendingCount(
    restaurantId: number,
    status: string = ORDER_STATUS.EN_ATTENTE
  ): Promise<number> {
    const data = await apiClient.get<{ count?: number }>(
      `${API_ENDPOINTS.ORDER}/restaurant/${restaurantId}/count?status=${status}`
    );
    return data.count ?? 0;
  },
};

export const ORDER_STATUSES = Object.values(ORDER_STATUS);
