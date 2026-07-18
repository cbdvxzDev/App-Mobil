// src/services/PaymentsService.ts
//
// CAMBIOS vs versión anterior:
//  - Ahora usa react-native-purchases (RevenueCat) que ya está instalado.
//  - Los productIds deben coincidir con los que configures en RevenueCat.
//  - Para usarlo: ve a https://revenuecat.com, crea un proyecto y obtén tu API key.
//  - Pon tu API key en .env: EXPO_PUBLIC_REVENUECAT_API_KEY=appl_xxxxx
//  - Si no hay API key, el servicio funciona en modo mock para desarrollo.

import Purchases, {
  type PurchasesPackage,
  type CustomerInfo,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';

// ─── IDs de producto (deben coincidir con App Store / Play Store + RevenueCat) ─
export const PRODUCT_IDS = {
  MONTHLY: 'giborsec_premium_monthly',
  ANNUAL:  'giborsec_premium_annual',
  TRIAL:   'giborsec_trial_7_days',
} as const;

// ─── Identificador del entitlement en RevenueCat ─────────────────────────────
const ENTITLEMENT_ID = 'premium';

// ─── Precios reales de la app (sincronizados con App Store / Play Store) ─────
// ⚠️  Si cambias los precios en las tiendas, actualiza estos valores también.
export const REAL_PRICES = {
  MONTHLY_USD:      '$1.49',
  MONTHLY_VALUE:    1.49,
  ANNUAL_USD:       '$9.99',
  ANNUAL_VALUE:     9.99,
  ANNUAL_PER_MONTH: '$0.83/mes',
  ANNUAL_SAVINGS:   'Ahorras $7.90',
  MONTHLY_COP:      '≈ $5,990 COP',
  ANNUAL_COP:       '≈ $40,900 COP',
} as const;

// ─── Flag de modo desarrollo ─────────────────────────────────────────────────
const RC_API_KEY = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY ?? null;
const IS_MOCK    = !RC_API_KEY;

if (IS_MOCK && __DEV__) {
  console.warn(
    '[PaymentsService] ⚠️  Sin EXPO_PUBLIC_REVENUECAT_API_KEY — usando modo mock.\n' +
    'Para pagos reales, agrega tu API key de RevenueCat al archivo .env'
  );
}

// ─── Tipos ───────────────────────────────────────────────────────────────────
export interface SubscriptionPlan {
  productId:   string;
  name:        string;
  price:       string;
  priceValue:  number;
  description: string;
  duration:    'MONTHLY' | 'YEARLY';
  isMostPopular?: boolean;
  rcPackage?:  PurchasesPackage;       // referencia interna para la compra
}

export interface PurchaseResult {
  success:        boolean;
  transactionId?: string;
  message:        string;
  customerInfo?:  CustomerInfo;
}

// ─── Datos mock para desarrollo (deben reflejar los precios reales) ───────────
const MOCK_PLANS: SubscriptionPlan[] = [
  {
    productId:    PRODUCT_IDS.MONTHLY,
    name:         'Plan Mensual',
    price:        REAL_PRICES.MONTHLY_USD,
    priceValue:   REAL_PRICES.MONTHLY_VALUE,
    description:  'Protección IA y filtros avanzados.',
    duration:     'MONTHLY',
  },
  {
    productId:    PRODUCT_IDS.ANNUAL,
    name:         'Plan Anual',
    price:        REAL_PRICES.ANNUAL_USD,
    priceValue:   REAL_PRICES.ANNUAL_VALUE,
    description:  '¡Ahorra · Máxima protección!',
    duration:     'YEARLY',
    isMostPopular: true,
  },
];

// ─── Inicialización (llama esto en tu _layout.tsx una sola vez) ───────────────
export async function initPayments(userId?: string): Promise<void> {
  if (IS_MOCK) return;

  try {
    if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);

    const apiKey =
      Platform.OS === 'ios'
        ? RC_API_KEY!
        : RC_API_KEY!;

    await Purchases.configure({ apiKey });

    if (userId) {
      await Purchases.logIn(userId);
    }

    console.log('[PaymentsService] RevenueCat inicializado correctamente.');
  } catch (err) {
    console.error('[PaymentsService] Error iniciando RevenueCat:', err);
  }
}

