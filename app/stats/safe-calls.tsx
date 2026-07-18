import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useStats } from '../../src/contexts/StatsContext';
import { useCalls } from '../../src/hooks/useCalls';
import { Timestamp } from 'firebase/firestore';

export default function SafeCallsScreen() {
  const router = useRouter();
  const C = useColors();
  const { safe } = useStats();
  const { calls, isLoading } = useCalls(50);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};
  const safeCalls = calls.filter(c => c.category === 'Seguro');

  const fmt = (ts?: Timestamp) => {
    if (!ts) return '—';
    const d = ts.toDate();
    const diff = Math.floor((Date.now()-d.getTime())/86400000);
    const time = d.toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'});
    if (diff===0) return `Hoy, ${time}`;
    if (diff===1) return `Ayer, ${time}`;
    return `Hace ${diff}d, ${time}`;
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
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Llamadas seguras</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

          <View style={[s.summary,{backgroundColor:C.GREEN_LT,borderColor:C.GREEN+'30'},...[sh]]}>
            <View style={[s.summaryIco,{backgroundColor:C.GREEN_LT}]}>
              <Ionicons name="checkmark-circle" size={36} color={C.GREEN}/>
            </View>
            <Text style={[s.summaryNum,{color:C.GREEN}]}>{safe}</Text>
            <Text style={[s.summaryLabel,{color:C.TEXT1}]}>Llamadas verificadas seguras</Text>
            <Text style={[s.summaryDesc,{color:C.TEXT3}]}>Autenticadas por IA · sin amenazas</Text>
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Historial reciente</Text>
          {isLoading
            ? <ActivityIndicator color={C.GREEN} style={{marginTop:20}}/>
            : safeCalls.length===0
              ? <View style={s.emptyWrap}><Ionicons name="call-outline" size={36} color={C.TEXT3}/><Text style={[s.emptyTxt,{color:C.TEXT3}]}>Sin llamadas seguras aún</Text></View>
              : safeCalls.map(call=>(
                <Pressable key={call.id}
                  style={({pressed})=>[s.card,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.75}]}
                  onPress={()=>{
                    if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    router.push({pathname:'/stats/call-detail',params:{number:call.phoneNumber,time:fmt(call.date),status:'safe',result:'Segura'}});
                  }}>
                  <View style={[s.cardIco,{backgroundColor:C.GREEN_LT}]}>
                    <Ionicons name="checkmark-circle" size={20} color={C.GREEN}/>
                  </View>
                  <View style={s.cardContent}>
                    <Text style={[s.cardNumber,{color:C.TEXT1}]}>{call.phoneNumber}</Text>
                    <Text style={[s.cardTime,{color:C.TEXT3}]}>{fmt(call.date)}</Text>
                    {call.durationSeconds>0 && (
                      <Text style={[s.dur,{color:C.TEXT3}]}>
                        {Math.floor(call.durationSeconds/60)}m {call.durationSeconds%60}s
                      </Text>
                    )}
                  </View>
                  <View style={[s.verBadge,{backgroundColor:C.GREEN_LT}]}>
                    <Ionicons name="shield-checkmark" size={11} color={C.GREEN}/>
                    <Text style={[s.verTxt,{color:C.GREEN}]}>Verificado</Text>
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
  summary:{borderRadius:20,padding:24,alignItems:'center',marginBottom:20,borderWidth:1},
  summaryIco:{width:64,height:64,borderRadius:32,alignItems:'center',justifyContent:'center',marginBottom:12},
  summaryNum:{fontSize:44,fontWeight:'500',letterSpacing:-1,marginBottom:4},
  summaryLabel:{fontSize:15,fontWeight:'500',marginBottom:2},
  summaryDesc:{fontSize:12,textAlign:'center'},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  card:{flexDirection:'row',alignItems:'center',borderRadius:13,padding:14,marginBottom:9,borderWidth:1},
  cardIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',marginRight:12},
  cardContent:{flex:1},
  cardNumber:{fontSize:14,fontWeight:'500',marginBottom:2},
  cardTime:{fontSize:11},dur:{fontSize:11,marginTop:1},
  verBadge:{flexDirection:'row',alignItems:'center',gap:3,paddingHorizontal:6,paddingVertical:2,borderRadius:8,marginRight:6},
  verTxt:{fontSize:10,fontWeight:'600'},
  emptyWrap:{alignItems:'center',paddingTop:40,gap:12},
  emptyTxt:{fontSize:14},
});