import { useQuery } from '@tanstack/react-query';
import { paymentService } from '@/services/paymentService';

export function usePayments() {
  return useQuery({
    queryKey: ['payments'],
    queryFn: () => paymentService.getHistory(),
  });
}
