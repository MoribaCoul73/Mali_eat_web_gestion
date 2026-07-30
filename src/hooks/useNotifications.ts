import { useEffect, useState } from 'react';
import {
  NOTIFICATIONS_CHANGED_EVENT,
  notificationService,
} from '@/services/notificationService';
import type { AppNotification } from '@/services/notificationService';

export function useNotifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>(
    notificationService.getAll()
  );

  const refresh = () => setNotifications(notificationService.getAll());

  const markAsRead = (id: string) => {
    notificationService.markAsRead(id);
    refresh();
  };

  const markAllAsRead = () => {
    notificationService.markAllAsRead();
    refresh();
  };

  const deleteNotification = (id: string) => {
    notificationService.delete(id);
    refresh();
  };

  const clearAll = () => {
    notificationService.clearAll();
    refresh();
  };

  useEffect(() => {
    refresh();
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh);
  }, []);

  return {
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    refresh,
  };
}
