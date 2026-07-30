import { apiClient } from '@/api/axios';
import { API_ENDPOINTS } from '@/constants';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  type?: string;
  orderId?: number;
}

const STORAGE_KEY = 'app_notifications';
export const NOTIFICATIONS_CHANGED_EVENT = 'app-notifications-changed';

function loadFromStorage(): AppNotification[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AppNotification[]) : [];
  } catch {
    return [];
  }
}

function saveToStorage(notifs: AppNotification[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
}

export const notificationService = {
  getAll(): AppNotification[] {
    return loadFromStorage().sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  add(notification: Omit<AppNotification, 'id' | 'createdAt' | 'read'>): void {
    const all = loadFromStorage();
    const newNotif: AppNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      read: false,
    };
    all.unshift(newNotif);
    saveToStorage(all.slice(0, 50));
  },

  markAsRead(id: string): void {
    const all = loadFromStorage().map((n) =>
      n.id === id ? { ...n, read: true } : n
    );
    saveToStorage(all);
  },

  markAllAsRead(): void {
    const all = loadFromStorage().map((n) => ({ ...n, read: true }));
    saveToStorage(all);
  },

  delete(id: string): void {
    saveToStorage(loadFromStorage().filter((n) => n.id !== id));
  },

  clearAll(): void {
    saveToStorage([]);
  },

  unreadCount(): number {
    return loadFromStorage().filter((n) => !n.read).length;
  },

  async sendTest(title: string, body: string): Promise<string> {
    return apiClient.post<string>(`${API_ENDPOINTS.EXPO}/send-notification`, {
      title,
      body,
    });
  },
};
