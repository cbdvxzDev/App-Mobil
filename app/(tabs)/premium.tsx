// app/premium/index.tsx
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import {
  ActivityIndicator, Alert, Dimensions, Platform,
  Pressable, ScrollView, StatusBar, StyleSheet, Text, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '../../src/hooks/useColors';
import { fetchPlans, restorePurchases, type SubscriptionPlan } from '../../src/services/PaymentsService';
import { usePremiumStatus } from '../../src/hooks/usePremiumStatus';

const { height, width } = Dimensions.get('window');
const isS = height < 700;
const sc  = (n: number) => isS ? Math.round(n * 0.9) : n;

export default function PremiumScreen() {
  const router  = useRouter();
  const insets  = useSafeAreaInsets();
  const C       = useColors();
  const { isPremium, isTrialActive, trialDaysLeft, refresh } = usePremiumStatus();

  const [plans,        setPlans]        = useState<SubscriptionPlan[]>([]);
  const [selected,     setSelected]     = useState<SubscriptionPlan | null>(null);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [restoring,    setRestoring]    = useState(false);

  const tap  = () => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };
  const tapM = () => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); };

  useEffect(() => {
    (async () => {
      try {
        const loaded = await fetchPlans();
        setPlans(loaded);
        setSelected(loaded.find(p => p.duration === 'YEARLY') ?? loaded[0] ?? null);
      } catch (err) {
        console.error('[PremiumScreen]', err);
      } finally {
        setLoadingPlans(false);
      }
    })();
  }, []);

  if (isPremium) {
    return (
      <View style={[s.root, { backgroundColor: C.BG, alignItems: 'center', justifyContent: 'center' }]}>
        <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
        <View style={[s.diamondWrap, { backgroundColor: C.GREEN_LT }]}>
          <Ionicons name="diamond" size={sc(38)} color={C.GREEN} />
        </View>
        <Text style={[s.title, { color: C.TEXT1, marginTop: 16, textAlign: 'center' }]}>¡Ya eres Premium!</Text>
        <Text style={[s.sub, { color: C.TEXT2, textAlign: 'center', marginTop: 6 }]}>
          Tienes acceso total a la IA de GiborSec.
        </Text>
        {isTrialActive && (
          <Text style={{ fontSize: 13, fontWeight: '500', color: C.GREEN, marginTop: 10 }}>
            Prueba activa · {trialDaysLeft} días restantes
          </Text>
        )}
      </View>
    );
  }

  const handlePurchase = () => {
    if (!selected) return;
    tapM();
    const planType = selected.duration === 'YEARLY' ? 'annual' : 'monthly';
    router.push({ pathname: '/premium/confirm', params: { plan: planType } } as any);
  };

  const handleRestore = async () => {
    tap();
    setRestoring(true);
    try {
      const result = await restorePurchases();
      if (result.success) {
        await refresh();
        Alert.alert('✓ Compras restauradas', 'Tu suscripción Premium está activa.');
      } else {
        Alert.alert('Sin suscripción', result.message);
      }
    } catch {
      Alert.alert('Error', 'No se pudieron restaurar las compras.');
    } finally {
      setRestoring(false);
    }
  };

  const features = [
    { icon: 'analytics-outline',        bg: C.GREEN_LT, color: C.GREEN,  title: 'Análisis ilimitado',       desc: 'Sin límite de llamadas'     },
    { icon: 'shield-checkmark-outline', bg: C.GREEN_LT, color: C.GREEN,  title: 'Detección deepfake',       desc: 'IA avanzada en tiempo real' },
    { icon: 'flash-outline',            bg: C.SURFACE2, color: C.TEXT2,  title: 'Predicción instantánea',   desc: 'Análisis en milisegundos'   },
    { icon: 'headset-outline',          bg: C.SURFACE2, color: C.TEXT2,  title: 'Soporte prioritario 24/7', desc: 'Respuesta inmediata'        },
    { icon: 'bar-chart-outline',        bg: C.GREEN_LT, color: C.GREEN,  title: 'Reportes avanzados',       desc: 'Estadísticas detalladas'    },
    { icon: 'sync-outline',             bg: C.SURFACE2, color: C.TEXT2,  title: 'Actualizaciones gratis',   desc: 'Nuevas funciones incluidas' },
  ] as const;

  // ── Color del CTA: siempre contraste alto independiente del tema ──
  // En light: fondo oscuro (#1C1C1A), texto claro.
  // En dark:  fondo verde C.GREEN, texto siempre blanco.
  const ctaBg   = C.GREEN;
  const ctaTxt  = '#FFFFFF';

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[s.scroll, {
          paddingTop:    insets.top + (isS ? 20 : 30),
          paddingBottom: insets.bottom + (isS ? 32 : 44),
        }]}
      >
        {/* ── Header ── */}
        <View style={s.hdr}>
          <View style={[s.diamondWrap, { backgroundColor: C.GREEN_LT }]}>
            <Ionicons name="diamond" size={sc(34)} color={C.GREEN} />
          </View>
          <Text style={[s.badge, { color: C.GREEN }]}>Premium</Text>
          <Text style={[s.title, { color: C.TEXT1 }]}>Protección sin límites</Text>
          <Text style={[s.sub,   { color: C.TEXT2 }]}>IA predictiva 24 / 7</Text>
        </View>

        {/* ── Banner ── */}
        <View style={[s.banner, { backgroundColor: C.GREEN_LT }]}>
          <Ionicons name="heart" size={sc(13)} color={C.GREEN} />
          <Text style={[s.bannerTxt, { color: C.GREEN }]}>Precio accesible para todos</Text>
        </View>

        {/* ── Planes ── */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Elige tu plan</Text>

        {loadingPlans ? (
          <View style={s.loadingWrap}>
            <ActivityIndicator color={C.GREEN} />
          </View>
        ) : (
          <View style={s.plansRow}>
            {plans.map(plan => {
              const sel = selected?.productId === plan.productId;
              return (
                <Pressable
                  key={plan.productId}
                  style={[
                    s.planCard,
                    {
                      // ── FIX DARK MODE ──
                      // No usar C.SURFACE2 ni C.BG directo.
                      // Siempre SURFACE para el no-seleccionado, GREEN_LT para seleccionado.
                      backgroundColor: sel ? C.GREEN_LT : C.SURFACE,
                      // Borde sutil solo en el seleccionado
                      borderWidth:     sel ? 1.5 : 1,
                      borderColor:     sel ? C.GREEN : C.BORDER,
                    },
                  ]}
                  onPress={() => { tap(); setSelected(plan); }}
                >
                  {plan.isMostPopular && (
                    <View style={[s.popTag, { backgroundColor: C.GREEN }]}>
                      <Text style={s.popTxt}>Más popular</Text>
                    </View>
                  )}
                  {sel && (
                    <View style={[s.planCheck, { backgroundColor: C.GREEN }]}>
                      <Ionicons name="checkmark" size={10} color="#fff" />
                    </View>
                  )}
                  <Text style={[
                    s.planName,
                    {
                      // ── FIX: usar TEXT2 para legibilidad en ambos temas ──
                      color:     sel ? C.GREEN  : C.TEXT2,
                      marginTop: plan.isMostPopular ? 14 : 0,
                    },
                  ]}>
                    {plan.name}
                  </Text>
                  <Text style={[s.planPrice, { color: sel ? C.TEXT1 : C.TEXT1 }]}>
                    {plan.price}
                  </Text>
                  <Text style={[s.planPer, { color: sel ? C.GREEN : C.TEXT3 }]}>
                    {plan.duration === 'MONTHLY' ? 'por mes' : 'por año'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* ── Características ── */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Incluye</Text>
        <View style={[s.featsList, { backgroundColor: C.SURFACE }]}>
          {features.map((f, i) => (
            <View
              key={f.title}
              style={[
                s.featItem,
                { borderBottomColor: C.BORDER },
                i === features.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={[s.featIco, { backgroundColor: f.bg }]}>
                <Ionicons name={f.icon as any} size={sc(16)} color={f.color} />
              </View>
              <View style={{ flex: 1 }}>
                {/* ── FIX: TEXT1 para título, TEXT2 para descripción ── */}
                <Text style={[s.featTitle, { color: C.TEXT1 }]}>{f.title}</Text>
                <Text style={[s.featDesc,  { color: C.TEXT2 }]}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── CTA ── */}
        {/* ── FIX DARK MODE: nunca usar C.TEXT1 como fondo del CTA.     ── */}
        {/* En dark mode C.TEXT1 es blanco → texto blanco sobre fondo blanco. ── */}
        {/* Solución: siempre C.GREEN como fondo, texto siempre '#FFFFFF'.  ── */}
        <Pressable
          onPress={handlePurchase}
          disabled={loadingPlans || !selected}
          style={({ pressed }) => [
            s.cta,
            { backgroundColor: ctaBg },
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            loadingPlans && { opacity: 0.5 },
          ]}
        >
          <Text style={[s.ctaTxt, { color: ctaTxt }]}>
            {selected ? `Comenzar con ${selected.name}` : 'Comenzar ahora'}
          </Text>
          <Ionicons name="arrow-forward" size={sc(15)} color={ctaTxt} />
        </Pressable>

        {/* ── Trust ── */}
        <View style={s.trustRow}>
          <View style={s.trustItem}>
            <Ionicons name="checkmark-circle-outline" size={sc(13)} color={C.GREEN} />
            <Text style={[s.trustTxt, { color: C.TEXT2 }]}>7 días gratis</Text>
          </View>
          <View style={s.trustItem}>
            <Ionicons name="sync-outline" size={sc(13)} color={C.TEXT3} />
            <Text style={[s.trustTxt, { color: C.TEXT2 }]}>Cancela cuando quieras</Text>
          </View>
        </View>

        {/* ── Comparación ── */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Gratis vs Premium</Text>
        <View style={s.compareRow}>
          {/* Gratis */}
          <View style={[s.compareCol, { backgroundColor: C.SURFACE, borderColor: C.BORDER, borderWidth: 1 }]}>
            <Ionicons name="cube-outline" size={sc(15)} color={C.TEXT3} />
            <Text style={[s.compareTitle, { color: C.TEXT1 }]}>Gratis</Text>
            {['10 análisis/día', 'Detección básica', 'Reportes simples'].map(it => (
              <Text key={it} style={[s.compareItem, { color: C.TEXT3 }]}>{it}</Text>
            ))}
          </View>
          {/* Premium */}
          {/* ── FIX: usar GREEN_LT + borde GREEN en lugar de solo GREEN_LT sin borde ── */}
          <View style={[s.compareCol, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN, borderWidth: 1 }]}>
            <Ionicons name="diamond" size={sc(15)} color={C.GREEN} />
            <Text style={[s.compareTitle, { color: C.GREEN }]}>Premium</Text>
            {['∞ Ilimitado', 'IA avanzada', 'Detallados'].map(it => (
              <Text key={it} style={[s.compareItem, { color: C.TEXT1, fontWeight: '500' }]}>{it}</Text>
            ))}
          </View>
        </View>

        {/* ── Value prop ── */}
        <View style={[s.valueCard, { backgroundColor: C.SURFACE, borderColor: C.BORDER, borderWidth: 1 }]}>
          <Ionicons name="cafe-outline" size={sc(18)} color={C.TEXT2} />
          <Text style={[s.valueTxt, { color: C.TEXT1 }]}>
            Menos de lo que cuesta un café al mes
          </Text>
        </View>

        {/* ── Restaurar ── */}
        <Pressable
          onPress={handleRestore}
          disabled={restoring}
          style={({ pressed }) => [s.restoreBtn, pressed && { opacity: 0.6 }]}
        >
          {restoring
            ? <ActivityIndicator color={C.TEXT3} size="small" />
            : <Text style={[s.restoreTxt, { color: C.TEXT3 }]}>Restaurar compras anteriores</Text>
          }
        </Pressable>

        <Text style={[s.note, { color: C.TEXT3 }]}>
          Cancela cuando quieras, sin compromisos. Protección garantizada.
        </Text>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:          { flex: 1 },
  scroll:        { paddingHorizontal: width < 375 ? 16 : 20, gap: 20 },
  hdr:           { alignItems: 'center', paddingVertical: 8 },
  diamondWrap:   { width: 68, height: 68, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  badge:         { fontSize: sc(9), fontWeight: '500', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 8 },
  title:         { fontSize: sc(24), fontWeight: '500', letterSpacing: -0.6, marginBottom: 5, textAlign: 'center', lineHeight: sc(28) },
  sub:           { fontSize: sc(12), textAlign: 'center', letterSpacing: 0.1 },
  banner:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 16 },
  bannerTxt:     { fontSize: sc(11), fontWeight: '500' },
  secLbl:        { fontSize: 9, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: -8 },
  loadingWrap:   { alignItems: 'center', paddingVertical: 24 },
  plansRow:      { flexDirection: 'row', gap: 8 },
  planCard:      { flex: 1, borderRadius: 18, padding: isS ? 14 : 16, alignItems: 'center', position: 'relative', minHeight: isS ? 118 : 130, justifyContent: 'center' },
  popTag:        { position: 'absolute', top: 0, alignSelf: 'center', paddingHorizontal: 9, paddingVertical: 3, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
  popTxt:        { fontSize: sc(8), fontWeight: '500', color: '#FFFFFF', letterSpacing: 0.4 },
  planCheck:     { position: 'absolute', top: 10, right: 10, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  planName:      { fontSize: sc(10), marginBottom: 3, letterSpacing: 0.2 },
  planPrice:     { fontSize: sc(26), fontWeight: '500', letterSpacing: -0.7, lineHeight: sc(30) },
  planPer:       { fontSize: sc(10), marginTop: 2 },
  featsList:     { borderRadius: 18, overflow: 'hidden' },
  featItem:      { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: isS ? 11 : 13, paddingHorizontal: 14, borderBottomWidth: 1 },
  featIco:       { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  featTitle:     { fontSize: sc(12), fontWeight: '500', marginBottom: 1, letterSpacing: -0.1 },
  featDesc:      { fontSize: sc(10) },
  // ── CTA: sin color fijo aquí, se pasa dinámico desde el componente ──
  cta:           { borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingVertical: isS ? 14 : 16 },
  ctaTxt:        { fontWeight: '500', fontSize: sc(14), letterSpacing: -0.1 },
  trustRow:      { flexDirection: 'row', justifyContent: 'center', gap: isS ? 16 : 22, flexWrap: 'wrap' },
  trustItem:     { flexDirection: 'row', gap: 6, alignItems: 'center' },
  trustTxt:      { fontSize: sc(10) },
  compareRow:    { flexDirection: 'row', gap: 8 },
  compareCol:    { flex: 1, borderRadius: 16, padding: isS ? 14 : 16, alignItems: 'center', gap: 4 },
  compareTitle:  { fontSize: sc(12), fontWeight: '500', marginTop: 4, marginBottom: 4 },
  compareItem:   { fontSize: sc(10), textAlign: 'center', lineHeight: 18 },
  valueCard:     { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, padding: 13 },
  valueTxt:      { fontSize: sc(11), fontWeight: '500', flex: 1, letterSpacing: -0.1, lineHeight: 17 },
  restoreBtn:    { alignItems: 'center', paddingVertical: 10 },
  restoreTxt:    { fontSize: sc(11), textDecorationLine: 'underline' },
  note:          { fontSize: sc(10), textAlign: 'center', lineHeight: 16, paddingHorizontal: 16 },
});