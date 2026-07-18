import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, StatusBar, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../src/hooks/useColors';
import { useStats } from '../src/contexts/StatsContext';
import { useCalls } from '../src/hooks/useCalls';

export default function ReportsScreen() {
  const router = useRouter();
  const C = useColors();
  const [range, setRange] = useState<'7d'|'30d'|'90d'>('7d');
  const { analyzed, blocked, deepfakes, safe, isLoading: statsLoading } = useStats();
  const { calls } = useCalls(90);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  // Generar barras reales basadas en llamadas de Firestore
  const getBars = () => {
    const days = range === '7d' ? 7 : range === '30d' ? 14 : 10;
    const msPerBucket = (range === '7d' ? 7 : range === '30d' ? 30 : 90) * 86400000 / days;
    const now = Date.now();
    return Array.from({ length: days }, (_, i) => {
      const bucketStart = now - (days - i) * msPerBucket;
      const bucketEnd   = bucketStart + msPerBucket;
      return calls.filter(c => {
        const ts = c.date?.toMillis?.() ?? 0;
        return ts >= bucketStart && ts < bucketEnd;
      }).length;
    });
  };

  const bars = getBars();
  const maxBar = Math.max(...bars, 1);

  const stats = [
    {icon:'analytics-outline' as const, color:C.INFO,  bg:C.INFO_LT,  value: statsLoading ? '—' : String(analyzed), label:'Analizadas', route:'/stats/analyzed'},
    {icon:'warning-outline'   as const, color:C.AMBER, bg:C.AMBER_LT, value: statsLoading ? '—' : String(deepfakes),label:'Deepfakes',  route:'/stats/deepfakes'},
    {icon:'shield-checkmark'  as const, color:C.GREEN, bg:C.GREEN_LT, value: statsLoading ? '—' : String(safe),     label:'Seguras',    route:'/stats/safe'},
    {icon:'close-circle'      as const, color:C.RED,   bg:C.RED_LT,   value: statsLoading ? '—' : String(blocked),  label:'Bloqueadas', route:'/stats/blocked'},
  ];

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={[s.header,{backgroundColor:C.BG}]}>
          <Text style={[s.title,{color:C.TEXT1}]}>Reportes</Text>
          <Text style={[s.subtitle,{color:C.TEXT3}]}>Visualiza cómo la IA te ha protegido</Text>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={s.rangeRow}>
            {([['7d','7 días'],['30d','30 días'],['90d','90 días']] as const).map(([key,label])=>(
              <Pressable key={key} style={[s.rangeBtn,{backgroundColor:C.SURFACE,borderColor:C.BORDER},range===key&&{backgroundColor:C.INFO_LT,borderColor:C.INFO+'40'}]}
                onPress={()=>{if(Platform.OS==='ios')Haptics.selectionAsync();setRange(key);}}>
                <Text style={[s.rangeTxt,{color:range===key?C.INFO:C.TEXT3},range===key&&{fontWeight:'600'}]}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {statsLoading ? (
            <ActivityIndicator color={C.GREEN} style={{marginVertical:20}}/>
          ) : (
            <View style={s.grid}>
              {stats.map((st,i)=>(
                <Pressable key={i} style={({pressed})=>[s.statCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.8}]}
                  onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.push(st.route as any);}}>
                  <View style={[s.statIco,{backgroundColor:st.bg}]}>
                    <Ionicons name={st.icon} size={17} color={st.color}/>
                  </View>
                  <Text style={[s.statValue,{color:st.color}]}>{st.value}</Text>
                  <Text style={[s.statLabel,{color:C.TEXT3}]}>{st.label}</Text>
                  <Ionicons name="chevron-forward" size={11} color={C.TEXT3} style={s.statChevron}/>
                </Pressable>
              ))}
            </View>
          )}

          <View style={[s.chartBox,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            <View style={s.chartHdr}>
              <View style={[s.chartIco,{backgroundColor:C.INFO_LT}]}>
                <Ionicons name="pulse-outline" size={18} color={C.INFO}/>
              </View>
              <View style={{flex:1}}>
                <Text style={[s.chartTitle,{color:C.TEXT1}]}>Actividad IA</Text>
                <Text style={[s.chartHint,{color:C.TEXT3}]}>Últimos {range==='7d'?'7':range==='30d'?'30':'90'} días</Text>
              </View>
            </View>
            <View style={s.chart}>
              {bars.map((h,i)=>(
                <View key={i} style={[s.bar,{height: Math.max(4, (h / maxBar) * 96), backgroundColor:C.INFO+'40'}]}/>
              ))}
            </View>
            <View style={[s.chartLegend,{borderTopColor:C.BORDER}]}>
              <View style={[s.legendDot,{backgroundColor:C.INFO}]}/>
              <Text style={[s.legendTxt,{color:C.TEXT3}]}>Llamadas procesadas</Text>
            </View>
          </View>

          <View style={[s.infoCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            <View style={[s.infoIco,{backgroundColor:C.INFO_LT}]}>
              <Ionicons name="information-circle" size={17} color={C.INFO}/>
            </View>
            <Text style={[s.infoTxt,{color:C.TEXT2}]}>Toca cualquier estadística para ver el historial completo.</Text>
          </View>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{paddingTop:Platform.OS==='ios'?62:52,paddingBottom:16,paddingHorizontal:20},
  title:{fontSize:24,fontWeight:'500',letterSpacing:-0.3},subtitle:{fontSize:13,marginTop:3},
  content:{paddingHorizontal:20,paddingBottom:40},
  rangeRow:{flexDirection:'row',gap:10,marginBottom:18},
  rangeBtn:{flex:1,paddingVertical:10,borderRadius:10,alignItems:'center',borderWidth:1},
  rangeTxt:{fontSize:12},
  grid:{flexDirection:'row',flexWrap:'wrap',gap:10,marginBottom:18},
  statCard:{width:'48%',borderRadius:14,padding:14,borderWidth:1,gap:6,position:'relative'},
  statIco:{width:34,height:34,borderRadius:10,alignItems:'center',justifyContent:'center'},
  statValue:{fontSize:22,fontWeight:'500',letterSpacing:-0.3},statLabel:{fontSize:11},
  statChevron:{position:'absolute',bottom:12,right:12},
  chartBox:{borderRadius:16,padding:18,marginBottom:18,borderWidth:1},
  chartHdr:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:18},
  chartIco:{width:38,height:38,borderRadius:10,alignItems:'center',justifyContent:'center'},
  chartTitle:{fontSize:14,fontWeight:'500',marginBottom:2},chartHint:{fontSize:11},
  chart:{flexDirection:'row',alignItems:'flex-end',gap:7,height:96,marginBottom:12},
  bar:{flex:1,borderRadius:5},
  chartLegend:{flexDirection:'row',alignItems:'center',gap:7,paddingTop:12,borderTopWidth:1,justifyContent:'center'},
  legendDot:{width:8,height:8,borderRadius:4},legendTxt:{fontSize:11},
  infoCard:{flexDirection:'row',alignItems:'center',borderRadius:12,padding:14,gap:12,borderWidth:1},
  infoIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  infoTxt:{flex:1,fontSize:12,lineHeight:18},
});