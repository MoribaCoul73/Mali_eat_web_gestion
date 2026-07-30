import { useCallback, useEffect, useState } from 'react';
import { Client, type IMessage } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getToken } from '@/api/axios';
import { orderService } from '@/services/orderService';
import { notificationService } from '@/services/notificationService';
import { playNewOrderChime } from '@/lib/sound';
import { STORAGE_KEYS, WS_URL } from '@/constants';
import type { RestaurantOrderEvent } from '@/types';

const RESYNC_INTERVAL = 30000;

export function useRealtimeOrders(restaurantId?: number) {
  const queryClient = useQueryClient();
  const [pendingCount, setPendingCount] = useState(0);
  const [connected, setConnected] = useState(false);

  const resync = useCallback(async () => {
    if (!restaurantId) return;
    try {
      const count = await orderService.getPendingCount(restaurantId);
      setPendingCount(count);
    } catch {
      // keep last known count; next poll/reconnect will retry
    }
  }, [restaurantId]);

  useEffect(() => {
    if (!restaurantId) return;

    resync();

    const client = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 5000,
      beforeConnect: () => {
        const token = getToken(STORAGE_KEYS.ACCESS_TOKEN);
        client.connectHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      },
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/orders/${restaurantId}`, (message: IMessage) => {
          let event: RestaurantOrderEvent;
          try {
            event = JSON.parse(message.body) as RestaurantOrderEvent;
          } catch {
            return;
          }

          setPendingCount(event.pendingCount);
          queryClient.invalidateQueries({ queryKey: ['orders'] });
          queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });

          if (event.type === 'NEW_ORDER') {
            playNewOrderChime();
            notificationService.add({
              title: 'Nouvelle commande',
              body: `Commande #${event.orderId} — ${event.grandTotal.toLocaleString('fr-FR')} FCFA`,
              type: 'NEW_ORDER',
              orderId: event.orderId,
            });
            toast.success(`Nouvelle commande #${event.orderId}`);
          } else if (event.type === 'ORDER_CANCELLED') {
            toast(`Commande #${event.orderId} annulée`, { icon: 'ℹ️' });
          }
        });
        resync();
      },
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });

    client.activate();
    const pollId = window.setInterval(resync, RESYNC_INTERVAL);

    return () => {
      window.clearInterval(pollId);
      client.deactivate();
      setConnected(false);
    };
  }, [restaurantId, resync, queryClient]);

  return { pendingCount, connected };
}
