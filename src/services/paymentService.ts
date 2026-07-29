import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { PaymentDTO } from '@/types';

export const paymentService = {
  async getHistory(): Promise<PaymentDTO[]> {
    return apiClient.get<PaymentDTO[]>(
      `${API_ENDPOINTS.PAYMENTS}/history`
    );
  },

  async getAdminHistory(): Promise<PaymentDTO[]> {
    return apiClient.get<PaymentDTO[]>(
      `${API_ENDPOINTS.PAYMENTS}/admin`
    );
  },
};
