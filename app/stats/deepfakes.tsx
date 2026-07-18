import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useStats } from '../../src/contexts/StatsContext';
import { useCalls } from '../../src/hooks/useCalls';
import { Timestamp } from 'firebase/firestore';

export default function DeepfakeCallsScreen() {
  const router = useRouter();
  const C = useColors();
  const { deepfakes, isLoading: statsLoading } = useStats();
  const { calls, isLoading: callsLoading } = useCalls(50);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  const deepfakeCalls = calls.filter(c => c.syntheticVoiceScore > 0.5);

  const formatDate = (ts?: Timestamp) => {
    if (!ts) return '—';
    const d = ts.toDate();
    const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
    const time = d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    if (diff === 0) return `Hoy, ${time}`;
    if (diff === 1) return `Ayer, ${time}`;
    return `Hace ${diff} días, ${time}`;
  };

  const typeFromScore = (score: number) => {
    if (score > 0.9) return 'Voz clonada';
    if (score > 0.7) return 'Voz sintética';
    return 'Voz modificada';
  };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}
            onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Deepfakes detectados</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={[s.summaryCard,{backgroundColor:C.AMBER_LT,borderColor:C.AMBER+'30'},...[sh]]}>
            <View style={[s.summaryIco,{backgroundColor:C.AMBER_LT}]}>
              <Ionicons name="eye-off" size={40} color={C.AMBER}/>
            </View>
            <Text style={[s.summaryNum,{color:C.AMBER}]}>{statsLoading ? '—' : deepfakes}</Text>
            <Text style={[s.summaryLabel,{color:C.TEXT1}]}>Deepfakes bloqueados</Text>
            <Text style={[s.summaryDesc,{color:C.TEXT3}]}>IA detectó voces sintéticas o clonadas</Text>
          </View>

          <View style={[s.warningCard,{backgroundColor:C.SURFACE,borderColor:C.AMBER+'30'},...[sh]]}>
            <View style={[s.wIco,{backgroundColor:C.AMBER_LT}]}>
              <Ionicons name="warning" size={18} color={C.AMBER}/>
            </View>
            <View style={{flex:1}}>
              <Text style={[s.wTitle,{color:C.AMBER}]}>¿Qué es un deepfake?</Text>
              <Text style={[s.wTxt,{color:C.TEXT2}]}>Voces generadas o clonadas con IA para engañar. GiborSec las detecta en tiempo real.</Text>
            </View>
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Detecciones recientes</Text>

          {callsLoading ? (
            <ActivityIndicator color={C.AMBER} style={{marginVertical:20}}/>
          ) : deepfakeCalls.length === 0 ? (
            <View style={[s.emptyCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER}]}>
              <Ionicons name="eye-outline" size={32} color={C.TEXT3}/>
              <Text style={[s.emptyTxt,{color:C.TEXT3}]}>Sin deepfakes detectados aún</Text>
            </View>
          ) : deepfakeCalls.map(call => (
            <Pressable key={call.id} style={({pressed})=>[s.callCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.75}]}
              onPress={()=>{
                if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({pathname:'/stats/call-detail',params:{number:call.phoneNumber,time:formatDate(call.date),status:'blocked',result:'Deepfake Bloqueado',confidence:Math.round(call.syntheticVoiceScore*100).toString()}});
              }}>
              <View style={[s.callIco,{backgroundColor:C.AMBER_LT}]}>
                <Ionicons name="eye-off" size={20} color={C.AMBER}/>
              </View>
              <View style={s.callContent}>
                <Text style={[s.callNumber,{color:C.TEXT1}]}>{call.phoneNumber}</Text>
                <Text style={[s.callType,{color:C.AMBER}]}>{typeFromScore(call.syntheticVoiceScore)}</Text>
                <View style={s.callFoot}>
                  <Text style={[s.callTime,{color:C.TEXT3}]}>{formatDate(call.date)}</Text>
                  <View style={[s.confBadge,{backgroundColor:C.GREEN_LT}]}>
                    <Text style={[s.confTxt,{color:C.GREEN}]}>{Math.round(call.syntheticVoiceScore*100)}%</Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={16} color={C.TEXT3}/>
            </Pressable>
          ))}

          <View style={[s.infoCard,{backgroundColor:C.GREEN_LT,borderColor:C.GREEN+'30'}]}>
            <Ionicons name="shield-checkmark" size={17} color={C.GREEN}/>
            <Text style={[s.infoTxt,{color:C.TEXT2}]}>Todas estas llamadas fueron bloqueadas automáticamente antes de que pudieras contestar.</Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:18,paddingHorizontal:20},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  headerTitle:{fontSize:17,fontWeight:'500'},content:{paddingHorizontal:20,paddingBottom:40},
  summaryCard:{borderRadius:20,padding:28,alignItems:'center',marginBottom:16,borderWidth:1},
  summaryIco:{width:72,height:72,borderRadius:36,alignItems:'center',justifyContent:'center',marginBottom:14},
  summaryNum:{fontSize:48,fontWeight:'500',letterSpacing:-1,marginBottom:6},
  summaryLabel:{fontSize:16,fontWeight:'500',marginBottom:4},summaryDesc:{fontSize:13,textAlign:'center'},
  warningCard:{flexDirection:'row',borderRadius:14,padding:16,marginBottom:24,borderWidth:1,gap:12},
  wIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  wTitle:{fontSize:13,fontWeight:'500',marginBottom:4},wTxt:{fontSize:12,lineHeight:18},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  callCard:{flexDirection:'row',alignItems:'center',borderRadius:13,padding:14,marginBottom:9,borderWidth:1},
  callIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',marginRight:12},
  callContent:{flex:1},callNumber:{fontSize:14,fontWeight:'500',marginBottom:2},
  callType:{fontSize:12,fontWeight:'500',marginBottom:4},
  callFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},callTime:{fontSize:11},
  confBadge:{paddingHorizontal:8,paddingVertical:3,borderRadius:8},confTxt:{fontSize:11,fontWeight:'500'},
  infoCard:{flexDirection:'row',alignItems:'center',borderRadius:12,padding:14,gap:12,borderWidth:1},
  infoTxt:{flex:1,fontSize:12,lineHeight:18},
  emptyCard:{borderRadius:14,padding:32,alignItems:'center',borderWidth:1,gap:10},
  emptyTxt:{fontSize:13},
});