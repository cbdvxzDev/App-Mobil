import { Platform } from 'react-native';
// CORRECCIÓN: Se eliminó `const {} = NativeModules.CallManagerModule`
// porque el módulo nativo no está registrado y lanzaba NullReferenceError
// en producción. Descomentar solo cuando el módulo nativo real esté compilado.

export type PermissionKey =
  | 'phone'
  | 'callScreening'
  | 'callDirectory'
  | 'accessibility'
  | 'audioStream';

interface CallData {
  phoneNumber: string;
  timestamp: string;
  isBlocked: boolean;
  blockReason?: 'AI_VOICE' | 'COMMUNITY_SPAM' | 'WHITELIST' | 'NONE';
}

export const NativeBridge = {

  checkPermission: async (key: PermissionKey): Promise<boolean> => {
    console.log(`[NativeBridge] checkPermission: ${key}`);
    if (key === 'callScreening' && Platform.OS === 'android') {
      return new Promise(resolve => setTimeout(() => resolve(true), 150));
    }
    if (key === 'callDirectory' && Platform.OS === 'ios') {
      return new Promise(resolve => setTimeout(() => resolve(true), 150));
    }
    const granted = Math.random() > 0.1;
    return new Promise(resolve => setTimeout(() => resolve(granted), 150));
  },

  requestPermission: async (key: PermissionKey): Promise<boolean> => {
    console.log(`[NativeBridge] requestPermission: ${key}`);
    return new Promise(resolve => setTimeout(() => resolve(true), 300));
  },

  registerBlocklist: async (numbers: string[]): Promise<void> => {
    console.log(`[NativeBridge] registerBlocklist: Registrando ${numbers.length} números.`);
    return new Promise(resolve => setTimeout(() => {
        resolve();
    }, 250));
  },

  getBlockedNumbers: async (): Promise<string[]> => {
    console.log('[NativeBridge] getBlockedNumbers');
    return new Promise(resolve =>
      setTimeout(() => resolve(['+123456789', '+987654321', '+5512345678']), 200)
    );
  },

  setCallFilterActive: async (isActive: boolean): Promise<boolean> => {
    console.log(`[NativeBridge] Estableciendo filtro de llamadas a: ${isActive ? 'ACTIVO' : 'INACTIVO'}`);

    if (!isActive) {
      console.log('[NativeBridge] Desactivación exitosa.');
      return true;
    }

    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('[NativeBridge] Servicio de IA monitoreo de llamadas inicializado.');
    return true;
  },

  blockIncomingCall: async (phoneNumber: string, reason: string = 'AI_DETECTED_SCAM'): Promise<boolean> => {
    console.log(`[NativeBridge] BLOQUEANDO: ${phoneNumber} (Razón: ${reason})`);
    await new Promise(resolve => setTimeout(resolve, 50));
    // TODO: implementar llamada real al módulo nativo de Android/iOS aquí
    return true;
  },

  startAudioAnalysis: async (callId: string): Promise<{ success: boolean; message: string }> => {
    console.log(`[NativeBridge] Iniciando análisis de audio para CallID: ${callId}`);

    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      await new Promise(resolve => setTimeout(resolve, 100));
      return { success: true, message: 'Audio stream pipe abierto a AIService.' };
    }

    return { success: false, message: 'Plataforma no soporta acceso al audio de la llamada.' };
  },

  getRecentCallActivity: async (limit: number = 10): Promise<CallData[]> => {
    console.log(`[NativeBridge] Obteniendo últimas ${limit} actividades de filtro...`);

    const mockData: CallData[] = [
      { phoneNumber: '+57 300 123 4567', timestamp: new Date(Date.now() - 600000).toISOString(),  isBlocked: true,  blockReason: 'AI_VOICE' },
      { phoneNumber: '+57 300 987 6543', timestamp: new Date(Date.now() - 3600000).toISOString(), isBlocked: true,  blockReason: 'COMMUNITY_SPAM' },
      { phoneNumber: '+57 310 111 2222', timestamp: new Date(Date.now() - 7200000).toISOString(), isBlocked: false, blockReason: 'NONE' },
    ];

    await new Promise(resolve => setTimeout(resolve, 300));
    return mockData.slice(0, limit);
  },
};