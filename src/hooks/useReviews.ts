import { useQuery } from '@tanstack/react-query';
import { ratingService } from '@/services/ratingService';
import { useRestaurant } from '@/hooks/useDashboard';

export function useReviews() {
  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  return useQuery({
    queryKey: ['reviews', 'restaurant', restaurantId],
    queryFn: () => ratingService.getByRestaurant(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useAverageRating(restaurantId?: number) {
  return useQuery({
    queryKey: ['average-rating', restaurantId],
    queryFn: () => ratingService.getAverage(restaurantId!),
    enabled: !!restaurantId,
  });
}
