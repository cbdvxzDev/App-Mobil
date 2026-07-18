/**
 * NotificationsStore.ts
 * Store Zustand para el historial de notificaciones en memoria.
 * Se puebla cuando la app detecta amenazas, deepfakes o bloqueos.
 */
import { create } from 'zustand';

export type NotificationType = 'threat' | 'deepfake' | 'info' | 'success';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  timestamp: number;
  read: boolean;
}

interface NotificationsStore {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (n: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

export const useNotificationsStore = create<NotificationsStore>((set) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (n) => set((state) => ({
    notifications: [
      { ...n, id: Date.now().toString(), timestamp: Date.now(), read: false },
      ...state.notifications,
    ],
    unreadCount: state.unreadCount + 1,
  })),

  markAsRead: (id) => set((state) => {
    const found = state.notifications.find(n => n.id === id);
    if (!found || found.read) return state;
    return {
      notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
      unreadCount: Math.max(0, state.unreadCount - 1),
    };
  }),

  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
    unreadCount: 0,
  })),

  clearAll: () => set({ notifications: [], unreadCount: 0 }),
}));