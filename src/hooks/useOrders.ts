import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { orderService } from '@/services/orderService';
import type { OrderDTO } from '@/types';

export function useOrders(restaurantId?: number) {
  return useQuery({
    queryKey: ['orders', 'restaurant', restaurantId],
    queryFn: () => orderService.getRestaurantOrders(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useOrder(id?: number) {
  return useQuery({
    queryKey: ['order', id],
    queryFn: () => orderService.getById(id!),
    enabled: !!id,
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      orderService.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['order'] });
    },
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => orderService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['orders'] }),
  });
}
