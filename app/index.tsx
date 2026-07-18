import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar, Image, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ONBOARDING_KEY } from './onboarding/index';

const SPLASH_BG    = '#0B0D12';
const SPLASH_BLUE  = '#3D6CFF';
const SPLASH_TRACK = '#1C2030';
const SPLASH_TEXT3 = '#5A6072';

const LOGO_SIZE = 116;

export default function IndexPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const logoScale   = useRef(new Animated.Value(0.85)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY       = useRef(new Animated.Value(16)).current;
  const barOpacity  = useRef(new Animated.Value(0)).current;
  const progress    = useRef(new Animated.Value(0)).current;
  const [progressPct, setProgressPct] = useState(0);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(textY,       { toValue: 0, tension: 50, friction: 9, useNativeDriver: true }),
        Animated.timing(barOpacity,  { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
    ]).start(() => {
      Animated.timing(progress, {
        toValue: 1,
        duration: 1900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    });

    const listenerId = progress.addListener(({ value }) => {
      setProgressPct(Math.round(value * 100));
    });
    return () => progress.removeListener(listenerId);
  }, []);

  useEffect(() => {
    if (!loading) {
      const t = setTimeout(async () => {
        try {
          const onboardingDone = await AsyncStorage.getItem(ONBOARDING_KEY);
          if (!onboardingDone) {
            router.replace('/onboarding/welcome');
          } else {
            router.replace(user ? '/(tabs)/home' : '/(auth)/login');
          }
        } catch (e) {
          router.replace('/(auth)/login');
        }
      }, 2600);
      return () => clearTimeout(t);
    }
  }, [loading, user]);

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={SPLASH_BG} />
      <View style={s.center}>
        <Animated.View style={[s.logoWrap, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          <Image
            source={require('../assets/images/logo.png')}
            style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={[s.textBlock, { opacity: textOpacity, transform: [{ translateY: textY }] }]}>
          <Text style={s.appName}>GIBOR</Text>
        </Animated.View>

        <Animated.View style={[s.progressBlock, { opacity: barOpacity }]}>
          <View style={s.progressLabelRow}>
            <Text style={s.progressLabel}>CARGANDO...</Text>
            <Text style={s.progressPct}>{progressPct}%</Text>
          </View>
          <View style={s.track}>
            <Animated.View style={[s.fill, { width: barWidth }]} />
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: SPLASH_BG },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  logoWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  textBlock: { alignItems: 'center', marginBottom: 40 },
  appName: { fontSize: 26, fontWeight: '700', letterSpacing: 6, color: '#FFFFFF' },
  progressBlock: { width: '100%', maxWidth: 260 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 1, color: SPLASH_TEXT3 },
  progressPct: { fontSize: 10, fontWeight: '600', color: SPLASH_TEXT3 },
  track: { height: 3, borderRadius: 2, backgroundColor: SPLASH_TRACK, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2, backgroundColor: SPLASH_BLUE },
});