import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Linking, StatusBar, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { NativeBridge, PermissionKey } from '../../services/NativeBridge';
import { useColors } from '../../hooks/useColors';

const permissionsList: { key: PermissionKey; label: string; desc: string; icon: any }[] = [
  { key: 'phone',          label: 'Llamadas',       desc: 'Monitorear llamadas entrantes',      icon: 'call-outline' },
  { key: 'callScreening',  label: 'Filtrado',        desc: 'Filtrar llamadas automáticamente',   icon: 'shield-checkmark-outline' },
  { key: 'callDirectory',  label: 'Directorio',      desc: 'Identificar números (iOS)',          icon: 'book-outline' },
  { key: 'audioStream',    label: 'Audio',           desc: 'Analizar voz en tiempo real',        icon: 'mic-outline' },
  { key: 'accessibility',  label: 'Accesibilidad',   desc: 'Acceso completo al sistema',         icon: 'accessibility-outline' },
];

type PermissionsMap = Record<PermissionKey, boolean>;

export const PermissionsScreen: React.FC = () => {
  const C = useColors();
  const [status, setStatus] = useState<PermissionsMap>({
    phone:         false,
    callScreening: false,
    callDirectory: false,
    audioStream:   false,
    accessibility: false,
  });
  const [loading, setLoading] = useState<PermissionKey | null>(null);
  const sh = { shadowColor: C.TEXT1, shadowOffset: { width:0,height:2 }, shadowOpacity:0.06, shadowRadius:10, elevation:2 };

  useEffect(() => { checkAll(); }, []);

  const checkAll = async () => {
    const updated = { ...status };
    for (const p of permissionsList) {
      updated[p.key] = await NativeBridge.checkPermission(p.key);
    }
    setStatus({ ...updated });
  };

  const requestPerm = async (key: PermissionKey) => {
    setLoading(key);
    const granted = await NativeBridge.requestPermission(key);
    setStatus(prev => ({ ...prev, [key]: granted }));
    setLoading(null);
  };

  const allGranted = Object.values(status).every(v => v === true);
  const grantedCount = Object.values(status).filter(Boolean).length;

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <ScrollView style={{ backgroundColor: C.BG }} contentContainerStyle={[s.scroll]}>

        {/* Header */}
        <View style={s.hdr}>
          <View style={[s.hdrIco, { backgroundColor: allGranted ? C.GREEN_LT : C.AMBER_LT }]}>
            <Ionicons name={allGranted ? 'shield-checkmark' : 'shield-outline'} size={36}
              color={allGranted ? C.GREEN : C.AMBER} />
          </View>
          <Text style={[s.title, { color: C.TEXT1 }]}>Permisos necesarios</Text>
          <Text style={[s.subtitle, { color: C.TEXT3 }]}>
            {grantedCount}/{permissionsList.length} permisos concedidos
          </Text>
        </View>

        {/* Progress bar */}
        <View style={[s.progressBg, { backgroundColor: C.SURFACE2 }]}>
          <View style={[s.progressFill, {
            width: `${(grantedCount / permissionsList.length) * 100}%` as any,
            backgroundColor: allGranted ? C.GREEN : C.AMBER,
          }]} />
        </View>

        {/* Permission list */}
        <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          {permissionsList.map((perm, i) => {
            const granted = status[perm.key];
            const isLoading = loading === perm.key;
            return (
              <View key={perm.key}
                style={[s.row, { borderBottomColor: C.BORDER }, i === permissionsList.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[s.rowIco, { backgroundColor: granted ? C.GREEN_LT : C.SURFACE2 }]}>
                  <Ionicons name={perm.icon} size={18} color={granted ? C.GREEN : C.TEXT3} />
                </View>
                <View style={s.rowBody}>
                  <Text style={[s.rowLabel, { color: C.TEXT1 }]}>{perm.label}</Text>
                  <Text style={[s.rowDesc, { color: C.TEXT3 }]}>{perm.desc}</Text>
                </View>
                {granted ? (
                  <View style={[s.grantedBadge, { backgroundColor: C.GREEN_LT }]}>
                    <Ionicons name="checkmark-circle" size={18} color={C.GREEN} />
                    <Text style={[s.grantedTxt, { color: C.GREEN }]}>Activo</Text>
                  </View>
                ) : (
                  <Pressable
                    style={({ pressed }) => [s.enableBtn, { backgroundColor: C.INFO },
                      isLoading && { backgroundColor: C.TEXT3 },
                      pressed && { opacity: 0.85 }]}
                    onPress={() => requestPerm(perm.key)}
                    disabled={isLoading}>
                    <Text style={s.enableBtnTxt}>{isLoading ? '...' : 'Activar'}</Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>

        {/* Warning */}
        {!allGranted && (
          <View style={[s.warningCard, { backgroundColor: C.AMBER_LT, borderColor: C.AMBER + '30' }]}>
            <Ionicons name="warning-outline" size={18} color={C.AMBER} />
            <Text style={[s.warningTxt, { color: C.AMBER }]}>
              Algunos permisos son necesarios para que la IA funcione correctamente.
            </Text>
          </View>
        )}

        {allGranted && (
          <View style={[s.successCard, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '30' }]}>
            <Ionicons name="shield-checkmark" size={18} color={C.GREEN} />
            <Text style={[s.successTxt, { color: C.GREEN }]}>
              ¡Todos los permisos activos! GiborSec está protegiendo tu dispositivo.
            </Text>
          </View>
        )}

        {/* Settings button */}
        <Pressable style={({ pressed }) => [s.settingsBtn, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh, pressed && { opacity: 0.8 }]}
          onPress={() => Linking.openSettings()}>
          <Ionicons name="settings-outline" size={18} color={C.TEXT2} />
          <Text style={[s.settingsTxt, { color: C.TEXT1 }]}>Abrir configuración del teléfono</Text>
          <Ionicons name="chevron-forward" size={16} color={C.TEXT3} />
        </Pressable>

      </ScrollView>
    </>
  );
};

const s = StyleSheet.create({
  scroll:      { padding: 20, paddingTop: Platform.OS === 'ios' ? 64 : 52, paddingBottom: 40 },
  hdr:         { alignItems: 'center', marginBottom: 22 },
  hdrIco:      { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title:       { fontSize: 22, fontWeight: '500', marginBottom: 6, letterSpacing: -0.3 },
  subtitle:    { fontSize: 13 },
  progressBg:  { height: 6, borderRadius: 3, marginBottom: 24, overflow: 'hidden' },
  progressFill:{ height: '100%', borderRadius: 3 },
  group:       { borderRadius: 16, borderWidth: 1, overflow: 'hidden', marginBottom: 18 },
  row:         { flexDirection: 'row', alignItems: 'center', padding: 14, borderBottomWidth: 1, gap: 12 },
  rowIco:      { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  rowBody:     { flex: 1 },
  rowLabel:    { fontSize: 14, fontWeight: '500', marginBottom: 2 },
  rowDesc:     { fontSize: 11 },
  grantedBadge:{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  grantedTxt:  { fontSize: 11, fontWeight: '600' },
  enableBtn:   { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  enableBtnTxt:{ fontSize: 12, fontWeight: '600', color: '#FFFFFF' },
  warningCard: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 13, padding: 14, gap: 10, borderWidth: 1, marginBottom: 14 },
  warningTxt:  { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '500' },
  successCard: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 13, padding: 14, gap: 10, borderWidth: 1, marginBottom: 14 },
  successTxt:  { flex: 1, fontSize: 12, lineHeight: 18, fontWeight: '500' },
  settingsBtn: { flexDirection: 'row', alignItems: 'center', borderRadius: 13, padding: 15, borderWidth: 1, gap: 12 },
  settingsTxt: { flex: 1, fontSize: 14, fontWeight: '500' },
});