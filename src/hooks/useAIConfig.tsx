import { useState, useEffect, useCallback } from 'react';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useAuth } from './useAuth';

export interface AIConfig {
  autoBlock: boolean;
  blockUnknown: boolean;
  blockInternational: boolean;
  voiceDetection: boolean;
  videoDetection: boolean;
  realtimeAnalysis: boolean;
  sensitivity: number;        // 0-3
  notificationsEnabled: boolean;
  deepfakeDetection: boolean;
}

const DEFAULTS: AIConfig = {
  autoBlock: true,
  blockUnknown: false,
  blockInternational: false,
  voiceDetection: true,
  videoDetection: true,
  realtimeAnalysis: true,
  sensitivity: 2,
  notificationsEnabled: true,
  deepfakeDetection: true,
};

export function useAIConfig() {
  const { user } = useAuth();
  const [config, setConfig] = useState<AIConfig>(DEFAULTS);
  const [isLoading, setIsLoading] = useState(true);

  // Suscripción en tiempo real
  useEffect(() => {
    if (!user) { setIsLoading(false); return; }

    const ref = doc(db, 'users', user.uid, 'meta', 'aiConfig');
    const unsub = onSnapshot(ref, snap => {
      if (snap.exists()) {
        setConfig({ ...DEFAULTS, ...(snap.data() as Partial<AIConfig>) });
      } else {
        // Primera vez — crear con valores por defecto
        setDoc(ref, { ...DEFAULTS, updatedAt: serverTimestamp() });
      }
      setIsLoading(false);
    });

    return unsub;
  }, [user]);

  // Actualizar un campo individual
  const updateConfig = useCallback(async (patch: Partial<AIConfig>) => {
    if (!user) return;
    // Actualización optimista en local
    setConfig(prev => ({ ...prev, ...patch }));
    try {
      const ref = doc(db, 'users', user.uid, 'meta', 'aiConfig');
      await setDoc(ref, { ...patch, updatedAt: serverTimestamp() }, { merge: true });
    } catch (err) {
      console.error('[useAIConfig] Error guardando config:', err);
      // Revertir si falla
      setConfig(prev => prev);
    }
  }, [user]);

  return { config, isLoading, updateConfig };
}