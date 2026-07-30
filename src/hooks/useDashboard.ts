import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { restaurantService } from '@/services/restaurantService';
import { foodService } from '@/services/foodService';
import { orderService } from '@/services/orderService';
import { ratingService } from '@/services/ratingService';
import { useAuth } from '@/contexts/AuthContext';
import type { DashboardStats } from '@/types';
import { ORDER_STATUS } from '@/constants';

export function useRestaurant() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['restaurant', user?.uid],
    queryFn: async () => {
      if (!user?.uid) throw new Error('No user');
      return restaurantService.getByOwner(user.uid);
    },
    enabled: !!user?.uid,
  });
}

export function useRestaurantFoods(restaurantId?: number) {
  return useQuery({
    queryKey: ['foods', 'restaurant', restaurantId],
    queryFn: () => foodService.getByRestaurant(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useRestaurantOrders(restaurantId?: number) {
  return useQuery({
    queryKey: ['orders', 'restaurant', restaurantId],
    queryFn: () => orderService.getRestaurantOrders(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useRestaurantReviews(restaurantId?: number) {
  return useQuery({
    queryKey: ['reviews', 'restaurant', restaurantId],
    queryFn: () => ratingService.getByRestaurant(restaurantId!),
    enabled: !!restaurantId,
  });
}

export function useDashboardStats(restaurantId?: number) {
  const foodsQuery = useRestaurantFoods(restaurantId);
  const ordersQuery = useRestaurantOrders(restaurantId);
  const reviewsQuery = useRestaurantReviews(restaurantId);

  const isLoading =
    foodsQuery.isLoading || ordersQuery.isLoading || reviewsQuery.isLoading;
  const isError =
    foodsQuery.isError || ordersQuery.isError || reviewsQuery.isError;

  const data = useMemo<DashboardStats | undefined>(() => {
    if (!foodsQuery.data || !ordersQuery.data || !reviewsQuery.data) {
      return undefined;
    }

    const foods = foodsQuery.data;
    const orders = ordersQuery.data;
    const reviews = reviewsQuery.data;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orders.filter((o) => new Date(o.orderDate) >= today);

    const totalRevenue = orders
      .filter(
        (o) =>
          o.orderStatus === ORDER_STATUS.LIVREE ||
          o.orderStatus === ORDER_STATUS.EN_LIVRAISON
      )
      .reduce((sum, o) => sum + (o.grandTotal ?? 0), 0);

    const pending = orders.filter(
      (o) => o.orderStatus === ORDER_STATUS.EN_ATTENTE
    ).length;
    const completed = orders.filter(
      (o) => o.orderStatus === ORDER_STATUS.LIVREE
    ).length;
    const cancelled = orders.filter(
      (o) => o.orderStatus === ORDER_STATUS.ANNULEE
    ).length;
    const available = foods.filter((f) => f.available).length;
    const unavailable = foods.filter((f) => !f.available).length;

    const uniqueCustomers = new Set(orders.map((o) => o.userId)).size;
    const avgRating =
      reviews.length > 0
        ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
        : 0;

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders: pending,
      completedOrders: completed,
      cancelledOrders: cancelled,
      availableFoods: available,
      unavailableFoods: unavailable,
      totalCustomers: uniqueCustomers,
      totalReviews: reviews.length,
      averageRating: avgRating,
      todayOrders: todayOrders.length,
    };
  }, [foodsQuery.data, ordersQuery.data, reviewsQuery.data]);

  return { data, isLoading, isError };
}
