import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useStats } from '../../src/contexts/StatsContext';
import { useCalls } from '../../src/hooks/useCalls';
import { Timestamp } from 'firebase/firestore';

export default function AnalyzedCallsScreen() {
  const router = useRouter();
  const C = useColors();
  const { analyzed, blocked, deepfakes, safe, isLoading: statsLoading } = useStats();
  const { calls, isLoading: callsLoading } = useCalls(50);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  const getColor = (st: string) => st==='Seguro'?C.GREEN:st==='Bloqueado'?C.RED:C.AMBER;
  const getBg    = (st: string) => st==='Seguro'?C.GREEN_LT:st==='Bloqueado'?C.RED_LT:C.AMBER_LT;
  const getIcon  = (st: string): any => st==='Seguro'?'checkmark-circle':st==='Bloqueado'?'close-circle':'warning';

  const formatDate = (ts: Timestamp | undefined) => {
    if (!ts) return '—';
    const d = ts.toDate();
    const now = new Date();
    const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
    const time = d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    if (diff === 0) return `Hoy, ${time}`;
    if (diff === 1) return `Ayer, ${time}`;
    return `Hace ${diff} días, ${time}`;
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
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Llamadas analizadas</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={[s.summaryCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            <View style={[s.summaryIco,{backgroundColor:C.INFO_LT}]}>
              <Ionicons name="analytics" size={40} color={C.INFO}/>
            </View>
            <Text style={[s.summaryNum,{color:C.INFO}]}>{statsLoading ? '—' : analyzed}</Text>
            <Text style={[s.summaryLabel,{color:C.TEXT1}]}>Llamadas analizadas</Text>
            <Text style={[s.summaryDesc,{color:C.TEXT3}]}>Últimos 30 días</Text>
          </View>

          <View style={[s.breakdown,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              {icon:'checkmark-circle' as const, color:C.GREEN, bg:C.GREEN_LT, num: String(safe),     label:'Seguras'},
              {icon:'warning'          as const, color:C.AMBER, bg:C.AMBER_LT, num: String(deepfakes),label:'Sospechosas'},
              {icon:'close-circle'     as const, color:C.RED,   bg:C.RED_LT,   num: String(blocked),  label:'Bloqueadas'},
            ].map((item,i)=>(
              <React.Fragment key={i}>
                {i>0&&<View style={[s.breakDiv,{backgroundColor:C.BORDER}]}/>}
                <View style={s.breakItem}>
                  <View style={[s.breakIco,{backgroundColor:item.bg}]}>
                    <Ionicons name={item.icon} size={18} color={item.color}/>
                  </View>
                  <Text style={[s.breakNum,{color:item.color}]}>{statsLoading ? '—' : item.num}</Text>
                  <Text style={[s.breakLabel,{color:C.TEXT3}]}>{item.label}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Historial reciente</Text>

          {callsLoading ? (
            <ActivityIndicator color={C.GREEN} style={{marginVertical:20}}/>
          ) : calls.length === 0 ? (
            <View style={[s.emptyCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER}]}>
              <Ionicons name="call-outline" size={32} color={C.TEXT3}/>
              <Text style={[s.emptyTxt,{color:C.TEXT3}]}>Sin llamadas registradas aún</Text>
            </View>
          ) : calls.map(call=>(
            <Pressable key={call.id} style={({pressed})=>[s.callCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.75}]}
              onPress={()=>{
                if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.push({pathname:'/stats/call-detail',params:{number:call.phoneNumber,time:formatDate(call.date),status:call.category,result:call.category}});
              }}>
              <View style={[s.callIco,{backgroundColor:getBg(call.category)}]}>
                <Ionicons name={getIcon(call.category)} size={20} color={getColor(call.category)}/>
              </View>
              <View style={s.callContent}>
                <Text style={[s.callNumber,{color:C.TEXT1}]}>{call.phoneNumber}</Text>
                <Text style={[s.callTime,{color:C.TEXT3}]}>{formatDate(call.date)}</Text>
              </View>
              <Text style={[s.callResult,{color:getColor(call.category)}]}>{call.category}</Text>
              <Ionicons name="chevron-forward" size={16} color={C.TEXT3} style={{marginLeft:4}}/>
            </Pressable>
          ))}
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
  summaryCard:{borderRadius:20,padding:28,alignItems:'center',marginBottom:16,borderWidth:1},
  summaryIco:{width:72,height:72,borderRadius:36,alignItems:'center',justifyContent:'center',marginBottom:14},
  summaryNum:{fontSize:48,fontWeight:'500',letterSpacing:-1,marginBottom:6},
  summaryLabel:{fontSize:16,fontWeight:'500',marginBottom:4},summaryDesc:{fontSize:13},
  breakdown:{flexDirection:'row',borderRadius:14,padding:18,marginBottom:24,borderWidth:1},
  breakItem:{flex:1,alignItems:'center',gap:6},breakDiv:{width:1},
  breakIco:{width:36,height:36,borderRadius:18,alignItems:'center',justifyContent:'center'},
  breakNum:{fontSize:20,fontWeight:'500',letterSpacing:-0.3},breakLabel:{fontSize:11},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  callCard:{flexDirection:'row',alignItems:'center',borderRadius:13,padding:14,marginBottom:9,borderWidth:1},
  callIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',marginRight:12},
  callContent:{flex:1},callNumber:{fontSize:14,fontWeight:'500',marginBottom:3},callTime:{fontSize:12},
  callResult:{fontSize:12,fontWeight:'500'},
  emptyCard:{borderRadius:14,padding:32,alignItems:'center',borderWidth:1,gap:10},
  emptyTxt:{fontSize:13},
});