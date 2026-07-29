import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { foodService } from '@/services/foodService';
import type { FoodDTO } from '@/types';

export function useFoods(restaurantId?: number) {
  return useQuery({
    queryKey: ['foods', 'restaurant', restaurantId],
    queryFn: () => foodService.getByRestaurant(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useFood(id?: number) {
  return useQuery({
    queryKey: ['food', id],
    queryFn: () => foodService.getById(id!),
    enabled: !!id,
  });
}

export function useCreateFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<FoodDTO>) => foodService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}

export function useUpdateFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<FoodDTO>;
    }) => foodService.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['foods'] });
      qc.invalidateQueries({ queryKey: ['food'] });
    },
  });
}

export function useDeleteFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => foodService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}

export function useToggleFoodAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      isAvailable,
    }: {
      id: number;
      isAvailable: boolean;
    }) => foodService.setAvailability(id, isAvailable),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}
