import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Dimensions,
  SafeAreaView,
  Animated,
  StatusBar,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../src/hooks/useColors';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export const ONBOARDING_KEY = '@giborsec_onboarding_done';

type Step = {
  icon: keyof typeof Ionicons.glyphMap;
  kicker: string;
  title: string;
  highlight: string;
  description: string;
  stat?: { value: string; label: string };
};

const ONBOARDING_STEPS: Step[] = [
  {
    icon: 'shield-checkmark',
    kicker: 'GiborSec',
    title: 'Protección',
    highlight: 'inteligente',
    description:
      'Identificamos quién llama antes de que contestes. Sin sorpresas, sin miedo a descolgar.',
    stat: { value: '86%', label: 'ha perdido llamadas importantes por spam' },
  },
  {
    icon: 'finger-print',
    kicker: 'Tu privacidad',
    title: 'Privacidad sin',
    highlight: 'compromisos',
    description:
      'Nunca recolectamos tus contactos ni datos sensibles. Cero anuncios, cero venta de información.',
    stat: { value: '0', label: 'contactos guardados en nuestros servidores' },
  },
  {
    icon: 'pulse',
    kicker: 'IA en tiempo real',
    title: 'Detección de',
    highlight: 'voz falsa',
    description:
      'Reconocemos patrones de spam, estafas y voces generadas por IA antes de que te afecten.',
    stat: { value: '97%', label: 'de precisión en la clasificación de llamadas' },
  },
  {
    icon: 'happy',
    kicker: 'Todo listo',
    title: 'Tranquilidad al',
    highlight: 'contestar',
    description:
      'Activa tu protección en menos de un minuto y recupera la confianza en tu teléfono.',
  },
];

export default function OnboardingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const C = useColors();
  const fade = useRef(new Animated.Value(1)).current;

  const isLast = currentStep === ONBOARDING_STEPS.length - 1;
  const step = ONBOARDING_STEPS[currentStep];

  const animateTo = (next: number) => {
    Animated.sequence([
      Animated.timing(fade, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setCurrentStep(next), 140);
  };

  const handleNext = async () => {
    if (!isLast) {
      animateTo(currentStep + 1);
    } else {
      try {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
        router.replace('/(auth)/login');
      } catch (e) {
        router.replace('/(auth)/login');
      }
    }
  };

  const handleSkip = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
    } finally {
      router.replace('/(auth)/login');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />

      <View style={styles.topBar}>
        <View style={styles.dotsRow}>
          {ONBOARDING_STEPS.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                {
                  backgroundColor: index === currentStep ? C.BRAND : C.BORDER,
                  width: index === currentStep ? 22 : 8,
                },
              ]}
            />
          ))}
        </View>
        {!isLast && (
          <Pressable onPress={handleSkip} hitSlop={10}>
            <Text style={[styles.skipTxt, { color: C.TEXT3 }]}>Omitir</Text>
          </Pressable>
        )}
      </View>

      <Animated.View style={[styles.content, { opacity: fade }]}>
        <View style={[styles.iconRingOuter, { borderColor: C.BRAND_LT }]}>
          <View
            style={[
              styles.iconRingInner,
              currentStep === 0
                ? { backgroundColor: '#0B0D12', borderColor: '#0B0D12' }
                : { backgroundColor: C.BRAND_LT, borderColor: C.BORDER },
            ]}
          >
            {currentStep === 0 ? (
              <Image
                source={require('../../assets/images/logo.png')}
                style={{ width: 46, height: 46 }}
                resizeMode="contain"
              />
            ) : (
              <Ionicons name={step.icon} size={40} color={C.BRAND} />
            )}
          </View>
        </View>

        <View style={[styles.pill, { backgroundColor: C.BRAND_LT, borderColor: C.BRAND + '40' }]}>
          <View style={[styles.pillDot, { backgroundColor: C.BRAND }]} />
          <Text style={[styles.pillTxt, { color: C.BRAND }]}>{step.kicker.toUpperCase()}</Text>
        </View>

        <Text style={[styles.title, { color: C.TEXT1 }]}>
          {step.title}{'\n'}
          <Text style={{ color: C.BRAND }}>{step.highlight}</Text>
        </Text>

        <Text style={[styles.description, { color: C.TEXT2 }]}>{step.description}</Text>

        {step.stat && (
          <View style={[styles.statCard, { backgroundColor: C.SURFACE, borderColor: C.BORDER }]}>
            <Text style={[styles.statValue, { color: C.BRAND }]}>{step.stat.value}</Text>
            <Text style={[styles.statLabel, { color: C.TEXT3 }]}>{step.stat.label}</Text>
          </View>
        )}

        {currentStep === 0 && (
          <View style={styles.badgesRow}>
            <View style={[styles.badge, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }]}>
              <Ionicons name="close-circle-outline" size={12} color={C.TEXT2} />
              <Text style={[styles.badgeTxt, { color: C.TEXT2 }]}>Sin anuncios</Text>
            </View>
            <View style={[styles.badge, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }]}>
              <Ionicons name="lock-closed-outline" size={12} color={C.TEXT2} />
              <Text style={[styles.badgeTxt, { color: C.TEXT2 }]}>Sin recolección de datos</Text>
            </View>
          </View>
        )}
      </Animated.View>

      <View style={styles.bottom}>
        <Pressable
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: C.BRAND },
            pressed && { opacity: 0.88 },
          ]}
          onPress={handleNext}
        >
          <Text style={styles.buttonText}>{isLast ? 'Comenzar' : 'Siguiente'}</Text>
          <Ionicons name={isLast ? 'shield-checkmark' : 'arrow-forward'} size={18} color="#FFFFFF" />
        </Pressable>

        {isLast && (
          <Text style={[styles.bottomHint, { color: C.TEXT3 }]}>
            Configuraremos tus permisos de protección a continuación
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 8,
    height: 44,
  },
  dotsRow: { flexDirection: 'row', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
  skipTxt: { fontSize: 13, fontWeight: '500' },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconRingOuter: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  iconRingInner: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 18,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 14,
    letterSpacing: -0.4,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
    marginBottom: 22,
  },
  statCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 16,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  statValue: { fontSize: 30, fontWeight: '700', marginBottom: 4, letterSpacing: -0.5 },
  statLabel: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  badgesRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  badgeTxt: { fontSize: 11, fontWeight: '500' },
  bottom: { paddingHorizontal: 28, paddingBottom: 28, alignItems: 'center' },
  button: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.1 },
  bottomHint: { fontSize: 12, marginTop: 12, textAlign: 'center' },
});