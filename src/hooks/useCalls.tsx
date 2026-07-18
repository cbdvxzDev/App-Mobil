import { useState, useEffect, useCallback } from 'react';
import { useAuth } from './useAuth';
import {
  subscribeToRecentCalls,
  getCallsByCategory,
  saveCall,
  type CallRecord,
  type CallCategory,
} from '../firebase/fireStoreService';

interface UseCallsReturn {
  calls: CallRecord[];
  isLoading: boolean;
  error: string | null;
  addCall: (call: Omit<CallRecord, 'id'>) => Promise<string | null>;
  fetchByCategory: (category: CallCategory) => Promise<CallRecord[]>;
  refresh: () => void;
}

export function useCalls(limitCount = 50): UseCallsReturn {
  const { user } = useAuth();
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0); // fuerza re-suscripción en refresh

  useEffect(() => {
    if (!user) {
      setCalls([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = subscribeToRecentCalls(
      user.uid,
      (newCalls) => {
        setCalls(newCalls);
        setIsLoading(false);
      },
      limitCount
    );

    return unsubscribe;
  }, [user, limitCount, tick]);

  const addCall = useCallback(
    async (call: Omit<CallRecord, 'id'>): Promise<string | null> => {
      if (!user) return null;
      try {
        const id = await saveCall(user.uid, call);
        return id;
      } catch (err) {
        console.error('[useCalls] Error guardando llamada:', err);
        setError('No se pudo guardar la llamada.');
        return null;
      }
    },
    [user]
  );

  const fetchByCategory = useCallback(
    async (category: CallCategory): Promise<CallRecord[]> => {
      if (!user) return [];
      try {
        return await getCallsByCategory(user.uid, category);
      } catch (err) {
        console.error('[useCalls] Error filtrando llamadas:', err);
        return [];
      }
    },
    [user]
  );

  const refresh = () => setTick((t) => t + 1);

  return { calls, isLoading, error, addCall, fetchByCategory, refresh };
}