import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Switch, Dimensions, Platform, Animated, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useAIConfig } from '../../src/hooks/useAIConfig';

const { height } = Dimensions.get('window');
const isS = height < 700;

export default function PredictiveScreen() {
  const router = useRouter();
  const C = useColors();
  const { config, isLoading, updateConfig } = useAIConfig();
  const [scaleAnim] = [useRef(new Animated.Value(1)).current];

  const levels = [
    { level:0, label:'Baja',   color:C.GREEN,  bg:C.GREEN_LT, desc:'Solo amenazas evidentes' },
    { level:1, label:'Media',  color:C.AMBER,  bg:C.AMBER_LT, desc:'Balance óptimo' },
    { level:2, label:'Alta',   color:C.RED,    bg:C.RED_LT,   desc:'Protección agresiva' },
    { level:3, label:'Máxima', color:'#6B21A8',bg:'#F3E8FF',  desc:'Bloquea todo sospechoso' },
  ];
  const current = levels[config.sensitivity] ?? levels[2];

  const changeSensitivity = (level: number) => {
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 80, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
    ]).start();
    updateConfig({ sensitivity: level });
  };

  const toggle = (key: 'autoBlock'|'deepfakeDetection'|'realtimeAnalysis', val: boolean) => {
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateConfig({ [key]: val });
  };

  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.06, shadowRadius:10, elevation:2 };

  if (isLoading) return (
    <View style={[s.root,{backgroundColor:C.BG,justifyContent:'center',alignItems:'center'}]}>
      <ActivityIndicator color={C.GREEN}/>
    </View>
  );

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
          <View style={s.header}>
            <Pressable onPress={() => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
              style={({ pressed }) => [s.back, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.6 }]}>
              <Ionicons name="arrow-back" size={22} color={C.TEXT1} />
            </Pressable>
            <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Análisis IA</Text>
            <View style={{ width: 40 }} />
          </View>

          <Animated.View style={[s.card, { backgroundColor: C.SURFACE, borderColor: C.BORDER, transform: [{ scale: scaleAnim }] }, sh]}>
            <View style={s.cardTop}>
              <Text style={[s.cardTitle, { color: C.TEXT1 }]}>Sensibilidad</Text>
              <View style={[s.badge, { backgroundColor: current.bg, borderColor: current.color+'30' }]}>
                <View style={[s.badgeDot, { backgroundColor: current.color }]} />
                <Text style={[s.badgeTxt, { color: current.color }]}>{current.label}</Text>
              </View>
            </View>
            <Text style={[s.desc, { color: C.TEXT2 }]}>{current.desc}</Text>
            <View style={s.slider}>
              {levels.map(level => (
                <Pressable key={level.level}
                  style={({ pressed }) => [s.sliderDot, { backgroundColor: C.SURFACE2 },
                    config.sensitivity >= level.level && { backgroundColor: level.color, width:22, height:22, borderRadius:11 },
                    pressed && { transform: [{ scale: 1.15 }] }]}
                  onPress={() => changeSensitivity(level.level)}>
                  {config.sensitivity === level.level && <View style={s.sliderInner} />}
                </Pressable>
              ))}
            </View>
            <View style={s.sliderLabels}>
              <Text style={[s.sliderLabel, { color: C.TEXT3 }]}>Baja</Text>
              <Text style={[s.sliderLabel, { color: C.TEXT3 }]}>Máxima</Text>
            </View>
            <View style={[s.progressBg, { backgroundColor: C.SURFACE2 }]}>
              <View style={[s.progressFill, { width: `${(config.sensitivity/3)*100}%` as any, backgroundColor: current.color }]} />
            </View>
          </Animated.View>

          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Características</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            {[
              { key:'autoBlock'         as const, icon:'shield-checkmark-outline' as const, iconBg:C.RED_LT,   iconColor:C.RED,   title:'Bloqueo automático', desc:'Sin intervención manual' },
              { key:'deepfakeDetection' as const, icon:'eye-outline'              as const, iconBg:C.INFO_LT,  iconColor:C.INFO,  title:'Detección deepfake', desc:'Voz sintética' },
              { key:'realtimeAnalysis'  as const, icon:'flash-outline'            as const, iconBg:C.AMBER_LT, iconColor:C.AMBER, title:'Tiempo real',        desc:'Durante llamada' },
            ].map((item, i) => (
              <View key={item.key} style={[s.item, { borderBottomColor: C.BORDER }, i===2 && { borderBottomWidth:0 }]}>
                <View style={[s.itemIco, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={18} color={item.iconColor} />
                </View>
                <View style={s.itemContent}>
                  <Text style={[s.itemTitle, { color: C.TEXT1 }]}>{item.title}</Text>
                  <Text style={[s.itemDesc, { color: C.TEXT3 }]}>{item.desc}</Text>
                </View>
                <Switch value={config[item.key] as boolean}
                  onValueChange={val => toggle(item.key, val)}
                  trackColor={{ false: C.SURFACE2, true: C.GREEN+'55' }}
                  thumbColor={config[item.key] ? C.GREEN : '#FFFFFF'} ios_backgroundColor={C.SURFACE2} />
              </View>
            ))}
          </View>
          <Text style={[s.info, { color: C.TEXT3 }]}>Mayor sensibilidad puede generar más falsos positivos pero ofrece máxima protección.</Text>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1}, scroll:{paddingTop:Platform.OS==='ios'?(isS?52:62):52,paddingHorizontal:20,paddingBottom:40},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:isS?22:28},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  headerTitle:{fontSize:isS?18:20,fontWeight:'500'},
  card:{borderRadius:16,padding:isS?16:20,marginBottom:isS?22:28,borderWidth:1},
  cardTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8},
  cardTitle:{fontSize:16,fontWeight:'500'},
  badge:{flexDirection:'row',alignItems:'center',paddingHorizontal:10,paddingVertical:5,borderRadius:8,gap:6,borderWidth:1},
  badgeDot:{width:6,height:6,borderRadius:3}, badgeTxt:{fontSize:12,fontWeight:'600'},
  desc:{fontSize:13,marginBottom:22},
  slider:{flexDirection:'row',justifyContent:'space-between',marginBottom:8,paddingHorizontal:4},
  sliderDot:{width:16,height:16,borderRadius:8,alignItems:'center',justifyContent:'center'},
  sliderInner:{width:7,height:7,borderRadius:4,backgroundColor:'#FFFFFF'},
  sliderLabels:{flexDirection:'row',justifyContent:'space-between',marginBottom:14},
  sliderLabel:{fontSize:11},
  progressBg:{height:4,borderRadius:2,overflow:'hidden'}, progressFill:{height:'100%',borderRadius:2},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:10},
  group:{borderRadius:16,marginBottom:isS?22:28,borderWidth:1,overflow:'hidden'},
  item:{flexDirection:'row',alignItems:'center',padding:14,borderBottomWidth:1,gap:12},
  itemIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  itemContent:{flex:1}, itemTitle:{fontSize:14,fontWeight:'500',marginBottom:2}, itemDesc:{fontSize:11},
  info:{fontSize:12,lineHeight:18,textAlign:'center'},
});