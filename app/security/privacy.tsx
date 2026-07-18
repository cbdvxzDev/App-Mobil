import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Switch, Platform, Alert, Linking } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Contacts from 'expo-contacts';
import { Camera } from 'expo-camera';
import { Audio } from 'expo-av';
import { useColors } from '../../src/hooks/useColors';

type PermStatus = 'granted' | 'denied' | 'undetermined';

export default function PrivacyScreen() {
  const router = useRouter();
  const C = useColors();
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.04, shadowRadius:8, elevation:1 };

  const [contacts, setContacts] = useState<PermStatus>('undetermined');
  const [camera, setCamera]     = useState<PermStatus>('undetermined');
  const [mic, setMic]           = useState<PermStatus>('undetermined');

  // Read real permission status on mount
  useEffect(() => {
    Contacts.getPermissionsAsync().then(r => setContacts(r.status as PermStatus));
    Camera.getCameraPermissionsAsync().then(r => setCamera(r.status as PermStatus));
    Audio.getPermissionsAsync().then(r => setMic(r.status as PermStatus));
  }, []);

  const requestPerm = async (type: 'contacts' | 'camera' | 'mic') => {
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (type === 'contacts') {
      const r = await Contacts.requestPermissionsAsync();
      if (r.status === 'denied') return goToSettings('Contactos');
      setContacts(r.status as PermStatus);
    } else if (type === 'camera') {
      const r = await Camera.requestCameraPermissionsAsync();
      if (r.status === 'denied') return goToSettings('Cámara');
      setCamera(r.status as PermStatus);
    } else if (type === 'mic') {
      const r = await Audio.requestPermissionsAsync();
      if (r.status === 'denied') return goToSettings('Micrófono');
      setMic(r.status as PermStatus);
    }
  };

  const goToSettings = (name: string) => {
    Alert.alert(
      `Permiso de ${name}`,
      `Este permiso fue denegado. Ve a Ajustes del sistema para activarlo manualmente.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Abrir Ajustes', onPress: () => Linking.openSettings() },
      ]
    );
  };

  const permColor = (s: PermStatus) => s === 'granted' ? C.GREEN : s === 'denied' ? C.RED : C.TEXT3;
  const permBg    = (s: PermStatus) => s === 'granted' ? C.GREEN_LT : s === 'denied' ? C.RED_LT : C.SURFACE2;
  const permLabel = (s: PermStatus) => s === 'granted' ? 'Activo' : s === 'denied' ? 'Denegado' : 'Sin definir';
  const permIcon  = (s: PermStatus): any => s === 'granted' ? 'checkmark-circle' : s === 'denied' ? 'close-circle' : 'ellipse-outline';

  const perms = [
    { key: 'contacts' as const, icon: 'people-outline' as const,   iconBg: C.INFO_LT,  iconColor: C.INFO,  title: 'Contactos',  desc: 'Identificar quién llama',   status: contacts },
    { key: 'camera'   as const, icon: 'camera-outline' as const,   iconBg: C.AMBER_LT, iconColor: C.AMBER, title: 'Cámara',     desc: 'Escanear QR y enlaces',    status: camera   },
    { key: 'mic'      as const, icon: 'mic-outline' as const,      iconBg: C.RED_LT,   iconColor: C.RED,   title: 'Micrófono',  desc: 'Detectar voces sintéticas', status: mic      },
  ];

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>
        <View style={s.header}>
          <Pressable onPress={() => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
            style={({ pressed }) => [s.back, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.6 }]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1} />
          </Pressable>
          <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Privacidad</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Permisos del dispositivo</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            {perms.map((p, i) => (
              <Pressable key={p.key}
                onPress={() => requestPerm(p.key)}
                style={({ pressed }) => [s.item, { borderBottomColor: C.BORDER }, i === perms.length-1 && { borderBottomWidth:0 }, pressed && { backgroundColor: C.SURFACE2 }]}>
                <View style={[s.ico, { backgroundColor: p.iconBg }]}>
                  <Ionicons name={p.icon} size={18} color={p.iconColor} />
                </View>
                <View style={s.itemContent}>
                  <Text style={[s.itemTitle, { color: C.TEXT1 }]}>{p.title}</Text>
                  <Text style={[s.itemDesc, { color: C.TEXT3 }]}>{p.desc}</Text>
                </View>
                <View style={[s.statusPill, { backgroundColor: permBg(p.status) }]}>
                  <Ionicons name={permIcon(p.status)} size={13} color={permColor(p.status)} />
                  <Text style={[s.statusTxt, { color: permColor(p.status) }]}>{permLabel(p.status)}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Datos y privacidad</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            {[
              { icon: 'server-outline'      as const, title: 'Datos en la nube',    desc: 'Tus datos se cifran en Firebase'      },
              { icon: 'eye-off-outline'     as const, title: 'Sin publicidad',       desc: 'GiborSec no vende tus datos'          },
              { icon: 'document-text-outline'as const,title: 'Política de privacidad',desc: 'Ver política completa'              },
            ].map((item, i) => (
              <Pressable key={item.title}
                onPress={() => { if(item.title.includes('política')) router.push('/support/termino-legal' as any); }}
                style={({ pressed }) => [s.item, { borderBottomColor: C.BORDER }, i===2 && { borderBottomWidth:0 }, pressed && { backgroundColor: C.SURFACE2 }]}>
                <View style={[s.ico, { backgroundColor: C.SURFACE2 }]}>
                  <Ionicons name={item.icon} size={18} color={C.TEXT2} />
                </View>
                <View style={s.itemContent}>
                  <Text style={[s.itemTitle, { color: C.TEXT1 }]}>{item.title}</Text>
                  <Text style={[s.itemDesc, { color: C.TEXT3 }]}>{item.desc}</Text>
                </View>
                {item.title.includes('política') && <Ionicons name="chevron-forward" size={16} color={C.TEXT3} />}
              </Pressable>
            ))}
          </View>

          <Text style={[s.hint, { color: C.TEXT3 }]}>
            Toca cualquier permiso para activarlo o ir a Ajustes del sistema si fue denegado.
          </Text>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root: { flex:1 },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingTop: Platform.OS==='ios'?62:52, paddingBottom:18, paddingHorizontal:20 },
  back: { width:40, height:40, borderRadius:12, alignItems:'center', justifyContent:'center', borderWidth:1 },
  headerTitle: { fontSize:17, fontWeight:'500' },
  scroll: { paddingHorizontal:20, paddingBottom:40 },
  secLbl: { fontSize:11, fontWeight:'500', letterSpacing:0.8, textTransform:'uppercase', marginBottom:10, marginTop:4 },
  group: { borderRadius:16, marginBottom:24, borderWidth:1, overflow:'hidden' },
  item: { flexDirection:'row', alignItems:'center', padding:14, borderBottomWidth:1, gap:12 },
  ico: { width:34, height:34, borderRadius:9, alignItems:'center', justifyContent:'center', flexShrink:0 },
  itemContent: { flex:1 },
  itemTitle: { fontSize:14, fontWeight:'500', marginBottom:2 },
  itemDesc: { fontSize:11 },
  statusPill: { flexDirection:'row', alignItems:'center', gap:4, paddingHorizontal:8, paddingVertical:4, borderRadius:8 },
  statusTxt: { fontSize:11, fontWeight:'500' },
  hint: { fontSize:12, lineHeight:18, textAlign:'center' },
});