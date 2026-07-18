import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, StatusBar, ScrollView, Dimensions, Platform, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { fetchPlans, purchasePlan, REAL_PRICES, type SubscriptionPlan } from '../../src/services/PaymentsService';
import { usePremiumStatus } from '../../src/hooks/usePremiumStatus';

const { height } = Dimensions.get('window');
const isS = height < 700;
type PlanType = 'monthly' | 'annual';

export default function ConfirmScreen() {
  const router = useRouter();
  const C = useColors();
  const { plan } = useLocalSearchParams<{ plan: PlanType }>();
  const { refresh } = usePremiumStatus();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  // ── Cargar el plan real desde RevenueCat al montar ────────────────────────
  React.useEffect(() => {
    fetchPlans().then(plans => {
      const match = plans.find(p =>
        plan === 'annual' ? p.duration === 'YEARLY' : p.duration === 'MONTHLY'
      ) ?? plans[0] ?? null;
      setSelectedPlan(match);
    }).catch(console.warn);
  }, [plan]);

  const sh = { shadowColor: C.TEXT1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 };

  // ── Datos de display: se usan los precios de RevenueCat cuando están listos,
  //    y los precios reales como fallback mientras carga. ─────────────────────
  // isAnnual: usa el plan real de RC cuando está disponible, fallback al param de ruta
  const isAnnual   = selectedPlan ? selectedPlan.duration === 'YEARLY' : (plan ?? 'annual') === 'annual';
  const planName   = selectedPlan?.name   ?? (isAnnual ? 'Plan Anual'   : 'Plan Mensual');
  const planPrice  = selectedPlan?.price  ?? (isAnnual ? REAL_PRICES.ANNUAL_USD : REAL_PRICES.MONTHLY_USD);
  const planPeriod = isAnnual ? 'año' : 'mes';
  const priceCOP   = isAnnual ? REAL_PRICES.ANNUAL_COP : REAL_PRICES.MONTHLY_COP;
  const billing    = isAnnual ? 'Facturación anual' : 'Facturación mensual';
  const perMonth   = isAnnual ? REAL_PRICES.ANNUAL_PER_MONTH : null;
  const savings    = isAnnual ? REAL_PRICES.ANNUAL_SAVINGS : null;

  const getTrialEndDate = () => {
    const d = new Date(); d.setDate(d.getDate() + 7);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const handleConfirm = async () => {
    if (!acceptedTerms) { Alert.alert('Términos requeridos', 'Debes aceptar los términos para continuar'); return; }
    if (loading || !selectedPlan) return;
    setLoading(true);
    try {
      const result = await purchasePlan(selectedPlan);
      if (result.success) {
        await refresh();
        if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        router.replace('/(tabs)/home' as any);
      } else {
        if (result.message !== 'Compra cancelada.') {
          Alert.alert('Error', result.message);
        }
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo procesar. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          <View style={s.hdr}>
            <View style={[s.iconWrap, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '30' }]}>
              <Ionicons name="shield-checkmark" size={isS ? 30 : 36} color={C.GREEN} />
            </View>
            <Text style={[s.badge, { color: C.PREMIUM }]}>PREMIUM</Text>
            <Text style={[s.title, { color: C.TEXT1 }]}>Confirmar suscripción</Text>
            <Text style={[s.subtitle, { color: C.TEXT3 }]}>7 días gratis · Cancela cuando quieras</Text>
          </View>

          <View style={[s.planCard, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, ...[sh]]}>
            <View style={s.planHdr}>
              <View style={[s.planBadge, { backgroundColor: C.PREMIUM_LT, borderColor: C.PREMIUM + '30' }]}>
                <Ionicons name="diamond" size={13} color={C.PREMIUM} />
                <Text style={[s.planBadgeTxt, { color: C.PREMIUM }]}>PREMIUM</Text>
              </View>
              {isAnnual && (
                <View style={[s.popularBadge, { backgroundColor: C.GREEN }]}>
                  <Text style={s.popularTxt}>MÁS POPULAR</Text>
                </View>
              )}
            </View>
            <Text style={[s.planName, { color: C.TEXT1 }]}>{planName}</Text>
            <View style={s.priceRow}>
              {/* ✅ FIX: planPrice viene de RevenueCat (selectedPlan.price), no hardcodeado */}
              <Text style={[s.planPrice, { color: C.TEXT1 }]}>{planPrice}</Text>
              <Text style={[s.planPeriod, { color: C.TEXT3 }]}>/{planPeriod}</Text>
            </View>
            <Text style={[s.priceCOP, { color: C.TEXT3 }]}>{priceCOP}</Text>
            {perMonth && (
              <>
                <Text style={[s.perMonth, { color: C.GREEN }]}>{perMonth}</Text>
                <View style={[s.savingsPill, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '30' }]}>
                  <Ionicons name="trending-down" size={12} color={C.GREEN} />
                  <Text style={[s.savingsTxt, { color: C.GREEN }]}>{savings}</Text>
                </View>
              </>
            )}
            <View style={s.billingRow}>
              <Ionicons name="calendar-outline" size={13} color={C.TEXT3} />
              <Text style={[s.billingTxt, { color: C.TEXT3 }]}>{billing}</Text>
            </View>
          </View>

          <View style={[s.timeline, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, ...[sh]]}>
            <Text style={[s.timelineTitle, { color: C.TEXT1 }]}>¿Cómo funciona?</Text>
            {[
              { date: 'Hoy',             sub: 'Inmediato',     amount: '$0.00',    desc: 'Sin cargo inicial', active: true,  amountColor: C.GREEN, icon: 'calendar' as const },
              { date: 'Días 1-7',        sub: 'Periodo prueba',amount: 'Gratis',   desc: 'Acceso completo',   active: false, amountColor: C.GREEN, icon: 'time' as const    },
              { date: getTrialEndDate(), sub: 'Primer cobro',  amount: planPrice,  desc: 'Si no cancelas',    active: false, amountColor: C.TEXT1, icon: 'card' as const    },
            ].map((step, i) => (
              <View key={i}>
                <View style={s.step}>
                  <View style={[s.stepDot, { backgroundColor: C.INFO_LT, borderColor: C.INFO + '30' }, step.active && { backgroundColor: C.INFO, borderColor: C.INFO }]}>
                    <Ionicons name={step.icon} size={13} color={step.active ? '#FFFFFF' : C.INFO} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.stepDate, { color: C.TEXT1 }]}>{step.date}</Text>
                    <Text style={[s.stepSub, { color: C.TEXT3 }]}>{step.sub}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[s.stepAmount, { color: step.amountColor }]}>{step.amount}</Text>
                    <Text style={[s.stepDesc, { color: C.TEXT3 }]}>{step.desc}</Text>
                  </View>
                </View>
                {i < 2 && <View style={[s.stepLine, { backgroundColor: C.BORDER }]} />}
              </View>
            ))}
          </View>

          <View style={[s.featuresCard, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, ...[sh]]}>
            <Text style={[s.featuresTitle, { color: C.TEXT1 }]}>Incluido en Premium</Text>
            {[
              { icon: 'infinite',         color: C.INFO,    bg: C.INFO_LT,    text: 'Análisis ilimitado'    },
              { icon: 'shield-checkmark', color: C.GREEN,   bg: C.GREEN_LT,   text: 'Detección deepfake IA' },
              { icon: 'flash',            color: C.PREMIUM, bg: C.PREMIUM_LT, text: 'Predicción instantánea' },
              { icon: 'headset',          color: C.RED,     bg: C.RED_LT,     text: 'Soporte 24/7'          },
              { icon: 'bar-chart',        color: C.INFO,    bg: C.INFO_LT,    text: 'Reportes avanzados'    },
              { icon: 'sync',             color: C.GREEN,   bg: C.GREEN_LT,   text: 'Actualizaciones gratis' },
            ].map((f, i) => (
              <View key={i} style={s.featureItem}>
                <View style={[s.featureIco, { backgroundColor: f.bg }]}>
                  <Ionicons name={f.icon as any} size={15} color={f.color} />
                </View>
                <Text style={[s.featureTxt, { color: C.TEXT1 }]}>{f.text}</Text>
              </View>
            ))}
          </View>

          <Pressable style={s.termsRow} onPress={() => { if (Platform.OS === 'ios') Haptics.selectionAsync(); setAcceptedTerms(v => !v); }}>
            <View style={[s.chk, { backgroundColor: acceptedTerms ? C.GREEN : C.SURFACE2, borderColor: acceptedTerms ? C.GREEN : C.BORDER_MED }]}>
              {acceptedTerms && <Ionicons name="checkmark" size={13} color="#FFFFFF" />}
            </View>
            <Text style={[s.termsTxt, { color: C.TEXT2 }]}>
              Acepto los <Text style={{ color: C.GREEN }}>términos de servicio</Text> y la <Text style={{ color: C.GREEN }}>política de privacidad</Text>
            </Text>
          </Pressable>

          <Pressable disabled={!acceptedTerms || loading} onPress={handleConfirm}
            style={({ pressed }) => [s.cta, { backgroundColor: (!acceptedTerms || loading) ? C.TEXT3 : C.GREEN }, (!acceptedTerms || loading) && { shadowOpacity: 0 }, pressed && acceptedTerms && !loading && { opacity: .87 }]}>
            <Ionicons name={loading ? 'hourglass' : 'rocket'} size={18} color="#FFFFFF" />
            <Text style={s.ctaTxt}>{loading ? 'Procesando...' : 'Comenzar 7 días gratis'}</Text>
          </Pressable>

          <View style={[s.infoBox, { backgroundColor: C.INFO_LT, borderColor: C.INFO + '30' }]}>
            <Ionicons name="information-circle" size={17} color={C.INFO} />
            <Text style={[s.infoTxt, { color: C.TEXT2 }]}>Cancela en cualquier momento antes de 7 días sin cargo. Seguirás con plan gratis (20 análisis/día).</Text>
          </View>

          <View style={s.trustRow}>
            {[
              { icon: 'shield-checkmark', color: C.GREEN,   txt: 'Pago seguro' },
              { icon: 'lock-closed',      color: C.INFO,    txt: 'Encriptado'  },
              { icon: 'refresh',          color: C.PREMIUM, txt: 'Cancela fácil' },
            ].map((t, i) => (
              <View key={i} style={s.trustItem}>
                <Ionicons name={t.icon as any} size={14} color={t.color} />
                <Text style={[s.trustTxt, { color: C.TEXT3 }]}>{t.txt}</Text>
              </View>
            ))}
          </View>
          <Text style={[s.provider, { color: C.TEXT3 }]}>Procesado por {Platform.OS === 'ios' ? 'Apple Pay' : 'Google Pay'}</Text>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1 },
  scroll:       { paddingTop: Platform.OS === 'ios' ? (isS ? 60 : 72) : 60, paddingHorizontal: 20, paddingBottom: 40 },
  hdr:          { alignItems: 'center', marginBottom: isS ? 20 : 28 },
  iconWrap:     { width: 72, height: 72, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 1 },
  badge:        { fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 8 },
  title:        { fontSize: isS ? 22 : 24, fontWeight: '500', marginBottom: 6, textAlign: 'center', letterSpacing: -0.3 },
  subtitle:     { fontSize: 13, textAlign: 'center' },
  planCard:     { borderRadius: 18, padding: isS ? 18 : 22, marginBottom: isS ? 18 : 24, borderWidth: 1, alignItems: 'center' },
  planHdr:      { flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: isS ? 12 : 16 },
  planBadge:    { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1 },
  planBadgeTxt: { fontSize: 10, fontWeight: '700' },
  popularBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  popularTxt:   { fontSize: 9, fontWeight: '800', color: '#FFFFFF' },
  planName:     { fontSize: isS ? 16 : 18, fontWeight: '500', marginBottom: isS ? 6 : 8 },
  priceRow:     { flexDirection: 'row', alignItems: 'baseline', marginBottom: 4 },
  planPrice:    { fontSize: isS ? 32 : 38, fontWeight: '500', letterSpacing: -1 },
  planPeriod:   { fontSize: 16, marginLeft: 4 },
  priceCOP:     { fontSize: 11, fontStyle: 'italic', marginBottom: 8 },
  perMonth:     { fontSize: 13, fontWeight: '500', marginBottom: 6 },
  savingsPill:  { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 8, borderWidth: 1 },
  savingsTxt:   { fontSize: 11, fontWeight: '600' },
  billingRow:   { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  billingTxt:   { fontSize: 11 },
  timeline:     { borderRadius: 16, padding: isS ? 16 : 20, marginBottom: isS ? 18 : 24, borderWidth: 1 },
  timelineTitle:{ fontSize: isS ? 13 : 14, fontWeight: '500', marginBottom: isS ? 14 : 18 },
  step:         { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepDot:      { width: isS ? 28 : 32, height: isS ? 28 : 32, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  stepDate:     { fontSize: 12, fontWeight: '600', marginBottom: 2 },
  stepSub:      { fontSize: 10 },
  stepAmount:   { fontSize: isS ? 14 : 16, fontWeight: '500', marginBottom: 2 },
  stepDesc:     { fontSize: 10 },
  stepLine:     { width: 2, height: isS ? 12 : 14, marginLeft: isS ? 13 : 15, marginVertical: isS ? 4 : 6 },
  featuresCard: { borderRadius: 16, padding: isS ? 16 : 20, marginBottom: isS ? 18 : 24, borderWidth: 1 },
  featuresTitle:{ fontSize: isS ? 13 : 14, fontWeight: '500', marginBottom: isS ? 12 : 16 },
  featureItem:  { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: isS ? 10 : 12 },
  featureIco:   { width: isS ? 32 : 36, height: isS ? 32 : 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  featureTxt:   { flex: 1, fontSize: isS ? 13 : 14, fontWeight: '500' },
  termsRow:     { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: isS ? 16 : 20 },
  chk:          { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  termsTxt:     { flex: 1, fontSize: 11, lineHeight: 17 },
  cta:          { borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9, padding: isS ? 15 : 17, marginBottom: isS ? 16 : 20, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.28, shadowRadius: 12, elevation: 5 },
  ctaTxt:       { color: '#FFFFFF', fontWeight: '600', fontSize: isS ? 15 : 16 },
  infoBox:      { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 12, padding: isS ? 12 : 14, marginBottom: isS ? 16 : 20, borderWidth: 1 },
  infoTxt:      { flex: 1, fontSize: 11, lineHeight: 16 },
  trustRow:     { flexDirection: 'row', justifyContent: 'space-around', marginBottom: isS ? 12 : 16 },
  trustItem:    { alignItems: 'center', gap: 5 },
  trustTxt:     { fontSize: 9, textAlign: 'center' },
  provider:     { fontSize: 10, textAlign: 'center' },
});