// ─── Obtener planes disponibles ───────────────────────────────────────────────
export async function fetchPlans(): Promise<SubscriptionPlan[]> {
  if (IS_MOCK) {
    await new Promise(r => setTimeout(r, 400));
    return MOCK_PLANS;
  }

  try {
    const offerings = await Purchases.getOfferings();
    const current   = offerings.current;

    if (!current) {
      console.warn('[PaymentsService] No hay offerings activos en RevenueCat.');
      return MOCK_PLANS;
    }

    return current.availablePackages.map(pkg => ({
      productId:    pkg.product.identifier,
      name:         pkg.product.title,
      price:        pkg.product.priceString,
      priceValue:   pkg.product.price,
      description:  pkg.product.description,
      duration:     pkg.packageType.includes('ANNUAL') ? 'YEARLY' : 'MONTHLY',
      isMostPopular: pkg.packageType.includes('ANNUAL'),
      rcPackage:    pkg,
    }));
  } catch (err) {
    console.error('[PaymentsService] Error cargando planes:', err);
    return MOCK_PLANS;
  }
}

// ─── Comprar un plan ──────────────────────────────────────────────────────────
export async function purchasePlan(plan: SubscriptionPlan): Promise<PurchaseResult> {
  if (IS_MOCK) {
    await new Promise(r => setTimeout(r, 1500));
    if (Math.random() < 0.1) {
      return { success: false, message: 'Pago cancelado o rechazado (mock).' };
    }
    const transactionId = `MOCK-${Date.now()}`;
    return {
      success:       true,
      transactionId,
      message:       `${plan.name} activado (modo desarrollo).`,
    };
  }

  try {
    if (!plan.rcPackage) {
      return { success: false, message: 'Paquete no disponible. Recarga la pantalla.' };
    }

    const { customerInfo } = await Purchases.purchasePackage(plan.rcPackage);
    const isPremium = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;

    if (isPremium) {
      return {
        success:      true,
        message:      `${plan.name} activado correctamente.`,
        customerInfo,
      };
    }

    return {
      success:  false,
      message:  'Compra procesada pero el acceso no se activó. Contacta soporte.',
      customerInfo,
    };
  } catch (err: any) {
    if (err?.userCancelled) {
      return { success: false, message: 'Compra cancelada.' };
    }
    console.error('[PaymentsService] Error en purchasePlan:', err);
    return {
      success: false,
      message: err?.message ?? 'Error al procesar el pago. Intenta de nuevo.',
    };
  }
}

// ─── Restaurar compras ────────────────────────────────────────────────────────
export async function restorePurchases(): Promise<PurchaseResult> {
  if (IS_MOCK) {
    await new Promise(r => setTimeout(r, 1200));
    return { success: true, message: 'Compras restauradas (modo desarrollo).' };
  }

  try {
    const customerInfo = await Purchases.restorePurchases();
    const isPremium    = customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;

    if (isPremium) {
      return {
        success:      true,
        message:      'Suscripción restaurada correctamente.',
        customerInfo,
      };
    }

    return {
      success:  false,
      message:  'No se encontraron suscripciones activas para restaurar.',
      customerInfo,
    };
  } catch (err: any) {
    console.error('[PaymentsService] Error restaurando compras:', err);
    return {
      success: false,
      message: err?.message ?? 'Error al restaurar. Intenta de nuevo.',
    };
  }
}

// ─── Verificar si el usuario tiene premium activo ─────────────────────────────
export async function checkPremiumStatus(): Promise<boolean> {
  if (IS_MOCK) return false;

  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch (err) {
    console.error('[PaymentsService] Error verificando premium:', err);
    return false;
  }
}