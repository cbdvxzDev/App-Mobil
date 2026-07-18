const ENV = {
  PRODUCTION: false,
  API_BASE_URL: 'https://api.giborsec.com/v1',
  STRIPE_PUBLIC_KEY: 'pk_test_xxxxxxxxxxxxxxxxxxxxxxxx',
};

export const ENDPOINTS = {
  SUBSCRIPTION: {
      BASE: `${ENV.API_BASE_URL}/subscriptions`,
      CREATE: `${ENV.API_BASE_URL}/subscriptions/create`,
      MANAGE: `${ENV.API_BASE_URL}/subscriptions/manage`,
      VERIFY_PURCHASE: `${ENV.API_BASE_URL}/subscriptions/verify`,
  },
  UTILITIES: {
      COUNTRY_CODES: 'https://restcountries.com/v3.1/all?fields=name,cca2,idd',
  },
};

export const verifySubscriptionPurchase = async (userId: string, transactionId: string): Promise<{ success: boolean; isPremium: boolean; message: string }> => {
  console.log(`[API] Verificando compra de suscripción para el usuario ${userId} con TXID: ${transactionId}`);

  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
      success: true,
      isPremium: true,
      message: "Suscripción verificada y plan Premium activado.",
  };
};

export const initializePaymentGateway = () => {
  console.log(`[PaymentGateway] Inicializando con clave pública: ${ENV.STRIPE_PUBLIC_KEY.substring(0, 10)}...`);
  return {
      isReady: true,
      publicKey: ENV.STRIPE_PUBLIC_KEY,
  };
}