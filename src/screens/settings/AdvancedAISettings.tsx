import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Switch, ActivityIndicator, Platform, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../hooks/useColors';
import { useAIConfig } from '../../hooks/useAIConfig';

type ProtectionMode = 'HIGH_RISK' | 'BALANCED' | 'ALERT_ONLY';

const MODES: Record<ProtectionMode, { title: string; desc: string; icon: any; colorKey: string }> = {
  HIGH_RISK:  { title: 'Alto riesgo (máximo bloqueo)', desc: 'Bloquea cualquier amenaza moderada o alta (> 50%).', icon: 'nuclear-sharp',      colorKey: 'RED'   },
  BALANCED:   { title: 'Balanceado (recomendado)',      desc: 'Solo bloquea amenazas altas. Permite llamadas legítimas.', icon: 'scale-outline',  colorKey: 'AMBER' },
  ALERT_ONLY: { title: 'Solo alerta (mínimo bloqueo)', desc: 'Nunca bloquea automáticamente, solo notifica.', icon: 'notifications-outline', colorKey: 'GREEN' },
};

const AdvancedAISettings = () => {
  const router = useRouter();
  const C = useColors();
  const { config, isLoading, updateConfig } = useAIConfig();
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.04, shadowRadius:8, elevation:1 };

  // Map sensitivity (0-3) to slider (0-100)
  const sliderValue = (config.sensitivity / 3) * 100;
  const mode: ProtectionMode = config.sensitivity >= 3 ? 'HIGH_RISK' : config.sensitivity >= 1 ? 'BALANCED' : 'ALERT_ONLY';
  const currentMode = MODES[mode];
  const modeColor = (C as any)[currentMode.colorKey];

  const handleSave = async () => {
    if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Guardado', 'Configuración de IA avanzada aplicada correctamente.');
    router.back();
  };

  if (isLoading) return (
    <View style={[s.root, { backgroundColor: C.BG, justifyContent:'center', alignItems:'center' }]}>
      <ActivityIndicator color={C.GREEN} />
    </View>
  );

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <View style={s.header}>
        <Pressable onPress={() => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
          style={({ pressed }) => [s.back, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.6 }]}>
          <Ionicons name="arrow-back" size={22} color={C.TEXT1} />
        </Pressable>
        <Text style={[s.title, { color: C.TEXT1 }]}>IA Avanzada</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Sensibilidad con slider */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Sensibilidad de detección</Text>
        <View style={[s.card, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <View style={s.cardTop}>
            <Text style={[s.cardTitle, { color: C.TEXT1 }]}>Nivel actual</Text>
            <View style={[s.pill, { backgroundColor: (C as any)[currentMode.colorKey + '_LT'] ?? C.SURFACE2 }]}>
              <Ionicons name={currentMode.icon} size={13} color={modeColor} />
              <Text style={[s.pillTxt, { color: modeColor }]}>{currentMode.title.split(' (')[0]}</Text>
            </View>
          </View>
          <Text style={[s.cardDesc, { color: C.TEXT2 }]}>{currentMode.desc}</Text>
          <Slider
            style={{ width: '100%', height: 40 }}
            minimumValue={0}
            maximumValue={100}
            step={1}
            value={sliderValue}
            minimumTrackTintColor={modeColor}
            maximumTrackTintColor={C.SURFACE2}
            thumbTintColor={modeColor}
            onValueChange={(val) => {
              const newSensitivity = Math.round((val / 100) * 3);
              updateConfig({ sensitivity: newSensitivity });
            }}
          />
          <View style={s.sliderLabels}>
            <Text style={[s.sliderLabel, { color: C.TEXT3 }]}>Mínimo</Text>
            <Text style={[s.sliderLabel, { color: C.TEXT3 }]}>Máximo</Text>
          </View>
        </View>

        {/* Modo de protección */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Modo de protección</Text>
        <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          {(Object.entries(MODES) as [ProtectionMode, typeof MODES[ProtectionMode]][]).map(([key, m], i) => {
            const isSelected = mode === key;
            const color = (C as any)[m.colorKey];
            return (
              <Pressable key={key}
                onPress={() => {
                  if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  const s = key === 'HIGH_RISK' ? 3 : key === 'BALANCED' ? 2 : 0;
                  updateConfig({ sensitivity: s });
                }}
                style={({ pressed }) => [s2.modeItem, { borderBottomColor: C.BORDER }, i === 2 && { borderBottomWidth:0 }, pressed && { backgroundColor: C.SURFACE2 }]}>
                <View style={[s2.modeIco, { backgroundColor: isSelected ? (C as any)[m.colorKey+'_LT'] ?? C.SURFACE2 : C.SURFACE2 }]}>
                  <Ionicons name={m.icon} size={18} color={isSelected ? color : C.TEXT3} />
                </View>
                <View style={s2.modeContent}>
                  <Text style={[s2.modeTitle, { color: isSelected ? color : C.TEXT1 }]}>{m.title}</Text>
                  <Text style={[s2.modeDesc, { color: C.TEXT3 }]}>{m.desc}</Text>
                </View>
                {isSelected && <Ionicons name="checkmark-circle" size={20} color={color} />}
              </Pressable>
            );
          })}
        </View>

        {/* Análisis de voz */}
        <Text style={[s.secLbl, { color: C.TEXT3 }]}>Análisis</Text>
        <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
          <View style={[s2.modeItem, { borderBottomWidth:0 }]}>
            <View style={[s2.modeIco, { backgroundColor: C.INFO_LT }]}>
              <Ionicons name="mic-outline" size={18} color={C.INFO} />
            </View>
            <View style={s2.modeContent}>
              <Text style={[s2.modeTitle, { color: C.TEXT1 }]}>Análisis de voz</Text>
              <Text style={[s2.modeDesc, { color: C.TEXT3 }]}>Detectar deepfakes en tiempo real</Text>
            </View>
            <Switch
              value={config.voiceDetection}
              onValueChange={val => updateConfig({ voiceDetection: val })}
              trackColor={{ false: C.SURFACE2, true: C.GREEN+'55' }}
              thumbColor={config.voiceDetection ? C.GREEN : '#FFFFFF'}
              ios_backgroundColor={C.SURFACE2}
            />
          </View>
        </View>

        <Pressable onPress={handleSave}
          style={({ pressed }) => [s.saveBtn, { backgroundColor: C.GREEN }, pressed && { opacity: 0.88 }]}>
          <Ionicons name="checkmark" size={18} color="#fff" />
          <Text style={s.saveTxt}>Guardar configuración</Text>
        </Pressable>

      </ScrollView>
    </View>
  );
};

export default AdvancedAISettings;

const s = StyleSheet.create({
  root: { flex:1 },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingTop: Platform.OS==='ios'?62:52, paddingBottom:18, paddingHorizontal:20 },
  back: { width:40, height:40, borderRadius:12, alignItems:'center', justifyContent:'center', borderWidth:1 },
  title: { fontSize:17, fontWeight:'500' },
  scroll: { paddingHorizontal:20, paddingBottom:40 },
  secLbl: { fontSize:11, fontWeight:'500', letterSpacing:0.8, textTransform:'uppercase', marginBottom:10, marginTop:4 },
  card: { borderRadius:16, padding:18, marginBottom:24, borderWidth:1 },
  cardTop: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', marginBottom:8 },
  cardTitle: { fontSize:15, fontWeight:'500' },
  cardDesc: { fontSize:13, lineHeight:19, marginBottom:12 },
  pill: { flexDirection:'row', alignItems:'center', gap:5, paddingHorizontal:10, paddingVertical:5, borderRadius:10 },
  pillTxt: { fontSize:12, fontWeight:'500' },
  sliderLabels: { flexDirection:'row', justifyContent:'space-between' },
  sliderLabel: { fontSize:11 },
  group: { borderRadius:16, marginBottom:24, borderWidth:1, overflow:'hidden' },
  saveBtn: { flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8, borderRadius:14, paddingVertical:15 },
  saveTxt: { color:'#fff', fontSize:15, fontWeight:'500' },
});

const s2 = StyleSheet.create({
  modeItem: { flexDirection:'row', alignItems:'center', padding:14, borderBottomWidth:1, gap:12 },
  modeIco: { width:36, height:36, borderRadius:10, alignItems:'center', justifyContent:'center', flexShrink:0 },
  modeContent: { flex:1 },
  modeTitle: { fontSize:14, fontWeight:'500', marginBottom:2 },
  modeDesc: { fontSize:11 },
});