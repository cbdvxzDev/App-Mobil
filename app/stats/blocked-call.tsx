import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useStats } from '../../src/contexts/StatsContext';
import { useCalls } from '../../src/hooks/useCalls';
import { Timestamp } from 'firebase/firestore';

export default function BlockedCallDetailScreen() {
  const router = useRouter();
  const C = useColors();
  const { blocked, deepfakes } = useStats();
  const { calls, isLoading } = useCalls(50);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};
  const blockedCalls = calls.filter(c => c.category === 'Bloqueado');

  const fmt = (ts?: Timestamp) => {
    if (!ts) return '—';
    const d = ts.toDate();
    const diff = Math.floor((Date.now()-d.getTime())/86400000);
    const time = d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
    if (diff===0) return `Hoy, ${time}`;
    if (diff===1) return `Ayer, ${time}`;
    return `Hace ${diff}d, ${time}`;
  };

  const reason = (score: number) =>
    score>0.8 ? 'Voz sintética detectada' : score>0.5 ? 'Deepfake detectado' : 'Patrón sospechoso';

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}
            onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Llamadas bloqueadas</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

          <View style={[s.summary,{backgroundColor:C.RED_LT,borderColor:C.RED+'30'},...[sh]]}>
            <View style={[s.summaryIco,{backgroundColor:C.RED_LT}]}>
              <Ionicons name="shield-checkmark" size={36} color={C.RED}/>
            </View>
            <Text style={[s.summaryNum,{color:C.RED}]}>{blocked}</Text>
            <Text style={[s.summaryLabel,{color:C.TEXT1}]}>Amenazas bloqueadas</Text>
            <Text style={[s.summaryDesc,{color:C.TEXT3}]}>La IA te protegió automáticamente</Text>
          </View>

          <View style={s.grid}>
            {[
              {icon:'eye-off-outline' as const, color:C.RED,   bg:C.RED_LT,   num:String(deepfakes), label:'Deepfakes'},
              {icon:'ban-outline'     as const, color:C.AMBER, bg:C.AMBER_LT, num:String(Math.max(0,blocked-deepfakes)), label:'Reportadas'},
            ].map((st,i)=>(
              <View key={i} style={[s.statCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
                <View style={[s.statIco,{backgroundColor:st.bg}]}>
                  <Ionicons name={st.icon} size={20} color={st.color}/>
                </View>
                <Text style={[s.statNum,{color:st.color}]}>{st.num}</Text>
                <Text style={[s.statLabel,{color:C.TEXT3}]}>{st.label}</Text>
              </View>
            ))}
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Historial</Text>
          {isLoading
            ? <ActivityIndicator color={C.RED} style={{marginTop:20}}/>
            : blockedCalls.length===0
              ? <View style={s.emptyWrap}><Ionicons name="shield-checkmark-outline" size={36} color={C.TEXT3}/><Text style={[s.emptyTxt,{color:C.TEXT3}]}>Sin bloqueos registrados</Text></View>
              : blockedCalls.map(call=>(
                <Pressable key={call.id}
                  style={({pressed})=>[s.card,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.75}]}
                  onPress={()=>{
                    if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({pathname:'/stats/call-detail',params:{number:call.phoneNumber,time:fmt(call.date),status:'blocked',result:'Bloqueada',confidence:Math.round(call.aiScore).toString()}});
                  }}>
                  <View style={[s.cardIco,{backgroundColor:C.RED_LT}]}>
                    <Ionicons name="close-circle" size={22} color={C.RED}/>
                  </View>
                  <View style={s.cardContent}>
                    <Text style={[s.cardNumber,{color:C.TEXT1}]}>{call.phoneNumber}</Text>
                    <Text style={[s.cardReason,{color:C.RED}]}>{reason(call.syntheticVoiceScore)}</Text>
                    <View style={s.cardFoot}>
                      <Text style={[s.cardTime,{color:C.TEXT3}]}>{fmt(call.date)}</Text>
                      <View style={[s.conf,{backgroundColor:C.GREEN_LT}]}>
                        <Ionicons name="shield-checkmark" size={11} color={C.GREEN}/>
                        <Text style={[s.confTxt,{color:C.GREEN}]}>{Math.round(call.aiScore)}%</Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={C.TEXT3}/>
                </Pressable>
              ))
          }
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
  content:{paddingHorizontal:20,paddingBottom:40},
  summary:{borderRadius:20,padding:24,alignItems:'center',marginBottom:16,borderWidth:1},
  summaryIco:{width:64,height:64,borderRadius:32,alignItems:'center',justifyContent:'center',marginBottom:12},
  summaryNum:{fontSize:44,fontWeight:'500',letterSpacing:-1,marginBottom:4},
  summaryLabel:{fontSize:15,fontWeight:'500',marginBottom:2},
  summaryDesc:{fontSize:12,textAlign:'center'},
  grid:{flexDirection:'row',gap:12,marginBottom:20},
  statCard:{flex:1,borderRadius:14,padding:18,alignItems:'center',borderWidth:1,gap:8},
  statIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'},
  statNum:{fontSize:24,fontWeight:'500'},statLabel:{fontSize:12},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  card:{flexDirection:'row',alignItems:'center',borderRadius:13,padding:14,marginBottom:9,borderWidth:1},
  cardIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',marginRight:12},
  cardContent:{flex:1},
  cardNumber:{fontSize:14,fontWeight:'500',marginBottom:2},
  cardReason:{fontSize:12,fontWeight:'500',marginBottom:4},
  cardFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  cardTime:{fontSize:11},
  conf:{flexDirection:'row',alignItems:'center',gap:4,paddingHorizontal:7,paddingVertical:3,borderRadius:8},
  confTxt:{fontSize:11,fontWeight:'500'},
  emptyWrap:{alignItems:'center',paddingTop:40,gap:12},
  emptyTxt:{fontSize:14},
});