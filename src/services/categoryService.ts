import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';
import type { CategoryDTO } from '@/types';

export const categoryService = {
  async getAll(): Promise<CategoryDTO[]> {
    return apiClient.get<CategoryDTO[]>(API_ENDPOINTS.CATEGORY);
  },

  async getById(id: number): Promise<CategoryDTO> {
    return apiClient.get<CategoryDTO>(`${API_ENDPOINTS.CATEGORY}/${id}`);
  },

  async create(data: Partial<CategoryDTO>): Promise<CategoryDTO> {
    return apiClient.post<CategoryDTO>(API_ENDPOINTS.CATEGORY, data);
  },

  async update(id: number, data: Partial<CategoryDTO>): Promise<CategoryDTO> {
    return apiClient.put<CategoryDTO>(
      `${API_ENDPOINTS.CATEGORY}/${id}`,
      data
    );
  },

  async delete(id: number): Promise<void> {
    return apiClient.delete(`${API_ENDPOINTS.CATEGORY}/${id}`);
  },
};
