import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { promotionService } from '@/services/promotionService';
import type { PromoCode } from '@/types';

export function useActivePromos() {
  return useQuery({
    queryKey: ['promos', 'active'],
    queryFn: () => promotionService.getActivePromos(),
  });
}

export function usePromoCodes() {
  return useQuery({
    queryKey: ['promo-codes'],
    queryFn: () => promotionService.getAllPromoCodes(),
  });
}

export function useCreatePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<PromoCode>) =>
      promotionService.createPromoCode(data),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['promo-codes'] }),
  });
}

export function useTogglePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promotionService.togglePromoCode(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['promo-codes'] }),
  });
}

export function useDeletePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => promotionService.deletePromoCode(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['promo-codes'] }),
  });
}

export function useDeactivateFoodPromo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (foodId: number) => promotionService.deactivatePromo(foodId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['promos'] });
      qc.invalidateQueries({ queryKey: ['foods'] });
    },
  });
}
