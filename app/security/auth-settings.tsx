import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Switch, Platform, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AuthSettingsScreen() {
  const router = useRouter();
  const C = useColors();
  const [biometric, setBiometric] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(false);

  React.useEffect(() => {
    // Check if biometrics are available on this device
    LocalAuthentication.hasHardwareAsync().then(has => {
      if (has) LocalAuthentication.isEnrolledAsync().then(enrolled => setBiometricAvailable(enrolled));
    });
    // Load saved preference
    AsyncStorage.getItem('GIBORSEC_BIOMETRIC').then(val => {
      if (val === 'true') setBiometric(true);
    });
  }, []);
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.04, shadowRadius:8, elevation:1 };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>
        <View style={s.header}>
          <Pressable onPress={() => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
            style={({ pressed }) => [s.back, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.6 }]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1} />
          </Pressable>
          <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Autenticación</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          <View style={s.statusRow}>
            <View style={[s.statusDot, { backgroundColor: biometric ? C.GREEN : C.TEXT3 }]} />
            <Text style={[s.statusTxt, { color: C.TEXT1 }]}>{biometric ? 'Protegido' : 'Sin protección adicional'}</Text>
          </View>
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Métodos</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            <Pressable onPress={async () => {
              if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if (!biometricAvailable) {
                Alert.alert('No disponible', 'Este dispositivo no tiene biometría configurada. Ve a Ajustes del sistema para activarla.');
                return;
              }
              if (!biometric) {
                // Verify identity first before enabling
                const result = await LocalAuthentication.authenticateAsync({
                  promptMessage: 'Confirma tu identidad para activar',
                  fallbackLabel: 'Usar código',
                });
                if (result.success) {
                  setBiometric(true);
                  await AsyncStorage.setItem('GIBORSEC_BIOMETRIC', 'true');
                }
              } else {
                setBiometric(false);
                await AsyncStorage.setItem('GIBORSEC_BIOMETRIC', 'false');
              }
            }} style={({ pressed }) => [s.item, { borderBottomColor: C.BORDER }, pressed && { backgroundColor: C.SURFACE2 }]}>
              <View style={[s.ico, { backgroundColor: biometric ? C.GREEN_LT : C.SURFACE2 }]}>
                <Ionicons name="finger-print" size={18} color={biometric ? C.GREEN : C.TEXT3} />
              </View>
              <View style={s.itemContent}>
                <Text style={[s.itemTitle, { color: C.TEXT1 }]}>Biometría</Text>
                <Text style={[s.itemDesc, { color: C.TEXT3 }]}>Huella / Face ID</Text>
              </View>
              <Ionicons name={biometric ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={biometric ? C.GREEN : C.TEXT3} />
            </Pressable>
            <Pressable onPress={() => Alert.alert('PIN','Configura un código de 4-6 dígitos')}
              style={({ pressed }) => [s.item, { borderBottomWidth:0, borderBottomColor: C.BORDER }, pressed && { backgroundColor: C.SURFACE2 }]}>
              <View style={[s.ico, { backgroundColor: C.AMBER_LT }]}>
                <Ionicons name="keypad-outline" size={18} color={C.AMBER} />
              </View>
              <View style={s.itemContent}>
                <Text style={[s.itemTitle, { color: C.TEXT1 }]}>Código PIN</Text>
                <Text style={[s.itemDesc, { color: C.TEXT3 }]}>4-6 dígitos</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={C.TEXT3} />
            </Pressable>
          </View>
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Configuración</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            <View style={[s.item, { borderBottomWidth:0, borderBottomColor: C.BORDER }]}>
              <View style={[s.ico, { backgroundColor: C.INFO_LT }]}>
                <Ionicons name="time-outline" size={18} color={C.INFO} />
              </View>
              <View style={s.itemContent}>
                <Text style={[s.itemTitle, { color: C.TEXT1 }]}>Bloqueo automático</Text>
                <Text style={[s.itemDesc, { color: C.TEXT3 }]}>Tras 5 min inactivo</Text>
              </View>
              <Switch value={autoLock} onValueChange={setAutoLock}
                trackColor={{ false: C.SURFACE2, true: C.GREEN+'55' }}
                thumbColor={autoLock ? C.GREEN : '#FFFFFF'} ios_backgroundColor={C.SURFACE2} />
            </View>
          </View>
          <Text style={[s.info, { color: C.TEXT3 }]}>Usa biometría + PIN para máxima seguridad.</Text>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:18,paddingHorizontal:20},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  headerTitle:{fontSize:17,fontWeight:'500'},
  scroll:{paddingHorizontal:20,paddingBottom:40},
  statusRow:{flexDirection:'row',alignItems:'center',gap:10,marginBottom:28},
  statusDot:{width:10,height:10,borderRadius:5}, statusTxt:{fontSize:15,fontWeight:'500'},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:10},
  group:{borderRadius:16,marginBottom:24,borderWidth:1,overflow:'hidden'},
  item:{flexDirection:'row',alignItems:'center',padding:14,borderBottomWidth:1,gap:12},
  ico:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  itemContent:{flex:1}, itemTitle:{fontSize:14,fontWeight:'500',marginBottom:2}, itemDesc:{fontSize:11},
  info:{fontSize:12,lineHeight:18,textAlign:'center'},
});