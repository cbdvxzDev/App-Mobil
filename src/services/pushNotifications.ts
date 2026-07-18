import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebase';

// Comportamiento de notificaciones cuando la app está abierta
Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true, 
      shouldShowList: true,
    }),
  });

// ─── Registrar dispositivo y guardar token ────────────────────────────────────

export async function initPushNotifications(userId: string): Promise<string | null> {
  if (!Device.isDevice) {
    console.warn('[Push] Las notificaciones push solo funcionan en dispositivos físicos.');
    return null;
  }

  try {
    // Verificar / pedir permisos
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('[Push] Permiso de notificaciones denegado.');
      return null;
    }

    // Canal Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('giborsec-alerts', {
        name: 'Alertas GiborSec',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: 'default',
        lightColor: '#3D7A5A',
      });
    }

    // Obtener token Expo Push
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID ?? '', // reemplazar con el de eas.json
    });
    const token = tokenData.data;

    // Guardar token en Firestore
    if (userId) {
      await updateDoc(doc(db, 'users', userId), {
        expoPushToken: token,
        pushTokenUpdatedAt: serverTimestamp(),
      }).catch(() => {/* usuario puede no tener doc todavía */});
    }

    console.log('[Push] Token registrado:', token);
    return token;

  } catch (err) {
    console.error('[Push] Error inicializando notificaciones:', err);
    return null;
  }
}

// ─── Notificación local inmediata ─────────────────────────────────────────────
// Úsala cuando la app detecte una amenaza (no requiere internet)

export async function sendLocalNotification(opts: {
  title: string;
  body: string;
  data?: Record<string, unknown>;
}) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: opts.title,
      body: opts.body,
      data: opts.data ?? {},
      sound: 'default',
    },
    trigger: null, // inmediata
  });
}

// ─── Helpers de uso frecuente ─────────────────────────────────────────────────

export const notifyCallBlocked = (phoneNumber: string) =>
  sendLocalNotification({
    title: '🛡️ Llamada bloqueada',
    body: `GiborSec bloqueó una llamada sospechosa de ${phoneNumber}`,
    data: { type: 'threat', phoneNumber },
  });

export const notifyDeepfakeDetected = (phoneNumber: string) =>
  sendLocalNotification({
    title: '⚠️ Deepfake detectado',
    body: `Voz sintética identificada en llamada de ${phoneNumber}`,
    data: { type: 'deepfake', phoneNumber },
  });

export const notifyUrlDanger = (url: string) =>
  sendLocalNotification({
    title: '🔴 Enlace peligroso',
    body: `GiborSec bloqueó un enlace malicioso: ${url.slice(0, 40)}...`,
    data: { type: 'threat', url },
  });

// ─── Listener (para manejar tap en notificación) ──────────────────────────────

export function addNotificationResponseListener(
  handler: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(handler);
}