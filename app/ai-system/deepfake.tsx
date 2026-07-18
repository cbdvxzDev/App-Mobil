import React from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Switch, Dimensions, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useAIConfig } from '../../src/hooks/useAIConfig';
import { useStats } from '../../src/contexts/StatsContext';

const { height } = Dimensions.get('window');
const isS = height < 700;

export default function DeepfakeScreen() {
  const router = useRouter();
  const C = useColors();
  const { config, isLoading, updateConfig } = useAIConfig();
  const { deepfakes, blocked } = useStats() as any;
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.06, shadowRadius:10, elevation:2 };

  const toggle = (key: 'voiceDetection'|'videoDetection'|'realtimeAnalysis', val: boolean) => {
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateConfig({ [key]: val });
  };

  const isActive = config.voiceDetection || config.videoDetection;

  if (isLoading) return (
    <View style={[s.root, { backgroundColor: C.BG, justifyContent:'center', alignItems:'center' }]}>
      <ActivityIndicator color={C.GREEN} />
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
            <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Detección Deepfake</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={[s.statusCard, { backgroundColor: C.SURFACE, borderColor: isActive ? C.GREEN+'40' : C.BORDER }, sh]}>
            <View style={s.statusRow}>
              <View style={s.statusPill}>
                <View style={[s.dot, { backgroundColor: isActive ? C.GREEN : C.TEXT3 }]} />
                <Text style={[s.statusTxt, { color: isActive ? C.GREEN : C.TEXT3 }]}>
                  {isActive ? 'Activo' : 'Inactivo'}
                </Text>
              </View>
              <Ionicons name="shield-checkmark" size={26} color={isActive ? C.GREEN : C.TEXT3} />
            </View>
            <Text style={[s.statusDesc, { color: C.TEXT2 }]}>
              {isActive ? 'Analizando voz y video en tiempo real' : 'Activa la detección para protegerte'}
            </Text>
          </View>

          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Detección</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            {[
              { key:'voiceDetection'   as const, icon:'mic-outline'      as const, iconBg:C.RED_LT,   iconColor:C.RED,   title:'Voz sintética',    desc:'Clonación de voz'   },
              { key:'videoDetection'   as const, icon:'videocam-outline' as const, iconBg:C.INFO_LT,  iconColor:C.INFO,  title:'Video manipulado',  desc:'Video deepfake'     },
              { key:'realtimeAnalysis' as const, icon:'flash-outline'    as const, iconBg:C.AMBER_LT, iconColor:C.AMBER, title:'Análisis en vivo',  desc:'Durante llamada'    },
            ].map((item, i) => (
              <View key={item.key} style={[s.item, { borderBottomColor: C.BORDER }, i===2 && { borderBottomWidth:0 }]}>
                <View style={[s.itemIco, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={18} color={item.iconColor} />
                </View>
                <View style={s.itemContent}>
                  <Text style={[s.itemTitle, { color: C.TEXT1 }]}>{item.title}</Text>
                  <Text style={[s.itemDesc, { color: C.TEXT3 }]}>{item.desc}</Text>
                </View>
                <Switch
                  value={config[item.key] as boolean}
                  onValueChange={val => toggle(item.key, val)}
                  trackColor={{ false: C.SURFACE2, true: C.GREEN+'55' }}
                  thumbColor={config[item.key] ? C.GREEN : '#FFFFFF'}
                  ios_backgroundColor={C.SURFACE2}
                />
              </View>
            ))}
          </View>

          <View style={[s.statsRow, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            <View style={s.stat}>
              <Text style={[s.statValue, { color: C.RED }]}>{deepfakes}</Text>
              <Text style={[s.statLabel, { color: C.TEXT3 }]}>Detectados</Text>
            </View>
            <View style={[s.statDiv, { backgroundColor: C.BORDER }]} />
            <View style={s.stat}>
              <Text style={[s.statValue, { color: C.GREEN }]}>{blocked > 0 ? Math.round((deepfakes/blocked)*100) : 0}%</Text>
              <Text style={[s.statLabel, { color: C.TEXT3 }]}>Del total</Text>
            </View>
          </View>

          <Text style={[s.info, { color: C.TEXT3 }]}>La IA analiza más de 50 indicadores para detectar manipulación de audio y video.</Text>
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
  statusCard:{borderRadius:16,padding:isS?16:20,marginBottom:isS?22:28,borderWidth:1},
  statusRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:10},
  statusPill:{flexDirection:'row',alignItems:'center',gap:7},
  dot:{width:8,height:8,borderRadius:4}, statusTxt:{fontSize:14,fontWeight:'500'}, statusDesc:{fontSize:13,lineHeight:19},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:10},
  group:{borderRadius:16,marginBottom:isS?22:28,borderWidth:1,overflow:'hidden'},
  item:{flexDirection:'row',alignItems:'center',padding:14,borderBottomWidth:1,gap:12},
  itemIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  itemContent:{flex:1}, itemTitle:{fontSize:14,fontWeight:'500',marginBottom:2}, itemDesc:{fontSize:11},
  statsRow:{flexDirection:'row',borderRadius:14,padding:isS?16:20,marginBottom:isS?18:24,borderWidth:1},
  stat:{flex:1,alignItems:'center'}, statDiv:{width:1},
  statValue:{fontSize:isS?24:28,fontWeight:'500',letterSpacing:-0.5,marginBottom:4}, statLabel:{fontSize:11},
  info:{fontSize:12,lineHeight:18,textAlign:'center'},
});