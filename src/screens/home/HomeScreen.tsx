// src/screens/home/HomeScreen.tsx
import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Animated,
  StatusBar, Pressable, Dimensions, Platform
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { useFilterStatus } from '../../hooks/useFilterStatus';
import { useColors } from '../../hooks/useColors';
import { useStats } from '../../contexts/StatsContext';
import { useUserData } from '../../contexts/UserContext';
import * as Haptics from 'expo-haptics';

const { width, height } = Dimensions.get('window');
const cardW = (width - 52) / 2;
const isS   = height < 700;

const tap = () => {
  if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Buenos días';
  if (h < 18) return 'Buenas tardes';
  return 'Buenas noches';
};

export const HomeScreen = () => {
  const router = useRouter();
  const C = useColors();
  const { isFilterActive, toggleFilter } = useFilterStatus();
  const { analyzed, blocked, deepfakes, safe, isLoading } = useStats();
  const { userData } = useUserData();

  const floatAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotAnim   = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -7, duration: 2000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0,  duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (!isFilterActive) { pulseAnim.setValue(1); return; }
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 3200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,    duration: 3200, useNativeDriver: true }),
      ])
    ).start();
  }, [isFilterActive]);

  useEffect(() => {
    if (!isFilterActive) return;
    Animated.loop(
      Animated.sequence([
        Animated.timing(dotAnim, { toValue: 0.3, duration: 1200, useNativeDriver: true }),
        Animated.timing(dotAnim, { toValue: 1,   duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, [isFilterActive]);

  const handleToggle = () => {
    if (Platform.OS === 'ios')
      Haptics.notificationAsync(
        isFilterActive
          ? Haptics.NotificationFeedbackType.Warning
          : Haptics.NotificationFeedbackType.Success
      );
    toggleFilter();
  };

  const firstName = userData.firstName || 'Usuario';

  const stats = [
    { label: 'Analizadas', value: isLoading ? '—' : String(analyzed), color: C.TEXT1,  icon: 'analytics-outline'       as const, route: '/stats/analyzed'  },
    { label: 'Bloqueadas', value: isLoading ? '—' : String(blocked),  color: C.RED,    icon: 'close-circle-outline'    as const, route: '/stats/blocked'   },
    { label: 'Deepfakes',  value: isLoading ? '—' : String(deepfakes),color: C.AMBER,  icon: 'warning-outline'         as const, route: '/stats/deepfakes' },
    { label: 'Seguras',    value: isLoading ? '—' : String(safe),     color: C.GREEN,  icon: 'shield-checkmark-outline'as const, route: '/stats/safe'      },
  ];

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

          {/* ── Header ── */}
          <View style={s.header}>
            <View>
              <Text style={[s.greetSm, { color: C.TEXT3 }]}>
                {greeting()}, {firstName}
              </Text>
              <Text style={[s.greetLg, { color: C.TEXT1 }]}>Protección IA</Text>
            </View>
            <View style={s.hBtns}>
              <Pressable
                style={[s.iBtn, { backgroundColor: C.SURFACE2 }]}
                onPress={() => { tap(); router.push('/security/notifications'); }}
              >
                <View style={[s.nDot, { borderColor: C.BG }]} />
                <Ionicons name="notifications-outline" size={17} color={C.TEXT1} />
              </Pressable>
              <Pressable
                style={[s.iBtn, { backgroundColor: C.SURFACE2 }]}
                onPress={() => { tap(); router.push('/settings'); }}
              >
                <Ionicons name="settings-outline" size={17} color={C.TEXT1} />
              </Pressable>
            </View>
          </View>

          {/* ── Shield hero ── */}
          <Pressable onPress={handleToggle} style={s.shieldZone}>
            <View style={[s.pill, { backgroundColor: isFilterActive ? C.GREEN_LT : C.SURFACE2 }]}>
              <Animated.View style={[s.pillDot, { backgroundColor: isFilterActive ? C.GREEN : C.TEXT3, opacity: dotAnim }]} />
              <Text style={[s.pillTxt, { color: isFilterActive ? C.GREEN : C.TEXT3 }]}>
                {isFilterActive ? 'Activo' : 'Pausado'}
              </Text>
            </View>

            <Animated.View style={[
              s.shieldCircle,
              { backgroundColor: isFilterActive ? C.GREEN_LT : C.SURFACE2 },
              { transform: [{ translateY: floatAnim }, { scale: pulseAnim }] },
            ]}>
              <Ionicons
                name={isFilterActive ? 'shield-checkmark' : 'shield-outline'}
                size={isS ? 46 : 52}
                color={isFilterActive ? C.GREEN : C.TEXT3}
              />
            </Animated.View>

            <Text style={[s.shieldTitle, { color: C.TEXT1 }]}>
              {isFilterActive ? 'Protección activa' : 'Protección pausada'}
            </Text>
            <Text style={[s.shieldSub, { color: C.TEXT3 }]}>
              {isFilterActive ? 'IA analizando en tiempo real' : 'Toca para activar la protección'}
            </Text>

            {isFilterActive && (
              <View style={s.featRow}>
                {['Análisis predictivo', 'Detección deepfake', 'Bloqueo automático'].map(f => (
                  <View key={f} style={[s.feat, { backgroundColor: C.SURFACE2 }]}>
                    <View style={[s.featDot, { backgroundColor: C.GREEN }]} />
                    <Text style={[s.featTxt, { color: C.TEXT2 }]}>{f}</Text>
                  </View>
                ))}
              </View>
            )}
          </Pressable>

          <View style={[s.divider, { backgroundColor: C.BORDER }]} />

          {/* ── Stats ── */}
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Esta semana</Text>
          <View style={s.grid}>
            {stats.map(st => (
              <Pressable
                key={st.label}
                style={({ pressed }) => [
                  s.statCard,
                  { backgroundColor: C.SURFACE },
                  pressed && { opacity: 0.8 },
                ]}
                onPress={() => { tap(); router.push(st.route as any); }}
              >
                <View style={s.statTop}>
                  <Ionicons name={st.icon} size={13} color={C.TEXT3} />
                  <Ionicons name="chevron-forward" size={10} color={C.BORDER} />
                </View>
                <Text style={[s.statVal, { color: st.color }]}>{st.value}</Text>
                <Text style={[s.statLbl, { color: C.TEXT3 }]}>{st.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* ── Última detección ── */}
          {isFilterActive && (
            <>
              <View style={s.secHdr}>
                <Text style={[s.secLbl, { color: C.TEXT3 }]}>Última detección</Text>
                <Pressable onPress={() => { tap(); router.push('/detection'); }}>
                  <Text style={[s.link, { color: C.GREEN }]}>Ver todo</Text>
                </Pressable>
              </View>
              <Pressable
                style={({ pressed }) => [
                  s.actCard,
                  { backgroundColor: C.SURFACE },
                  pressed && { opacity: 0.75 },
                ]}
                onPress={() => { tap(); router.push('/detection'); }}
              >
                <View style={[s.actIco, { backgroundColor: C.RED_LT }]}>
                  <Ionicons name="shield-checkmark" size={16} color={C.RED} />
                </View>
                <View style={s.actBody}>
                  <Text style={[s.actTitle, { color: C.TEXT1 }]}>Voz sintética bloqueada</Text>
                  <Text style={[s.actDesc,  { color: C.TEXT2 }]}>IA detectó deepfake automáticamente</Text>
                  <Text style={[s.actTime,  { color: C.TEXT3 }]}>Hace 15 minutos</Text>
                </View>
                <Ionicons name="chevron-forward" size={12} color={C.BORDER} />
              </Pressable>
            </>
          )}

          {/* ── Controles ── */}
          <Text style={[s.secLbl, { color: C.TEXT3, marginTop: 4 }]}>Controles</Text>
          <View style={s.ctrlRow}>
            {([
              { icon: 'scan-outline'      as const, label: 'Escanear', route: '/scan'    },
              { icon: 'bar-chart-outline' as const, label: 'Reportes', route: '/reports' },
            ]).map(c => (
              <Pressable
                key={c.label}
                style={({ pressed }) => [
                  s.ctrlBtn,
                  { backgroundColor: C.SURFACE },
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => { tap(); router.push(c.route as any); }}
              >
                <Ionicons name={c.icon} size={20} color={C.GREEN} />
                <Text style={[s.ctrlTxt, { color: C.TEXT1 }]}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* ── Premium banner ── */}
          <Pressable
            style={({ pressed }) => [
              s.premBanner,
              { backgroundColor: C.TEXT1 },
              pressed && { opacity: 0.9 },
            ]}
            onPress={() => { tap(); router.push('/premium'); }}
          >
            <View style={[s.premIconWrap, { backgroundColor: C.TEXT1 + '80' }]}>
              <Ionicons name="star" size={16} color={C.GREEN_LT} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.premTitle, { color: C.BG }]}>Activa Premium</Text>
              <Text style={[s.premSub,   { color: C.TEXT3 }]}>IA sin límites · desde $1.49/mes</Text>
            </View>
            <Ionicons name="arrow-forward" size={14} color={C.TEXT3} />
          </Pressable>

        </ScrollView>
      </View>
    </>
  );
};

const s = StyleSheet.create({
  root:         { flex: 1 },
  content:      { padding: 22, paddingTop: Platform.OS === 'ios' ? (isS ? 54 : 64) : 54, paddingBottom: 44, gap: 20 },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greetSm:      { fontSize: 11, fontWeight: '400', marginBottom: 4, letterSpacing: 0.2 },
  greetLg:      { fontSize: isS ? 24 : 27, fontWeight: '500', letterSpacing: -0.8, lineHeight: isS ? 28 : 32 },
  hBtns:        { flexDirection: 'row', gap: 8, paddingTop: 2 },
  iBtn:         { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  nDot:         { width: 6, height: 6, backgroundColor: '#E24B4A', borderRadius: 3, position: 'absolute', top: 5, right: 5, borderWidth: 1.5 },
  shieldZone:   { alignItems: 'center', paddingVertical: 8 },
  pill:         { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, paddingVertical: 5, borderRadius: 20, marginBottom: 24 },
  pillDot:      { width: 5, height: 5, borderRadius: 3 },
  pillTxt:      { fontSize: 11, fontWeight: '500', letterSpacing: 0.2 },
  shieldCircle: { width: 110, height: 110, borderRadius: 55, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  shieldTitle:  { fontSize: isS ? 17 : 19, fontWeight: '500', marginBottom: 6, letterSpacing: -0.3 },
  shieldSub:    { fontSize: 12, textAlign: 'center', lineHeight: 18, letterSpacing: 0.1 },
  featRow:      { flexDirection: 'row', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginTop: 16 },
  feat:         { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  featDot:      { width: 4, height: 4, borderRadius: 2 },
  featTxt:      { fontSize: 10, letterSpacing: 0.2 },
  divider:      { height: 0.5 },
  secLbl:       { fontSize: 9, fontWeight: '500', letterSpacing: 1, textTransform: 'uppercase', marginBottom: -8 },
  secHdr:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: -8 },
  link:         { fontSize: 11, fontWeight: '500' },
  grid:         { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statCard:     { width: cardW, borderRadius: 16, padding: 13 },
  statTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  statVal:      { fontSize: isS ? 21 : 24, fontWeight: '500', letterSpacing: -0.6, lineHeight: isS ? 25 : 28 },
  statLbl:      { fontSize: 10, marginTop: 4, letterSpacing: 0.1 },
  actCard:      { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, padding: 13 },
  actIco:       { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  actBody:      { flex: 1 },
  actTitle:     { fontSize: 12, fontWeight: '500', marginBottom: 2, letterSpacing: -0.1 },
  actDesc:      { fontSize: 10, marginBottom: 2 },
  actTime:      { fontSize: 10 },
  ctrlRow:      { flexDirection: 'row', gap: 8 },
  ctrlBtn:      { flex: 1, alignItems: 'flex-start', padding: 16, borderRadius: 16, gap: 8 },
  ctrlTxt:      { fontSize: 11, fontWeight: '500', letterSpacing: -0.1 },
  premBanner:   { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 15 },
  premIconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  premTitle:    { fontSize: 12, fontWeight: '500', marginBottom: 2 },
  premSub:      { fontSize: 10 },
});