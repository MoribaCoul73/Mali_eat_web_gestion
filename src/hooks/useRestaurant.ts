import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { restaurantService } from '@/services/restaurantService';
import type { HoraireDTO, RestaurantDTO } from '@/types';

export function useRestaurantProfile(id?: number) {
  return useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => restaurantService.getById(id!),
    enabled: !!id,
  });
}

export function useUpdateRestaurant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<RestaurantDTO>;
    }) => restaurantService.update(id, data),
    onSuccess: (data, variables) => {
      qc.invalidateQueries({ queryKey: ['restaurant', variables.id] });
      qc.invalidateQueries({ queryKey: ['restaurant'] });
    },
  });
}

export function useToggleAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: number; isAvailable: boolean }) =>
      restaurantService.setAvailability(id, isAvailable),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['restaurant'] });
    },
  });
}

export function useOpeningHours(restaurantId?: number) {
  return useQuery({
    queryKey: ['hours', restaurantId],
    queryFn: () => restaurantService.getOpeningHours(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useSaveOpeningHours() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      restaurantId,
      hours,
    }: {
      restaurantId: number;
      hours: HoraireDTO[];
    }) => restaurantService.updateOpeningHours(restaurantId, hours),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: ['hours', variables.restaurantId] });
    },
  });
}
