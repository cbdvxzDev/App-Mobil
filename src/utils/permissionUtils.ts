import * as Contacts from 'expo-contacts';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';

export type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export const REQUIRED_PERMISSIONS = {
  CONTACTS: 'CONTACTS',
  NOTIFICATIONS: 'NOTIFICATIONS',
  CALL_STATE: 'android.permission.READ_CALL_LOG', 
} as const;

interface PermissionResponse {
  status: 'granted' | 'denied' | 'undetermined';
  expires?: 'never' | number;
  canAskAgain?: boolean;
}

const showPermissionDeniedAlert = (permissionName: string) => {
  Alert.alert(
    "Permiso Requerido",
    `El permiso de ${permissionName} es esencial para que GiborSec funcione. Por favor, actívalo en los ajustes de tu teléfono.`,
    [{ text: "OK" }]
  );
};

export const requestSinglePermission = async (permissionType: string): Promise<PermissionStatus> => {
  if (Platform.OS === 'web') {
    console.warn("Solicitud de permisos de plataforma omitida en Web.");
    return 'granted';
  }

  try {
    let status: PermissionStatus = 'undetermined';

    switch (permissionType) {
      case REQUIRED_PERMISSIONS.CONTACTS: {
        const { status: contactStatus } = await Contacts.requestPermissionsAsync();
        status = contactStatus as PermissionStatus;
        break;
      }
      case REQUIRED_PERMISSIONS.NOTIFICATIONS: {
        const { status: notifStatus } = await Notifications.requestPermissionsAsync();
        status = notifStatus as PermissionStatus;
        break;
      }
      default:
        console.warn(`Permiso desconocido: ${permissionType}`);
        return 'undetermined';
    }

    if (status !== 'granted') {
      showPermissionDeniedAlert(permissionType);
      return 'denied';
    }

    return 'granted';
  } catch (error) {
    console.error(`Error solicitando permiso ${permissionType}:`, error);
    return 'denied';
  }
};

export const checkAllRequiredPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return true;

  try {
    const [contactsResult, notificationsResult] = await Promise.all([
      Contacts.getPermissionsAsync(),
      Notifications.getPermissionsAsync(),
    ]);

    const results: PermissionResponse[] = [contactsResult, notificationsResult];
    const allGranted = results.every((res: PermissionResponse) => res.status === 'granted');

    return allGranted;
  } catch (error) {
    console.error('Error verificando permisos:', error);
    return false;
  }
};

export const requestCriticalPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return true;

  try {
    const contactsStatus = await requestSinglePermission(REQUIRED_PERMISSIONS.CONTACTS);
    if (contactsStatus !== 'granted') return false;

    const notificationsStatus = await requestSinglePermission(REQUIRED_PERMISSIONS.NOTIFICATIONS);
    if (notificationsStatus !== 'granted') return false;

    Alert.alert(
      "Permiso de Llamada",
      "GiborSec necesita el permiso de 'Gestionar llamadas telefónicas' para interceptar spam. Por favor, concédelo.",
      [{ text: "OK" }]
    );

    return true;
  } catch (error) {
    console.error('Error solicitando permisos críticos:', error);
    return false;
  }
};