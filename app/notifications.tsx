import { create } from 'zustand';

export type NotificationType = 'threat' | 'deepfake' | 'info' | 'success';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  time: string;
  timestamp: number;
  read: boolean;
}

interface NotificationsStore {
  notifications: Notification[];
  unreadCount: number;

  enableThreats: boolean;
  enableDeepfakes: boolean;
  enableUpdates: boolean;
  pushEnabled: boolean;
  sound: boolean;
  vibration: boolean;

  addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;

  setPushEnabled: (value: boolean) => void;
  setEnableThreats: (value: boolean) => void;
  setEnableDeepfakes: (value: boolean) => void;
  setEnableUpdates: (value: boolean) => void;
  setSound: (value: boolean) => void;
  setVibration: (value: boolean) => void;
}

export const useNotifications = create<NotificationsStore>((set) => ({
  notifications: [
    {
      id: '1',
      type: 'threat',
      title: 'Amenaza bloqueada',
      message: 'Número sospechoso +57 300 123 4567 bloqueado automáticamente',
      time: 'Hace 15 min',
      timestamp: Date.now() - 15 * 60 * 1000,
      read: false,
    },
    {
      id: '2',
      type: 'deepfake',
      title: 'Deepfake detectado',
      message: 'Voz sintética identificada en llamada entrante',
      time: 'Hace 1 hora',
      timestamp: Date.now() - 60 * 60 * 1000,
      read: false,
    },
    {
      id: '3',
      type: 'success',
      title: 'Análisis completado',
      message: '247 llamadas analizadas hoy. 18 amenazas bloqueadas.',
      time: 'Hace 3 horas',
      timestamp: Date.now() - 3 * 60 * 60 * 1000,
      read: true,
    },
  ],
  unreadCount: 2,

  enableThreats: true,
  enableDeepfakes: true,
  enableUpdates: true,
  pushEnabled: true,
  sound: true,
  vibration: true,

  addNotification: (notification) => set((state) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: Date.now(),
      read: false,
    };
    
    return {
      notifications: [newNotification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    };
  }),
  
  markAsRead: (id) => set((state) => {
    const notification = state.notifications.find(n => n.id === id);
    if (!notification || notification.read) return state;
    
    return {
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    };
  }),
  
  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
    unreadCount: 0,
  })),
  
  clearAll: () => set({
    notifications: [],
    unreadCount: 0,
  }),

  setPushEnabled: (value) => set({ pushEnabled: value }),
  setEnableThreats: (value) => set({ enableThreats: value }),
  setEnableDeepfakes: (value) => set({ enableDeepfakes: value }),
  setEnableUpdates: (value) => set({ enableUpdates: value }),
  setSound: (value) => set({ sound: value }),
  setVibration: (value) => set({ vibration: value }),
}));