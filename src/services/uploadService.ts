import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';

export interface UploadImageResponse {
  url: string;
}

export const uploadService = {
  async uploadImage(file: File): Promise<UploadImageResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post<UploadImageResponse>(
      API_ENDPOINTS.UPLOAD_IMAGE,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  },
};
