import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

interface SplashAnimationProps {
  visible: boolean;
  onFinish?: () => void;
  duration?: number; 
}

const Particle = ({ delay }: { delay: number }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: -100,
            duration: 3000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          opacity,
          transform: [{ translateY }, { scale }],
        },
      ]}
    />
  );
};

export const SplashAnimation: React.FC<SplashAnimationProps> = ({ 
  visible, 
  onFinish,
  duration = 3000 
}) => {
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoRotate = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(30)).current;
  const shieldGlow = useRef(new Animated.Value(0)).current;
  const ringScale1 = useRef(new Animated.Value(1)).current;
  const ringScale2 = useRef(new Animated.Value(1)).current;
  const ringScale3 = useRef(new Animated.Value(1)).current;
  const particlesOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      logoScale.setValue(0);
      logoRotate.setValue(0);
      logoOpacity.setValue(0);
      textOpacity.setValue(0);
      textTranslateY.setValue(30);
      particlesOpacity.setValue(0);

      Animated.sequence([
        Animated.parallel([
          Animated.spring(logoScale, {
            toValue: 1,
            tension: 50,
            friction: 7,
            useNativeDriver: true,
          }),
          Animated.timing(logoRotate, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(logoOpacity, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
        Animated.delay(200),
        Animated.parallel([
          Animated.timing(textOpacity, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.spring(textTranslateY, {
            toValue: 0,
            tension: 40,
            friction: 8,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(particlesOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.loop(
        Animated.sequence([
          Animated.timing(shieldGlow, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(shieldGlow, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ])
      ).start();

      Animated.loop(
        Animated.stagger(400, [
          Animated.sequence([
            Animated.timing(ringScale1, {
              toValue: 1.8,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(ringScale1, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(ringScale2, {
              toValue: 1.8,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(ringScale2, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(ringScale3, {
              toValue: 1.8,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(ringScale3, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();


      const timer = setTimeout(() => {
        onFinish?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const rotation = logoRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const glowOpacity = shieldGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  });

  const ring1Opacity = ringScale1.interpolate({
    inputRange: [1, 1.8],
    outputRange: [0.6, 0],
  });

  const ring2Opacity = ringScale2.interpolate({
    inputRange: [1, 1.8],
    outputRange: [0.5, 0],
  });

  const ring3Opacity = ringScale3.interpolate({
    inputRange: [1, 1.8],
    outputRange: [0.4, 0],
  });

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="none">
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#1a1f36', '#0f1419', '#1a1f36']}
        style={styles.gradient}
      >
        <Animated.View style={[styles.particlesContainer, { opacity: particlesOpacity }]}>
          <Particle delay={0} />
          <Particle delay={300} />
          <Particle delay={600} />
          <Particle delay={900} />
          <Particle delay={1200} />
          <Particle delay={1500} />
        </Animated.View>

        <View style={styles.container}>
          <View style={styles.logoWrapper}>
            <Animated.View
              style={[
                styles.ring,
                styles.ring3,
                { opacity: ring3Opacity, transform: [{ scale: ringScale3 }] },
              ]}
            />
            <Animated.View
              style={[
                styles.ring,
                styles.ring2,
                { opacity: ring2Opacity, transform: [{ scale: ringScale2 }] },
              ]}
            />
            <Animated.View
              style={[
                styles.ring,
                styles.ring1,
                { opacity: ring1Opacity, transform: [{ scale: ringScale1 }] },
              ]}
            />

            <Animated.View style={[styles.glowEffect, { opacity: glowOpacity }]} />

            <Animated.View
              style={[
                styles.logoContainer,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }, { rotate: rotation }],
                },
              ]}
            >
              <LinearGradient
                colors={['#667eea', '#764ba2']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.shieldGradient}
              >
                <View style={styles.shieldInner}>
                  <Ionicons name="shield-checkmark" size={72} color="#fff" />
                </View>
              </LinearGradient>
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.textContainer,
              {
                opacity: textOpacity,
                transform: [{ translateY: textTranslateY }],
              },
            ]}
          >
            <Text style={styles.logoText}>GiborSec</Text>
            
            <View style={styles.badgeRow}>
              <View style={styles.aiBadge}>
                <View style={styles.badgeDot} />
                <Text style={styles.badgeText}>IA PREDICTIVA</Text>
              </View>
            </View>

            <Text style={styles.tagline}>Sistema de defensa autónomo</Text>
          </Animated.View>

          <Animated.View style={[styles.loadingContainer, { opacity: textOpacity }]}>
            <View style={styles.dotsRow}>
              <Animated.View style={[styles.dot, styles.dot1]} />
              <Animated.View style={[styles.dot, styles.dot2]} />
              <Animated.View style={[styles.dot, styles.dot3]} />
            </View>
          </Animated.View>

          <Animated.View style={[styles.footer, { opacity: textOpacity }]}>
            <Text style={styles.versionText}>GiborSec v1.0.0</Text>
            <View style={styles.footerDivider} />
            <Text style={styles.copyrightText}>Sistema de protección IA</Text>
          </Animated.View>
        </View>
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  particlesContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-around',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 40,
  },
  particle: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#667eea',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  logoWrapper: {
    position: 'relative',
    marginBottom: 40,
  },
  logoContainer: {
    zIndex: 10,
  },
  shieldGradient: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 15,
  },
  shieldInner: {
    width: 115,
    height: 115,
    borderRadius: 57.5,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  glowEffect: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#667eea',
    top: -10,
    left: -10,
    zIndex: 1,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderRadius: 100,
    top: '50%',
    left: '50%',
    zIndex: 2,
  },
  ring1: {
    width: 160,
    height: 160,
    marginTop: -80,
    marginLeft: -80,
    borderColor: '#667eea',
  },
  ring2: {
    width: 180,
    height: 180,
    marginTop: -90,
    marginLeft: -90,
    borderColor: '#764ba2',
  },
  ring3: {
    width: 200,
    height: 200,
    marginTop: -100,
    marginLeft: -100,
    borderColor: '#667eea',
  },
  textContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: -1,
    marginBottom: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  aiBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.4)',
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00ff88',
    shadowColor: '#00ff88',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#667eea',
    letterSpacing: 1,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  loadingContainer: {
    marginTop: 50,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#667eea',
  },
  dot1: {
    opacity: 0.4,
  },
  dot2: {
    opacity: 0.7,
  },
  dot3: {
    opacity: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.5)',
    marginBottom: 8,
  },
  footerDivider: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(102, 126, 234, 0.3)',
    marginBottom: 8,
  },
  copyrightText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.35)',
    fontWeight: '500',
  },
});