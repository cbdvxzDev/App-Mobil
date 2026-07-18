import { Stack } from 'expo-router';
import { useEffect, useRef } from 'react';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { FilterProvider } from '../src/contexts/FilterContext';
import { UserProvider } from '../src/contexts/UserContext';
import { StatsProvider } from '../src/contexts/StatsContext';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { View, ActivityIndicator, StatusBar } from 'react-native';
import { useColors } from '../src/hooks/useColors';
import { useTheme } from '../src/contexts/ThemeContext';
import { initPayments } from '../src/services/PaymentsService';
import { initPushNotifications, addNotificationResponseListener } from '../src/services/pushNotifications';
import { useRouter } from 'expo-router';
import type { Subscription } from 'expo-notifications';

// Inicializa RevenueCat + Push cuando el usuario está autenticado
function AppInitializer() {
  const { user } = useAuth();
  const router = useRouter();
  const listenerRef = useRef<Subscription | null>(null);

  useEffect(() => {
    initPayments(user?.uid);
  }, [user?.uid]);

  useEffect(() => {
    if (!user) return;
    initPushNotifications(user.uid);
    listenerRef.current = addNotificationResponseListener((response) => {
      const data = response.notification.request.content.data as any;
      if (data?.type === 'threat' || data?.type === 'deepfake') {
        router.push('/notifications');
      }
    });
    return () => { listenerRef.current?.remove(); };
  }, [user?.uid]);

  return null;
}

function RootNavigator() {
  const { loading } = useAuth();
  const { themeLoaded } = useTheme();
  const C = useColors();

  // ── Esperar a que cargue el tema guardado antes de renderizar.
  //    Evita el flash blanco (light) al arrancar con dark mode. ──────────────
  if (!themeLoaded || loading) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: C.BG }}>
      <ActivityIndicator size="large" color={C.GREEN} />
    </View>
  );

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.BG } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FilterProvider>
          <UserProvider>
            <StatsProvider>
              <AppInitializer />
              <RootNavigator />
            </StatsProvider>
          </UserProvider>
        </FilterProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}