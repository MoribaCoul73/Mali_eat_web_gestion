import { useMemo, useState } from 'react';
import {
  Truck,
  MapPin,
  Phone,
  User,
  Package,
  Loader2,
  Navigation,
} from 'lucide-react';
import { useRestaurant } from '@/hooks/useDashboard';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useOrders';
import {
  PageHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  Badge,
} from '@/components/ui';
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_COLORS,
} from '@/constants';
import type { OrderDTO } from '@/types';

export function DeliveriesPage() {
  const { data: restaurant } = useRestaurant();
  const restaurantId = restaurant?.id;
  const { data: orders, isLoading, isError, refetch } = useOrders(restaurantId);
  const statusMutation = useUpdateOrderStatus();

  const [filter, setFilter] = useState<'active' | 'delivered' | 'all'>(
    'active'
  );

  const deliveries = useMemo(() => {
    const list = orders ?? [];
    if (filter === 'active') {
      return list.filter(
        (o) =>
          o.orderStatus === ORDER_STATUS.EN_LIVRAISON ||
          o.orderStatus === ORDER_STATUS.EN_PREPARATION
      );
    }
    if (filter === 'delivered') {
      return list.filter((o) => o.orderStatus === ORDER_STATUS.LIVREE);
    }
    return list;
  }, [orders, filter]);

  const handleMarkDelivered = async (id: number) => {
    try {
      await statusMutation.mutateAsync({
        id,
        status: ORDER_STATUS.LIVREE,
      });
    } catch {
      // handled by toast in mutation
    }
  };

  if (isLoading) return <LoadingState label="Chargement des livraisons..." />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  return (
    <div>
      <PageHeader
        title="Livraisons"
        subtitle="Suivez les livraisons en cours et passées"
      />

      {/* Filter tabs */}
      <div className="mb-4 flex gap-2">
        {[
          { value: 'active' as const, label: 'En cours' },
          { value: 'delivered' as const, label: 'Livrées' },
          { value: 'all' as const, label: 'Toutes' },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              filter === opt.value
                ? 'bg-orange-500 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {deliveries.length === 0 ? (
        <EmptyState
          icon={<Truck className="h-12 w-12" />}
          title="Aucune livraison"
          message="Les livraisons apparaîtront ici lorsque des commandes seront en cours de livraison."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {deliveries.map((order) => (
            <DeliveryCard
              key={order.id}
              order={order}
              onMarkDelivered={handleMarkDelivered}
              updating={statusMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function DeliveryCard({
  order,
  onMarkDelivered,
  updating,
}: {
  order: OrderDTO;
  onMarkDelivered: (id: number) => void;
  updating: boolean;
}) {
  const items = order.orderItems?.length
    ? order.orderItems
    : order.orderedDishes ?? [];
  const isActive = order.orderStatus === ORDER_STATUS.EN_LIVRAISON;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <p className="text-sm font-bold text-slate-800">
            Commande #{order.id}
          </p>
          <p className="text-xs text-slate-500">
            {new Date(order.orderDate).toLocaleString('fr-FR')}
          </p>
        </div>
        <Badge
          className={
            ORDER_STATUS_COLORS[order.orderStatus] ??
            'bg-slate-100 text-slate-600 border-slate-200'
          }
        >
          {ORDER_STATUS_LABELS[order.orderStatus] ?? order.orderStatus}
        </Badge>
      </div>

      {/* Driver info */}
      {order.driverName ? (
        <div className="mb-4 rounded-lg bg-blue-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <User className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">
                {order.driverName}
              </p>
              {order.driverPhone && (
                <a
                  href={`tel:${order.driverPhone}`}
                  className="flex items-center gap-1 text-xs text-blue-600 hover:underline"
                >
                  <Phone className="h-3 w-3" />
                  {order.driverPhone}
                </a>
              )}
            </div>
            {isActive && (
              <span className="flex items-center gap-1 text-xs font-medium text-blue-600">
                <Navigation className="h-3.5 w-3.5 animate-pulse" />
                En route
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="mb-4 rounded-lg bg-amber-50 p-3">
          <p className="flex items-center gap-2 text-xs font-medium text-amber-700">
            <Truck className="h-4 w-4" />
            En attente d'attribution d'un chauffeur
          </p>
        </div>
      )}

      {/* Delivery address */}
      <div className="mb-4 flex items-start gap-2 text-sm text-slate-600">
        <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
        <div>
          <p className="font-medium text-slate-700">
            {order.deliveryAddressName ?? 'Adresse de livraison'}
          </p>
          {order.deliveryAddressDetails && (
            <p className="text-xs text-slate-500">
              {order.deliveryAddressDetails}
            </p>
          )}
        </div>
      </div>

      {/* Items summary */}
      <div className="mb-4 space-y-1">
        {items.slice(0, 3).map((item, i) => (
          <div
            key={i}
            className="flex items-center justify-between text-sm text-slate-600"
          >
            <span className="flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5 text-slate-400" />
              {item.title} × {item.quantity}
            </span>
            <span className="font-medium">
              {(item.price * item.quantity).toFixed(2)} FCFA
            </span>
          </div>
        ))}
        {items.length > 3 && (
          <p className="text-xs text-slate-400">
            +{items.length - 3} autre(s) article(s)
          </p>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
        <span className="text-base font-bold text-slate-800">
          {order.grandTotal.toFixed(2)} FCFA
        </span>
        {isActive && (
          <button
            onClick={() => onMarkDelivered(order.id)}
            disabled={updating}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60"
          >
            {updating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Package className="h-3.5 w-3.5" />
            )}
            Marquer livrée
          </button>
        )}
      </div>
    </div>
  );
}
