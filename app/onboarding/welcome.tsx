import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Animated,
  StatusBar,
  Image,
  ScrollView,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../src/hooks/useColors';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

  // Siempre actualizado al rotar o cambiar de ventana
  const { width, height } = useWindowDimensions();

  // Breakpoints responsivos basados en altura real de pantalla
  const isSmall  = height < 680;   // iPhone SE, Galaxy A series pequeños
  const isMedium = height < 780;   // iPhone 12 mini, Pixel 4a
  // isLarge: todo lo demás (iPhone 14 Pro Max, Galaxy S series, etc.)

  const iconRingOuter = isSmall ? 80  : isMedium ? 96  : 112;
  const iconRingInner = isSmall ? 60  : isMedium ? 74  : 86;
  const iconSize      = isSmall ? 28  : isMedium ? 34  : 42;
  const logoImgSize   = isSmall ? 32  : isMedium ? 38  : 46;
  const titleSize     = isSmall ? 22  : isMedium ? 25  : 28;
  const descSize      = isSmall ? 13  : isMedium ? 14  : 15;
  const statValSize   = isSmall ? 24  : isMedium ? 27  : 30;
  const padH          = isSmall ? 20  : isMedium ? 24  : 28;
  const gapAfterIcon  = isSmall ? 14  : isMedium ? 18  : 24;
  const gapAfterPill  = isSmall ? 10  : isMedium ? 14  : 18;
  const gapAfterTitle = isSmall ? 8   : isMedium ? 10  : 14;
  const gapAfterDesc  = isSmall ? 12  : isMedium ? 16  : 22;

  const isLast = currentStep === ONBOARDING_STEPS.length - 1;
  const step   = ONBOARDING_STEPS[currentStep];

  const animateTo = (next: number) => {
    Animated.sequence([
      Animated.timing(fade, { toValue: 0, duration: 130, useNativeDriver: true }),
      Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setCurrentStep(next), 130);
  };

  const handleNext = async () => {
    if (!isLast) {
      animateTo(currentStep + 1);
    } else {
      try {
        await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      } finally {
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
    <SafeAreaView style={[s.root, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />

      {/* Top bar: dots + skip */}
      <View style={s.topBar}>
        <View style={s.dotsRow}>
          {ONBOARDING_STEPS.map((_, i) => (
            <View
              key={i}
              style={[
                s.dot,
                {
                  backgroundColor: i === currentStep ? C.BRAND : C.BORDER,
                  width: i === currentStep ? 22 : 8,
                },
              ]}
            />
          ))}
        </View>
        {!isLast && (
          <Pressable onPress={handleSkip} hitSlop={16}>
            <Text style={[s.skipTxt, { color: C.TEXT3 }]}>Omitir</Text>
          </Pressable>
        )}
      </View>

      {/* Contenido con ScrollView para que nunca se corte en pantallas pequeñas */}
      <ScrollView
        contentContainerStyle={[s.scrollContent, { paddingHorizontal: padH }]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={isSmall}  // solo permite scroll en pantallas muy pequeñas
        bounces={false}
      >
        <Animated.View style={[s.contentInner, { opacity: fade }]}>

          {/* Ícono / logo */}
          <View
            style={[
              s.iconRingOuter,
              {
                width: iconRingOuter,
                height: iconRingOuter,
                borderRadius: iconRingOuter / 2,
                borderColor: C.BRAND_LT,
                marginBottom: gapAfterIcon,
              },
            ]}
          >
            <View
              style={[
                s.iconRingInner,
                {
                  width: iconRingInner,
                  height: iconRingInner,
                  borderRadius: iconRingInner / 2,
                  ...(currentStep === 0
                    ? { backgroundColor: '#0B0D12', borderColor: '#0B0D12' }
                    : { backgroundColor: C.BRAND_LT, borderColor: C.BORDER }),
                },
              ]}
            >
              {currentStep === 0 ? (
                <Image
                  source={require('../../assets/images/logo.png')}
                  style={{ width: logoImgSize, height: logoImgSize }}
                  resizeMode="contain"
                />
              ) : (
                <Ionicons name={step.icon} size={iconSize} color={C.BRAND} />
              )}
            </View>
          </View>

          {/* Pill kicker */}
          <View
            style={[
              s.pill,
              {
                backgroundColor: C.BRAND_LT,
                borderColor: C.BRAND + '40',
                marginBottom: gapAfterPill,
              },
            ]}
          >
            <View style={[s.pillDot, { backgroundColor: C.BRAND }]} />
            <Text style={[s.pillTxt, { color: C.BRAND }]}>
              {step.kicker.toUpperCase()}
            </Text>
          </View>

          {/* Título */}
          <Text
            style={[
              s.title,
              { color: C.TEXT1, fontSize: titleSize, marginBottom: gapAfterTitle },
            ]}
          >
            {step.title}{'\n'}
            <Text style={{ color: C.BRAND }}>{step.highlight}</Text>
          </Text>

          {/* Descripción */}
          <Text
            style={[
              s.description,
              { color: C.TEXT2, fontSize: descSize, marginBottom: gapAfterDesc },
            ]}
          >
            {step.description}
          </Text>

          {/* Tarjeta de estadística */}
          {step.stat && (
            <View
              style={[
                s.statCard,
                {
                  backgroundColor: C.SURFACE,
                  borderColor: C.BORDER,
                  paddingVertical: isSmall ? 12 : 16,
                },
              ]}
            >
              <Text style={[s.statValue, { color: C.BRAND, fontSize: statValSize }]}>
                {step.stat.value}
              </Text>
              <Text style={[s.statLabel, { color: C.TEXT3 }]}>
                {step.stat.label}
              </Text>
            </View>
          )}

          {/* Badges de confianza — solo en paso 0 */}
          {currentStep === 0 && (
            <View style={[s.badgesRow, { marginTop: isSmall ? 10 : 14 }]}>
              <View style={[s.badge, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }]}>
                <Ionicons name="close-circle-outline" size={12} color={C.TEXT2} />
                <Text style={[s.badgeTxt, { color: C.TEXT2 }]}>Sin anuncios</Text>
              </View>
              <View style={[s.badge, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }]}>
                <Ionicons name="lock-closed-outline" size={12} color={C.TEXT2} />
                <Text style={[s.badgeTxt, { color: C.TEXT2 }]}>Sin recolección de datos</Text>
              </View>
            </View>
          )}

        </Animated.View>
      </ScrollView>

      {/* Botón inferior — fijo abajo siempre */}
      <View
        style={[
          s.bottom,
          {
            paddingHorizontal: padH,
            paddingBottom: Platform.OS === 'android' ? 20 : 28,
          },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            s.button,
            { backgroundColor: C.BRAND },
            pressed && { opacity: 0.88 },
          ]}
          onPress={handleNext}
        >
          <Text style={[s.buttonText, { fontSize: isSmall ? 14 : 16 }]}>
            {isLast ? 'Comenzar' : 'Siguiente'}
          </Text>
          <Ionicons
            name={isLast ? 'shield-checkmark' : 'arrow-forward'}
            size={isSmall ? 16 : 18}
            color="#FFFFFF"
          />
        </Pressable>

        {isLast && (
          <Text style={[s.bottomHint, { color: C.TEXT3, marginTop: isSmall ? 8 : 12 }]}>
            Configuraremos tus permisos de protección a continuación
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 8 : 4,
    height: 48,
  },
  dotsRow: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { height: 8, borderRadius: 4 },
  skipTxt: { fontSize: 13, fontWeight: '500' },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 16,
  },
  contentInner: { width: '100%', alignItems: 'center' },

  iconRingOuter: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  iconRingInner: {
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
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },

  title: {
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: undefined,  // se deja que el sistema calcule por fontSize
    letterSpacing: -0.4,
  },
  description: {
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 4,
  },

  statCard: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  statValue: { fontWeight: '700', marginBottom: 4, letterSpacing: -0.5 },
  statLabel: { fontSize: 12, textAlign: 'center', lineHeight: 17 },

  badgesRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' },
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

  bottom: { width: '100%', alignItems: 'center' },
  button: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: '600', letterSpacing: 0.1 },
  bottomHint: { fontSize: 12, textAlign: 'center' },
});