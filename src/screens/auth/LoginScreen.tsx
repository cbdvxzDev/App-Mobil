import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform,
  Pressable, TextInput, StatusBar, ScrollView, Image,
  Animated, useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { signIn } from '../../services/authService';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../../firebase/firebase';
import { useColors } from '../../hooks/useColors';

export const LoginScreen = () => {
  const router  = useRouter();
  const C       = useColors();
  const { height } = useWindowDimensions();
  const isSmall = height < 700;

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  // Shake animation para el botón cuando hay error
  const shake = useRef(new Animated.Value(0)).current;
  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shake, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 6,  duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0,  duration: 40, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError('Por favor ingresa tu correo y contraseña.');
      triggerShake();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)/home');
    } catch (e: any) {
      let msg = 'Ocurrió un error al iniciar sesión.';
      if (e.code === 'auth/user-not-found')      msg = 'Este correo no está registrado.';
      else if (e.code === 'auth/wrong-password')  msg = 'Contraseña incorrecta.';
      else if (e.code === 'auth/invalid-email')   msg = 'Formato de correo inválido.';
      else if (e.message) msg = e.message.replace('Firebase: ', '');
      setError(msg);
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setError('Escribe tu correo arriba y luego toca ¿Olvidaste tu contraseña?');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setError(null);
      // Feedback visual en vez de Alert
      setError('✓ Correo de recuperación enviado. Revisa tu bandeja.');
    } catch {
      setError('No pudimos enviar el correo. Verifica que esté registrado.');
    }
  };

  const isSuccess = error?.startsWith('✓');

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <KeyboardAvoidingView
        style={[s.root, { backgroundColor: C.BG }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[s.scroll, { paddingVertical: isSmall ? 24 : 48 }]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header con logo real */}
          <View style={s.header}>
            <Image
              source={require('../../../assets/images/logo.png')}
              style={[s.logo, { width: isSmall ? 52 : 64, height: isSmall ? 52 : 64 }]}
              resizeMode="contain"
            />
            <Text style={[s.brand, { color: C.TEXT1, fontSize: isSmall ? 22 : 26 }]}>
              GIBOR
            </Text>
            <Text style={[s.brandSub, { color: C.TEXT3 }]}>
              Protección inteligente de llamadas
            </Text>
          </View>

          {/* Título de sección */}
          <View style={s.titleBlock}>
            <Text style={[s.title, { color: C.TEXT1, fontSize: isSmall ? 26 : 30 }]}>
              Bienvenido
            </Text>
            <Text style={[s.subtitle, { color: C.TEXT2 }]}>
              Ingresa a tu cuenta para continuar
            </Text>
          </View>

          {/* Campos */}
          <View style={s.fields}>
            <View style={s.fieldWrap}>
              <Text style={[s.fieldLabel, { color: C.TEXT3 }]}>CORREO</Text>
              <View style={[s.inputRow, { backgroundColor: C.SURFACE, borderColor: C.BORDER }]}>
                <Ionicons name="mail-outline" size={16} color={C.TEXT3} />
                <TextInput
                  style={[s.input, { color: C.TEXT1 }]}
                  placeholder="tu@correo.com"
                  placeholderTextColor={C.TEXT3}
                  value={email}
                  onChangeText={t => { setEmail(t); setError(null); }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={s.fieldWrap}>
              <View style={s.labelRow}>
                <Text style={[s.fieldLabel, { color: C.TEXT3 }]}>CONTRASEÑA</Text>
                <Pressable onPress={handleForgot} hitSlop={10}>
                  <Text style={[s.forgotTxt, { color: C.BRAND }]}>¿Olvidaste?</Text>
                </Pressable>
              </View>
              <View style={[s.inputRow, { backgroundColor: C.SURFACE, borderColor: C.BORDER }]}>
                <Ionicons name="lock-closed-outline" size={16} color={C.TEXT3} />
                <TextInput
                  style={[s.input, { color: C.TEXT1 }]}
                  placeholder="Tu contraseña"
                  placeholderTextColor={C.TEXT3}
                  value={password}
                  onChangeText={t => { setPassword(t); setError(null); }}
                  secureTextEntry={!showPwd}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
                <Pressable onPress={() => setShowPwd(v => !v)} hitSlop={8}>
                  <Ionicons
                    name={showPwd ? 'eye-off-outline' : 'eye-outline'}
                    size={16}
                    color={C.TEXT3}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Error / éxito */}
          {error && (
            <View style={[
              s.errorBox,
              {
                backgroundColor: isSuccess ? C.GREEN_LT : C.RED_LT,
                borderColor:     isSuccess ? C.GREEN    : C.RED,
              },
            ]}>
              <Ionicons
                name={isSuccess ? 'checkmark-circle-outline' : 'alert-circle-outline'}
                size={15}
                color={isSuccess ? C.GREEN : C.RED}
              />
              <Text style={[s.errorTxt, { color: isSuccess ? C.GREEN : C.RED }]}>
                {error}
              </Text>
            </View>
          )}

          {/* Botón principal con shake */}
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <Pressable
              onPress={handleLogin}
              disabled={loading}
              style={({ pressed }) => [
                s.btn,
                { backgroundColor: C.BRAND },
                pressed && !loading && { opacity: 0.88 },
                loading && { opacity: 0.6 },
              ]}
            >
              {loading
                ? <Text style={s.btnTxt}>Ingresando...</Text>
                : <>
                    <Text style={s.btnTxt}>Iniciar sesión</Text>
                    <Ionicons name="arrow-forward" size={18} color="#FFF" />
                  </>
              }
            </Pressable>
          </Animated.View>

          {/* Divider */}
          <View style={s.divider}>
            <View style={[s.divLine, { backgroundColor: C.BORDER }]} />
            <Text style={[s.divTxt, { color: C.TEXT3 }]}>o continúa con</Text>
            <View style={[s.divLine, { backgroundColor: C.BORDER }]} />
          </View>

          {/* Social */}
          <View style={s.socialRow}>
            {[
              { name: 'Google',   icon: 'logo-google'   },
              { name: 'Apple',    icon: 'logo-apple'    },
            ].map(({ name, icon }) => (
              <Pressable
                key={name}
                disabled={loading}
                style={({ pressed }) => [
                  s.socialBtn,
                  { backgroundColor: C.SURFACE, borderColor: C.BORDER },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Ionicons name={icon as any} size={17} color={C.TEXT1} />
                <Text style={[s.socialTxt, { color: C.TEXT1 }]}>{name}</Text>
              </Pressable>
            ))}
          </View>

          {/* Registro */}
          <View style={s.signupRow}>
            <Text style={[s.signupTxt, { color: C.TEXT2 }]}>¿No tienes cuenta? </Text>
            <Pressable onPress={() => router.push('/(auth)/register')} disabled={loading}>
              <Text style={[s.signupLink, { color: C.BRAND }]}>Crear cuenta gratis</Text>
            </Pressable>
          </View>

          {/* Trust badge */}
          <View style={[s.trustBadge, { borderColor: C.BORDER }]}>
            <Ionicons name="shield-checkmark-outline" size={13} color={C.TEXT3} />
            <Text style={[s.trustTxt, { color: C.TEXT3 }]}>
              Tus datos están protegidos · Sin anuncios · Sin rastreo
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
};

const s = StyleSheet.create({
  root:       { flex: 1 },
  scroll:     { flexGrow: 1, paddingHorizontal: 24 },
  header:     { alignItems: 'center', marginBottom: 28 },
  logo:       { marginBottom: 12 },
  brand:      { fontWeight: '700', letterSpacing: 5, marginBottom: 4 },
  brandSub:   { fontSize: 12, letterSpacing: 0.2 },
  titleBlock: { marginBottom: 28 },
  title:      { fontWeight: '700', letterSpacing: -0.5, marginBottom: 6 },
  subtitle:   { fontSize: 14, lineHeight: 20 },
  fields:     { gap: 16, marginBottom: 16 },
  fieldWrap:  { gap: 8 },
  fieldLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  labelRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  forgotTxt:  { fontSize: 11, fontWeight: '600' },
  inputRow:   {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, height: 54,
  },
  input:      { flex: 1, fontSize: 15 },
  errorBox:   {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    borderRadius: 12, padding: 12, marginBottom: 14, borderWidth: 1,
  },
  errorTxt:   { flex: 1, fontSize: 12, lineHeight: 18 },
  btn:        {
    flexDirection: 'row', gap: 8,
    borderRadius: 14, paddingVertical: 16,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#3D6CFF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 6,
  },
  btnTxt:     { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.2 },
  divider:    { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  divLine:    { flex: 1, height: 1 },
  divTxt:     { marginHorizontal: 12, fontSize: 11 },
  socialRow:  { flexDirection: 'row', gap: 10, marginBottom: 24 },
  socialBtn:  {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, borderWidth: 1, borderRadius: 14, paddingVertical: 14,
  },
  socialTxt:  { fontSize: 14, fontWeight: '500' },
  signupRow:  { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  signupTxt:  { fontSize: 13 },
  signupLink: { fontSize: 13, fontWeight: '600' },
  trustBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, borderTopWidth: 1, paddingTop: 16, marginBottom: 8,
  },
  trustTxt:   { fontSize: 11, textAlign: 'center', lineHeight: 16 },
});