import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, StatusBar, ScrollView,
  Image, Animated, useWindowDimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { signUp } from '../../services/authService';
import { useColors } from '../../hooks/useColors';

export default function RegisterScreen() {
  const router  = useRouter();
  const C       = useColors();
  const { height } = useWindowDimensions();
  const isSmall = height < 700;

  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPwd,  setShowPwd]  = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [terms,    setTerms]    = useState(false);
  const [errors,   setErrors]   = useState({ name: '', email: '', password: '' });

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

  const emailRgx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const vName = (v: string) => !v.trim() ? 'Nombre requerido' : v.trim().length < 2 ? 'Mínimo 2 caracteres' : '';
  const vEmail = (v: string) => !v.trim() ? 'Correo requerido' : !emailRgx.test(v) ? 'Formato inválido' : '';
  const vPwd   = (v: string) => !v ? 'Contraseña requerida' : v.length < 6 ? 'Mínimo 6 caracteres' : '';

  const getStrength = () => {
    if (!password) return null;
    const hasUpper   = /[A-Z]/.test(password);
    const hasNum     = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    const score = [password.length >= 8, hasUpper, hasNum, hasSpecial].filter(Boolean).length;
    const levels = [
      { bars: 1, label: 'Muy débil', color: C.RED    },
      { bars: 2, label: 'Débil',     color: C.RED    },
      { bars: 3, label: 'Media',     color: C.AMBER  },
      { bars: 4, label: 'Buena',     color: C.INFO   },
      { bars: 4, label: 'Fuerte',    color: C.GREEN  },
    ];
    return levels[Math.min(score, 4)];
  };

  const handleRegister = async () => {
    const ne = vName(name), ee = vEmail(email), pe = vPwd(password);
    setErrors({ name: ne, email: ee, password: pe });
    if (ne || ee || pe) { triggerShake(); return; }
    if (!terms) {
      Alert.alert('Términos requeridos', 'Debes aceptar los términos para continuar.');
      triggerShake();
      return;
    }
    setLoading(true);
    try {
      await signUp(email.trim(), password, name.trim());
      router.replace('/onboarding/permissions');
    } catch (e: any) {
      let msg = 'Error al registrarte.';
      if (e.code === 'auth/email-already-in-use') msg = 'Este correo ya está registrado.';
      else if (e.message) msg = e.message.replace('Firebase: ', '');
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const str = getStrength();

  const FIELDS = [
    {
      icon: 'person-outline' as const,
      label: 'NOMBRE',
      placeholder: 'Tu nombre completo',
      value: name,
      onChange: (t: string) => { setName(t); setErrors(e => ({ ...e, name: vName(t) })); },
      error: errors.name,
      autoCapitalize: 'words' as const,
      keyboardType: 'default' as const,
      secure: false,
    },
    {
      icon: 'mail-outline' as const,
      label: 'CORREO',
      placeholder: 'tu@correo.com',
      value: email,
      onChange: (t: string) => { setEmail(t); setErrors(e => ({ ...e, email: vEmail(t) })); },
      error: errors.email,
      autoCapitalize: 'none' as const,
      keyboardType: 'email-address' as const,
      secure: false,
    },
  ];

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <KeyboardAvoidingView
        style={[s.root, { backgroundColor: C.BG }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[s.scroll, { paddingVertical: isSmall ? 20 : 40 }]}
          showsVerticalScrollIndicator={false}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={s.header}>
            <Image
              source={require('../../../assets/images/logo.png')}
              style={[s.logo, { width: isSmall ? 48 : 60, height: isSmall ? 48 : 60 }]}
              resizeMode="contain"
            />
            <Text style={[s.brand, { color: C.TEXT1, fontSize: isSmall ? 20 : 24 }]}>
              GIBOR
            </Text>
          </View>

          <View style={s.titleBlock}>
            <Text style={[s.title, { color: C.TEXT1, fontSize: isSmall ? 24 : 28 }]}>
              Crear cuenta
            </Text>
            <Text style={[s.subtitle, { color: C.TEXT2 }]}>
              Gratis para siempre · Sin tarjeta de crédito
            </Text>
          </View>

          {/* Campos nombre y correo */}
          <View style={s.fields}>
            {FIELDS.map((f) => (
              <View key={f.label} style={s.fieldWrap}>
                <Text style={[s.fieldLabel, { color: C.TEXT3 }]}>{f.label}</Text>
                <View style={[
                  s.inputRow,
                  {
                    backgroundColor: f.error ? C.RED_LT  : C.SURFACE,
                    borderColor:     f.error ? C.RED      : C.BORDER,
                  },
                ]}>
                  <Ionicons name={f.icon} size={16} color={f.error ? C.RED : C.TEXT3} />
                  <TextInput
                    style={[s.input, { color: C.TEXT1 }]}
                    placeholder={f.placeholder}
                    placeholderTextColor={C.TEXT3}
                    value={f.value}
                    onChangeText={f.onChange}
                    autoCapitalize={f.autoCapitalize}
                    keyboardType={f.keyboardType}
                    editable={!loading}
                  />
                  {f.error
                    ? <Ionicons name="alert-circle" size={16} color={C.RED} />
                    : f.value.length > 0
                    ? <Ionicons name="checkmark-circle" size={16} color={C.GREEN} />
                    : null
                  }
                </View>
                {f.error ? (
                  <Text style={[s.errTxt, { color: C.RED }]}>{f.error}</Text>
                ) : null}
              </View>
            ))}

            {/* Contraseña por separado para poder mostrar strength */}
            <View style={s.fieldWrap}>
              <Text style={[s.fieldLabel, { color: C.TEXT3 }]}>CONTRASEÑA</Text>
              <View style={[
                s.inputRow,
                {
                  backgroundColor: errors.password ? C.RED_LT : C.SURFACE,
                  borderColor:     errors.password ? C.RED    : C.BORDER,
                },
              ]}>
                <Ionicons name="lock-closed-outline" size={16} color={errors.password ? C.RED : C.TEXT3} />
                <TextInput
                  style={[s.input, { color: C.TEXT1 }]}
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor={C.TEXT3}
                  value={password}
                  onChangeText={t => { setPassword(t); setErrors(e => ({ ...e, password: vPwd(t) })); }}
                  secureTextEntry={!showPwd}
                  autoCapitalize="none"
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
              {errors.password ? (
                <Text style={[s.errTxt, { color: C.RED }]}>{errors.password}</Text>
              ) : null}

              {/* Strength meter */}
              {str && (
                <View style={s.strWrap}>
                  <View style={s.barsRow}>
                    {[1, 2, 3, 4].map(i => (
                      <View
                        key={i}
                        style={[
                          s.bar,
                          { backgroundColor: i <= str.bars ? str.color : C.SURFACE3 },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[s.strLbl, { color: str.color }]}>{str.label}</Text>
                </View>
              )}

              {/* Hints de contraseña fuerte */}
              {password.length > 0 && (
                <View style={s.hintsRow}>
                  {[
                    { ok: password.length >= 8,        label: '8+ caracteres' },
                    { ok: /[A-Z]/.test(password),      label: 'Mayúscula'     },
                    { ok: /[0-9]/.test(password),      label: 'Número'        },
                    { ok: /[^A-Za-z0-9]/.test(password), label: 'Símbolo'    },
                  ].map(({ ok, label }) => (
                    <View key={label} style={s.hintChip}>
                      <Ionicons
                        name={ok ? 'checkmark-circle' : 'ellipse-outline'}
                        size={11}
                        color={ok ? C.GREEN : C.TEXT3}
                      />
                      <Text style={[s.hintTxt, { color: ok ? C.GREEN : C.TEXT3 }]}>
                        {label}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {/* Términos */}
          <Pressable
            style={[
              s.termsRow,
              { backgroundColor: C.SURFACE, borderColor: terms ? C.BRAND : C.BORDER },
            ]}
            onPress={() => setTerms(v => !v)}
          >
            <View style={[
              s.chk,
              { backgroundColor: terms ? C.BRAND : 'transparent', borderColor: terms ? C.BRAND : C.BORDER },
            ]}>
              {terms && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
            </View>
            <Text style={[s.termsTxt, { color: C.TEXT2 }]}>
              Acepto los{' '}
              <Text style={{ color: C.BRAND, fontWeight: '600' }}>términos y condiciones</Text>
              {' '}y la{' '}
              <Text style={{ color: C.BRAND, fontWeight: '600' }}>política de privacidad</Text>
            </Text>
          </Pressable>

          {/* Botón principal */}
          <Animated.View style={{ transform: [{ translateX: shake }] }}>
            <Pressable
              onPress={handleRegister}
              disabled={loading}
              style={({ pressed }) => [
                s.btn,
                { backgroundColor: C.BRAND },
                pressed && !loading && { opacity: 0.88 },
                loading && { opacity: 0.6 },
              ]}
            >
              {loading
                ? <Text style={s.btnTxt}>Creando cuenta...</Text>
                : <>
                    <Text style={s.btnTxt}>Crear cuenta</Text>
                    <Ionicons name="shield-checkmark" size={18} color="#FFF" />
                  </>
              }
            </Pressable>
          </Animated.View>

          {/* Divider */}
          <View style={s.divider}>
            <View style={[s.divLine, { backgroundColor: C.BORDER }]} />
            <Text style={[s.divTxt, { color: C.TEXT3 }]}>o regístrate con</Text>
            <View style={[s.divLine, { backgroundColor: C.BORDER }]} />
          </View>

          {/* Social */}
          <View style={s.socialRow}>
            {[
              { name: 'Google', icon: 'logo-google' },
              { name: 'Apple',  icon: 'logo-apple'  },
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

          {/* Login link */}
          <View style={s.loginRow}>
            <Text style={[s.loginTxt, { color: C.TEXT2 }]}>¿Ya tienes cuenta? </Text>
            <Pressable onPress={() => router.replace('/(auth)/login')} disabled={loading}>
              <Text style={[s.loginLink, { color: C.BRAND }]}>Iniciar sesión</Text>
            </Pressable>
          </View>

          {/* Trust badge */}
          <View style={[s.trustBadge, { borderColor: C.BORDER }]}>
            <Ionicons name="lock-closed-outline" size={12} color={C.TEXT3} />
            <Text style={[s.trustTxt, { color: C.TEXT3 }]}>
              Nunca compartimos tus datos · Sin publicidad · Privacidad garantizada
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const s = StyleSheet.create({
  root:       { flex: 1 },
  scroll:     { flexGrow: 1, paddingHorizontal: 24 },
  header:     { alignItems: 'center', marginBottom: 20 },
  logo:       { marginBottom: 10 },
  brand:      { fontWeight: '700', letterSpacing: 5 },
  titleBlock: { marginBottom: 24 },
  title:      { fontWeight: '700', letterSpacing: -0.5, marginBottom: 6 },
  subtitle:   { fontSize: 13, lineHeight: 19 },
  fields:     { gap: 14, marginBottom: 16 },
  fieldWrap:  { gap: 7 },
  fieldLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8 },
  inputRow:   {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, height: 54,
  },
  input:      { flex: 1, fontSize: 15 },
  errTxt:     { fontSize: 11, marginLeft: 4 },
  strWrap:    { marginTop: 8 },
  barsRow:    { flexDirection: 'row', gap: 4, marginBottom: 5 },
  bar:        { flex: 1, height: 3, borderRadius: 2 },
  strLbl:     { fontSize: 11, fontWeight: '600', textAlign: 'right' },
  hintsRow:   { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  hintChip:   { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hintTxt:    { fontSize: 10, fontWeight: '500' },
  termsRow:   {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 18,
  },
  chk:        {
    width: 20, height: 20, borderWidth: 1.5, borderRadius: 6,
    alignItems: 'center', justifyContent: 'center', marginTop: 1, flexShrink: 0,
  },
  termsTxt:   { flex: 1, fontSize: 12, lineHeight: 19 },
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
  divider:    { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  divLine:    { flex: 1, height: 1 },
  divTxt:     { marginHorizontal: 12, fontSize: 11 },
  socialRow:  { flexDirection: 'row', gap: 10, marginBottom: 20 },
  socialBtn:  {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 7, borderWidth: 1, borderRadius: 14, paddingVertical: 14,
  },
  socialTxt:  { fontSize: 14, fontWeight: '500' },
  loginRow:   { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  loginTxt:   { fontSize: 13 },
  loginLink:  { fontSize: 13, fontWeight: '600' },
  trustBadge: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, borderTopWidth: 1, paddingTop: 14, marginBottom: 8,
  },
  trustTxt:   { fontSize: 11, textAlign: 'center', lineHeight: 16 },
});