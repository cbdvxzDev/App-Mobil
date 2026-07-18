import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, StatusBar, Platform, Dimensions, ScrollView, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../../hooks/useAuth';
import { usePremiumStatus } from '../../hooks/usePremiumStatus';
import { useColors } from '../../hooks/useColors';
import { useTheme } from '../../contexts/ThemeContext';

const { height } = Dimensions.get('window');
const isS = height < 700;

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { isPremium } = usePremiumStatus();
  const [showLogout, setShowLogout] = useState(false);
  const router = useRouter();
  const C = useColors();
  const { isDark, toggleTheme } = useTheme();

  const displayName  = user?.displayName || 'Usuario';
  const displayEmail = user?.email || '';
  const letter       = displayName.charAt(0).toUpperCase();
  const tap = () => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };
  const sh = { shadowColor: C.TEXT1, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 1 };

  const MenuItem = ({ icon, iconBg, iconColor, title, subtitle, onPress, isDestructive = false, showArrow = true }: any) => (
    <Pressable style={({ pressed }) => [s.mItem, { borderBottomColor: C.BORDER }, pressed && { backgroundColor: C.SURFACE2 }]} onPress={onPress}>
      <View style={[s.mIco, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={17} color={iconColor} />
      </View>
      <View style={s.mBody}>
        <Text style={[s.mTitle, { color: isDestructive ? C.RED : C.TEXT1 }]}>{title}</Text>
        {subtitle ? <Text style={[s.mSub, { color: C.TEXT3 }]}>{subtitle}</Text> : null}
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={15} color={C.TEXT3} />}
    </Pressable>
  );

  const handleLogout = async () => {
    if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowLogout(false);
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch {
      Alert.alert('Error', 'No se pudo cerrar sesión. Intenta de nuevo.');
    }
  };

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={s.profCard}>
          <View style={s.avWrap}>
            <View style={[s.av, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '30' }]}>
              <Text style={[s.avTxt, { color: C.GREEN }]}>{letter}</Text>
            </View>
            {isPremium && (
              <View style={[s.premBadge, { backgroundColor: C.PREMIUM_LT, borderColor: C.BG }]}>
                <Ionicons name="diamond" size={10} color={C.PREMIUM} />
              </View>
            )}
          </View>
          <Text style={[s.pName,  { color: C.TEXT1 }]}>{displayName}</Text>
          <Text style={[s.pEmail, { color: C.TEXT3 }]}>{displayEmail}</Text>
          {isPremium && (
            <View style={[s.premPill, { backgroundColor: C.PREMIUM_LT, borderColor: C.PREMIUM + '30' }]}>
              <View style={[s.premDot, { backgroundColor: C.PREMIUM }]} />
              <Text style={[s.premTxt, { color: C.PREMIUM }]}>Premium</Text>
            </View>
          )}
        </View>

        {/* Editar perfil */}
        <Pressable style={({ pressed }) => [s.editBtn, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '30' }, pressed && { opacity: 0.8 }]}
          onPress={() => { tap(); router.push('/edit-profile' as any); }}>
          <Ionicons name="create-outline" size={18} color={C.GREEN} />
          <Text style={[s.editBtnTxt, { color: C.GREEN }]}>Editar perfil</Text>
          <Ionicons name="chevron-forward" size={15} color={C.GREEN} />
        </Pressable>

        {/* Apariencia / Dark mode */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Apariencia</Text>
        <View style={[s.mGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <Pressable style={({ pressed }) => [s.mItem, { borderBottomWidth: 0, borderBottomColor: C.BORDER }, pressed && { backgroundColor: C.SURFACE2 }]}
            onPress={() => { tap(); toggleTheme(); }}>
            <View style={[s.mIco, { backgroundColor: isDark ? C.INFO_LT : C.AMBER_LT }]}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={17} color={isDark ? C.INFO : C.AMBER} />
            </View>
            <View style={s.mBody}>
              <Text style={[s.mTitle, { color: C.TEXT1 }]}>{isDark ? 'Modo oscuro activo' : 'Modo claro activo'}</Text>
              <Text style={[s.mSub, { color: C.TEXT3 }]}>Toca para cambiar</Text>
            </View>
            <View style={[s.toggleTrack, { backgroundColor: isDark ? C.INFO + '40' : C.SURFACE2 }]}>
              <View style={[s.toggleThumb, { backgroundColor: isDark ? C.INFO : C.TEXT3, transform: [{ translateX: isDark ? 18 : 0 }] }]} />
            </View>
          </Pressable>
        </View>

        {/* Sistema IA */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Sistema IA</Text>
        <View style={[s.mGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <MenuItem icon="analytics-outline" iconBg={C.GREEN_LT} iconColor={C.GREEN} title="Análisis predictivo" subtitle="Sensibilidad IA"
            onPress={() => { tap(); router.push('/ai-system/predective' as any); }} />
          <MenuItem icon="eye-outline" iconBg={C.INFO_LT} iconColor={C.INFO} title="Detección deepfake" subtitle="Voz sintética"
            onPress={() => { tap(); router.push('/ai-system/deepfake' as any); }} />
          <MenuItem icon="ban-outline" iconBg={C.RED_LT} iconColor={C.RED} title="Bloqueo automático" subtitle="Reglas"
            onPress={() => { tap(); router.push('/ai-system/auto-block' as any); }} />
        </View>

        {/* Seguridad */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Seguridad</Text>
        <View style={[s.mGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <MenuItem icon="notifications-outline" iconBg={C.GREEN_LT} iconColor={C.GREEN} title="Notificaciones" subtitle="Alertas"
            onPress={() => { tap(); router.push('/security/notifications' as any); }} />
          <MenuItem icon="lock-closed-outline" iconBg={C.AMBER_LT} iconColor={C.AMBER} title="Privacidad" subtitle="Permisos"
            onPress={() => { tap(); router.push('/security/privacy' as any); }} />
          <MenuItem icon="finger-print-outline" iconBg={C.INFO_LT} iconColor={C.INFO} title="Autenticación" subtitle="Biometría"
            onPress={() => { tap(); router.push('/security/auth-settings' as any); }} />
        </View>

        {/* Soporte */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Soporte</Text>
        <View style={[s.mGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <MenuItem icon="help-circle-outline" iconBg={C.GREEN_LT} iconColor={C.GREEN} title="Centro de ayuda" subtitle="FAQ"
            onPress={() => { tap(); router.push('/support/help-center' as any); }} />
          <MenuItem icon="chatbubble-outline" iconBg={C.INFO_LT} iconColor={C.INFO} title="Contactar soporte"
            subtitle={isPremium ? 'Prioritario 24/7' : 'Resp. 48h'}
            onPress={() => { tap(); router.push('/support/contact' as any); }} />
          <MenuItem icon="document-text-outline" iconBg={C.SURFACE2} iconColor={C.TEXT2} title="Términos legales"
            onPress={() => { tap(); router.push('/support/termino-legal' as any); }} />
        </View>

        {/* Cerrar sesión */}
        <View style={[s.mGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER, marginBottom: 32 }, sh]}>
          <MenuItem icon="power" iconBg={C.RED_LT} iconColor={C.RED} title="Cerrar sesión"
            isDestructive showArrow={false} onPress={() => setShowLogout(true)} />
        </View>

        <Text style={[s.footerTxt, { color: C.TEXT3 }]}>GiborSec v1.0.0 · Protección IA</Text>
      </ScrollView>

      {/* Modal logout */}
      <Modal transparent visible={showLogout} animationType="fade" onRequestClose={() => setShowLogout(false)}>
        <Pressable style={s.overlay} onPress={() => setShowLogout(false)}>
          <Pressable style={[s.modalCard, { backgroundColor: C.SURFACE }]} onPress={e => e.stopPropagation()}>
            <View style={[s.modalIco, { backgroundColor: C.RED_LT }]}>
              <Ionicons name="power" size={28} color={C.RED} />
            </View>
            <Text style={[s.modalTitle, { color: C.TEXT1 }]}>Cerrar sesión</Text>
            <Text style={[s.modalMsg, { color: C.TEXT2 }]}>¿Estás seguro? Tendrás que iniciar sesión nuevamente</Text>
            <View style={s.modalBtns}>
              <Pressable style={({ pressed }) => [s.cancelBtn, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }, pressed && { opacity: 0.75 }]}
                onPress={() => setShowLogout(false)}>
                <Text style={[s.cancelBtnTxt, { color: C.TEXT1 }]}>Cancelar</Text>
              </Pressable>
              <Pressable style={({ pressed }) => [s.confirmBtn, { backgroundColor: C.RED }, pressed && { opacity: 0.9 }]}
                onPress={handleLogout}>
                <Text style={s.confirmBtnTxt}>Cerrar sesión</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1 },
  scroll:       { paddingTop: Platform.OS === 'ios' ? (isS ? 54 : 64) : 54, paddingHorizontal: 20, paddingBottom: 40 },
  profCard:     { alignItems: 'center', marginBottom: 18 },
  avWrap:       { position: 'relative', marginBottom: 12 },
  av:           { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  avTxt:        { fontSize: 32, fontWeight: '500' },
  premBadge:    { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  pName:        { fontSize: 21, fontWeight: '500', marginBottom: 3, letterSpacing: -0.3 },
  pEmail:       { fontSize: 13, marginBottom: 12 },
  premPill:     { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, borderWidth: 1 },
  premDot:      { width: 6, height: 6, borderRadius: 3 },
  premTxt:      { fontSize: 12, fontWeight: '500' },
  editBtn:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 14, padding: 14, marginBottom: 28, borderWidth: 1 },
  editBtnTxt:   { flex: 1, fontSize: 14, fontWeight: '500' },
  secLbl:       { fontSize: 11, fontWeight: '500', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 10 },
  mGroup:       { borderRadius: 16, marginBottom: 24, borderWidth: 1, overflow: 'hidden' },
  mItem:        { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, gap: 12 },
  mIco:         { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  mBody:        { flex: 1 },
  mTitle:       { fontSize: 14, fontWeight: '500', marginBottom: 1 },
  mSub:         { fontSize: 11 },
  toggleTrack:  { width: 42, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 3 },
  toggleThumb:  { width: 18, height: 18, borderRadius: 9 },
  footerTxt:    { fontSize: 11, textAlign: 'center' },
  overlay:      { flex: 1, backgroundColor: 'rgba(0,0,0,0.48)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalCard:    { width: '100%', maxWidth: 340, padding: 26, borderRadius: 22, alignItems: 'center', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24, elevation: 8 },
  modalIco:     { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  modalTitle:   { fontSize: 18, fontWeight: '500', marginBottom: 8, letterSpacing: -0.3 },
  modalMsg:     { textAlign: 'center', marginBottom: 24, fontSize: 13, lineHeight: 20 },
  modalBtns:    { flexDirection: 'row', gap: 10, width: '100%' },
  cancelBtn:    { flex: 1, padding: 14, alignItems: 'center', borderRadius: 12, borderWidth: 1 },
  cancelBtnTxt: { fontWeight: '500', fontSize: 14 },
  confirmBtn:   { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center' },
  confirmBtnTxt:{ color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
});