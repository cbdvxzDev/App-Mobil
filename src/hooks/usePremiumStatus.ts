import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkPremiumStatus, purchasePlan, type SubscriptionPlan } from '../services/PaymentsService';

const CACHE_KEY          = 'GIBORSEC_PREMIUM_CACHE';
const CACHE_EXPIRES_KEY  = 'GIBORSEC_PREMIUM_CACHE_EXPIRES';
const TRIAL_END_DATE_KEY = 'GIBORSEC_TRIAL_END';
const TRIAL_DURATION_DAYS = 7;
const CACHE_TTL_MS        = 1000 * 60 * 60; // 1 hora

export interface PremiumStatus {
  isPremium:        boolean;
  isTrialActive:    boolean;
  trialDaysLeft:    number;
  loading:          boolean;
  upgradeToPremium: (plan: SubscriptionPlan) => Promise<{ success: boolean; message: string }>;
  startTrial:       () => Promise<void>;
  resetPremium:     () => Promise<void>;
  refresh:          () => Promise<void>;
}

async function loadFromCache(): Promise<boolean | null> {
  try {
    const expires = await AsyncStorage.getItem(CACHE_EXPIRES_KEY);
    if (!expires || Date.now() > parseInt(expires)) return null;
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached === 'true';
  } catch { return null; }
}

async function saveToCache(value: boolean) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, String(value));
    await AsyncStorage.setItem(CACHE_EXPIRES_KEY, String(Date.now() + CACHE_TTL_MS));
  } catch {}
}

export function usePremiumStatus(): PremiumStatus {
  const [isPremium,    setIsPremium]    = useState(false);
  const [trialEndDate, setTrialEndDate] = useState<Date | null>(null);
  const [loading,      setLoading]      = useState(true);

  const now           = new Date();
  const daysLeft      = trialEndDate
    ? Math.ceil((trialEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    : 0;
  const isTrialActive = daysLeft > 0 && !isPremium;
  const trialDaysLeft = Math.max(0, daysLeft);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Caché para respuesta inmediata (evita parpadeo de UI)
      const cached = await loadFromCache();
      if (cached !== null) setIsPremium(cached);

      // 2. RevenueCat como fuente de verdad (o mock en dev si no hay API key)
      const rcPremium = await checkPremiumStatus();
      setIsPremium(rcPremium);
      await saveToCache(rcPremium);

      // 3. Estado del trial
      const trialDateValue = await AsyncStorage.getItem(TRIAL_END_DATE_KEY);
      if (trialDateValue) setTrialEndDate(new Date(trialDateValue));
    } catch (err) {
      console.warn('[usePremiumStatus] Error en refresh:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const startTrial = async () => {
    if (isPremium || isTrialActive) return;
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + TRIAL_DURATION_DAYS);
    try {
      await AsyncStorage.setItem(TRIAL_END_DATE_KEY, endDate.toISOString());
      setTrialEndDate(endDate);
    } catch (err) {
      console.warn('[usePremiumStatus] Error iniciando trial:', err);
    }
  };

  // Acepta el plan completo y delega en PaymentsService
  const upgradeToPremium = async (
    plan: SubscriptionPlan
  ): Promise<{ success: boolean; message: string }> => {
    const result = await purchasePlan(plan);
    if (result.success) await refresh();
    return { success: result.success, message: result.message };
  };

  const resetPremium = async () => {
    if (__DEV__) {
      setIsPremium(false);
      setTrialEndDate(null);
      await AsyncStorage.multiRemove([CACHE_KEY, CACHE_EXPIRES_KEY, TRIAL_END_DATE_KEY]);
    }
  };

  return {
    isPremium,
    isTrialActive,
    trialDaysLeft,
    loading,
    upgradeToPremium,
    startTrial,
    resetPremium,
    refresh,
  };
}