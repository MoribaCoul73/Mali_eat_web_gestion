import { Bell, CheckCheck, Trash2, BellOff } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useRestaurantOrders } from '@/hooks/useDashboard';
import { useRestaurant } from '@/hooks/useDashboard';
import { useEffect } from 'react';
import { notificationService } from '@/services/notificationService';
import {
  PageHeader,
  EmptyState,
  Badge,
} from '@/components/ui';
import { ORDER_STATUS_LABELS } from '@/constants';

export function NotificationsPage() {
  const { data: restaurant } = useRestaurant();
  const { data: orders } = useRestaurantOrders(restaurant?.id);
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();

  // Auto-generate notifications from new orders
  useEffect(() => {
    if (!orders) return;
    const existingIds = new Set(
      notificationService
        .getAll()
        .filter((n) => n.orderId)
        .map((n) => `order-${n.orderId}`)
    );
    orders.forEach((order) => {
      const key = `order-${order.id}`;
      if (!existingIds.has(key)) {
        notificationService.add({
          title: 'Nouvelle commande',
          body: `Commande #${order.id} - ${order.grandTotal.toFixed(2)} FCFA - ${ORDER_STATUS_LABELS[order.orderStatus] ?? order.orderStatus}`,
          type: 'order',
          orderId: order.id,
        });
      }
    });
  }, [orders]);

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Restez informé de l'activité de votre restaurant"
        action={
          unreadCount > 0 ? (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <CheckCheck className="h-4 w-4" />
              Tout marquer lu
            </button>
          ) : null
        }
      />

      {notifications.length === 0 ? (
        <EmptyState
          icon={<BellOff className="h-12 w-12" />}
          title="Aucune notification"
          message="Vous serez notifié des nouvelles commandes et mises à jour."
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between">
            <Badge className="bg-orange-50 text-orange-700 border-orange-200">
              {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
            </Badge>
            <button
              onClick={clearAll}
              className="flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              Tout effacer
            </button>
          </div>

          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-3 rounded-xl border p-4 shadow-sm transition ${
                  notif.read
                    ? 'border-slate-200 bg-white'
                    : 'border-orange-200 bg-orange-50/50'
                }`}
              >
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg ${
                    notif.read
                      ? 'bg-slate-100 text-slate-400'
                      : 'bg-orange-100 text-orange-600'
                  }`}
                >
                  <Bell className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {notif.title}
                        {!notif.read && (
                          <span className="ml-2 inline-block h-2 w-2 rounded-full bg-orange-500" />
                        )}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {notif.body}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {new Date(notif.createdAt).toLocaleString('fr-FR')}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      {!notif.read && (
                        <button
                          onClick={() => markAsRead(notif.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                          title="Marquer comme lu"
                        >
                          <CheckCheck className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notif.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
