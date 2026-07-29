import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { ChangePasswordRequest, UpdateProfilRequest, UtilisateurDTO } from '@/types';

export const userService = {
  async getProfile(): Promise<UtilisateurDTO> {
    return apiClient.get<UtilisateurDTO>(API_ENDPOINTS.PROFILE);
  },

  async updateProfile(data: UpdateProfilRequest): Promise<string> {
    return apiClient.put<string>(API_ENDPOINTS.PROFILE, data);
  },

  async changePassword(data: ChangePasswordRequest): Promise<string> {
    return apiClient.put<string>(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
  },

  async deleteProfile(): Promise<{ outcome: string; message: string }> {
    return apiClient.delete<{ outcome: string; message: string }>(
      API_ENDPOINTS.PROFILE
    );
  },
};
