import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, Modal, Alert, Share } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';

export default function CallDetailScreen() {
  const router = useRouter();
  const C = useColors();
  const params = useLocalSearchParams();
  const [showReport, setShowReport] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  const callData = {
    number: params.number||'+57 310 XXX 5678',
    time: params.time||'Hoy, 12:15',
    status: params.status||'blocked',
    result: params.result||'Bloqueada',
    duration:'2:34', location:'Bogotá, Colombia', carrier:'Claro', confidence:97,
    aiAnalysis:{voicePattern:97,frequency:85,authenticity:15,deepfake:true,reason:'Voz sintética detectada'},
    timeline:[
      {time:'12:15:00',event:'Llamada recibida',icon:'call-outline',danger:false,success:false},
      {time:'12:15:02',event:'IA inició análisis',icon:'analytics-outline',danger:false,success:false},
      {time:'12:15:05',event:'Deepfake detectado (97%)',icon:'warning',danger:true,success:false},
      {time:'12:15:06',event:'Llamada bloqueada',icon:'shield-checkmark',danger:false,success:true},
    ],
  };

  const getColor = (st: any) => st==='safe'?C.GREEN:st==='blocked'?C.RED:C.AMBER;
  const getBg    = (st: any) => st==='safe'?C.GREEN_LT:st==='blocked'?C.RED_LT:C.AMBER_LT;
  const getIcon  = (st: any): any => st==='safe'?'checkmark-circle':st==='blocked'?'close-circle':'warning';

  const handleBlock = () => {
    if (Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Bloquear permanentemente',`¿Deseas bloquear ${callData.number}?`,[
      {text:'Cancelar',style:'cancel'},
      {text:'Bloquear',style:'destructive',onPress:()=>{
        if(Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setIsBlocked(true);
        setTimeout(()=>Alert.alert('Bloqueado',`${callData.number} bloqueado permanentemente.`,[{text:'OK',onPress:()=>router.back()}]),300);
      }},
    ]);
  };

  const handleShare = async () => {
    if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Share.share({message:`🛡️ REPORTE GIBORSEC\n📞 ${callData.number}\n📅 ${callData.time}\n⚡ ${callData.result}\n🤖 Confianza: ${callData.confidence}%\n🔐 Protegido por GiborSec`,title:'Reporte GiborSec'});
    } catch {}
  };

  const safeColor = getColor(callData.status);
  const safeBg    = getBg(callData.status);

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}
            onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Detalle de llamada</Text>
          <Pressable style={({pressed})=>[s.shareBtn,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={C.TEXT1}/>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <View style={s.statusSection}>
            <View style={[s.statusCircle,{backgroundColor:safeBg}]}>
              <Ionicons name={getIcon(callData.status)} size={48} color={safeColor}/>
            </View>
            <View style={[s.resultBadge,{backgroundColor:safeColor}]}>
            <Text style={s.resultTxt}>{String(callData.result).toUpperCase()}</Text>
            </View>
            {isBlocked&&(
              <View style={[s.blockedBadge,{backgroundColor:C.RED_LT,borderColor:C.RED+'30'}]}>
                <Ionicons name="ban" size={13} color={C.RED}/>
                <Text style={[s.blockedTxt,{color:C.RED}]}>Bloqueado permanentemente</Text>
              </View>
            )}
          </View>

          <View style={[s.infoCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              {icon:'call' as const,iconBg:C.INFO_LT,iconColor:C.INFO,label:'Número',value:callData.number},
              {icon:'time' as const,iconBg:C.INFO_LT,iconColor:C.INFO,label:'Fecha y hora',value:callData.time},
              {icon:'timer' as const,iconBg:C.INFO_LT,iconColor:C.INFO,label:'Duración',value:callData.duration},
              {icon:'location' as const,iconBg:C.INFO_LT,iconColor:C.INFO,label:'Ubicación',value:callData.location},
              {icon:'business' as const,iconBg:C.INFO_LT,iconColor:C.INFO,label:'Operador',value:callData.carrier},
            ].map((row,i)=>(
              <React.Fragment key={i}>
                {i>0&&<View style={[s.divider,{backgroundColor:C.BORDER}]}/>}
                <View style={s.infoRow}>
                  <View style={[s.infoIco,{backgroundColor:row.iconBg}]}>
                    <Ionicons name={row.icon} size={18} color={row.iconColor}/>
                  </View>
                  <View style={{flex:1}}>
                    <Text style={[s.infoLabel,{color:C.TEXT3}]}>{row.label}</Text>
                    <Text style={[s.infoValue,{color:C.TEXT1}]}>{row.value}</Text>
                  </View>
                </View>
              </React.Fragment>
            ))}
          </View>

          {callData.status==='blocked'&&(
            <>
              <Text style={[s.secLbl,{color:C.TEXT3}]}>Análisis IA</Text>
              <View style={[s.analysisCard,{backgroundColor:C.AMBER_LT,borderColor:C.AMBER+'30'},...[sh]]}>
                <View style={s.analysisHdr}>
                  <View style={[s.aHdrIco,{backgroundColor:C.AMBER_LT}]}>
                    <Ionicons name="analytics" size={20} color={C.AMBER}/>
                  </View>
                  <View style={{flex:1}}>
                    <Text style={[s.analysisTitle,{color:C.TEXT1}]}>Deepfake detectado</Text>
                    <Text style={[s.analysisSub,{color:C.TEXT2}]}>{callData.aiAnalysis.reason}</Text>
                  </View>
                  <View style={[s.confBadge,{backgroundColor:C.GREEN}]}>
                    <Text style={s.confTxt}>{callData.confidence}%</Text>
                  </View>
                </View>
                <View style={[s.divider,{backgroundColor:C.AMBER+'30'}]}/>
                {[
                  {icon:'pulse' as const,iconColor:C.RED,label:'Patrón de voz',pct:97,pctColor:C.RED,note:'97% Anormal'},
                  {icon:'radio' as const,iconColor:C.AMBER,label:'Frecuencia',pct:85,pctColor:C.AMBER,note:'85% Sospechosa'},
                  {icon:'shield-checkmark' as const,iconColor:C.GREEN,label:'Autenticidad',pct:15,pctColor:C.GREEN,note:'15% Baja'},
                ].map((m,i)=>(
                  <View key={i} style={[s.metric,i===2&&{marginBottom:0}]}>
                    <View style={s.metricHdr}>
                      <Ionicons name={m.icon} size={15} color={m.iconColor}/>
                      <Text style={[s.metricLabel,{color:C.TEXT1}]}>{m.label}</Text>
                    </View>
                    <View style={[s.progressBg,{backgroundColor:C.SURFACE2}]}>
                      <View style={[s.progressFill,{width:`${m.pct}%` as any,backgroundColor:m.pctColor}]}/>
                    </View>
                    <Text style={[s.metricNote,{color:C.TEXT2}]}>{m.note}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Línea de tiempo</Text>
          <View style={[s.timelineCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {callData.timeline.map((item,i)=>(
              <View key={i} style={s.tlItem}>
                <View style={s.tlLeft}>
                  <View style={[s.tlDot,{backgroundColor:item.danger?C.RED:item.success?C.GREEN:C.SURFACE2,borderColor:C.BORDER}]}/>
                  {i<callData.timeline.length-1&&<View style={[s.tlLine,{backgroundColor:C.BORDER}]}/>}
                </View>
                <View style={[s.tlContent,i===callData.timeline.length-1&&{paddingBottom:0}]}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:4}}>
                    <Ionicons name={item.icon as any} size={16} color={item.danger?C.RED:item.success?C.GREEN:C.TEXT3}/>
                    <Text style={[s.tlEvent,{color:item.danger?C.RED:item.success?C.GREEN:C.TEXT1}]}>{item.event}</Text>
                  </View>
                  <Text style={[s.tlTime,{color:C.TEXT3}]}>{item.time}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={s.actions}>
            <Pressable style={({pressed})=>[s.actionPrimary,{backgroundColor:C.INFO},pressed&&{opacity:.9}]}
              onPress={()=>setShowReport(true)}>
              <Ionicons name="document-text" size={18} color="#FFFFFF"/>
              <Text style={s.actionPrimaryTxt}>Ver reporte completo</Text>
            </Pressable>
            {!isBlocked&&(
              <Pressable style={({pressed})=>[s.actionDanger,{borderColor:C.RED+'40'},pressed&&{opacity:.9}]}
                onPress={handleBlock}>
                <Ionicons name="ban" size={18} color={C.RED}/>
                <Text style={[s.actionDangerTxt,{color:C.RED}]}>Bloquear permanentemente</Text>
              </Pressable>
            )}
          </View>
        </ScrollView>

        <Modal visible={showReport} animationType="slide" presentationStyle="pageSheet" onRequestClose={()=>setShowReport(false)}>
          <View style={[s.modalRoot,{backgroundColor:C.BG}]}>
            <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
            <View style={[s.modalHeader,{borderBottomColor:C.BORDER}]}>
              <Text style={[s.modalTitle,{color:C.TEXT1}]}>Reporte Completo</Text>
              <Pressable style={({pressed})=>[s.modalClose,{backgroundColor:C.SURFACE2},pressed&&{opacity:.6}]}
                onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);setShowReport(false);}}>
                <Ionicons name="close" size={22} color={C.TEXT1}/>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={s.modalContent} showsVerticalScrollIndicator={false}>
              <View style={[s.reportHdr,{borderBottomColor:C.BORDER}]}>
                <View style={[s.reportIco,{backgroundColor:C.INFO_LT}]}>
                  <Ionicons name="shield-checkmark" size={40} color={C.INFO}/>
                </View>
                <Text style={[s.reportTitle,{color:C.TEXT1}]}>GiborSec</Text>
                <Text style={[s.reportSub,{color:C.TEXT2}]}>Reporte de Análisis de Llamada</Text>
                <Text style={[s.reportDate,{color:C.TEXT3}]}>Generado: {new Date().toLocaleString('es-CO')}</Text>
              </View>
              {[
                {title:'📞 Información de llamada',rows:[['Número',callData.number],['Fecha y hora',callData.time],['Duración',callData.duration],['Ubicación',callData.location],['Operador',callData.carrier]]},
                {title:'🤖 Análisis de IA',rows:[['Estado',callData.result],['Confianza',`${callData.confidence}%`],['Deepfake',callData.aiAnalysis.deepfake?'Detectado ⚠️':'No ✅'],['Razón',callData.aiAnalysis.reason]]},
                {title:'📊 Métricas',rows:[['Patrón de voz',`${callData.aiAnalysis.voicePattern}% Anormal`],['Frecuencia',`${callData.aiAnalysis.frequency}% Sospechosa`],['Autenticidad',`${callData.aiAnalysis.authenticity}% Baja`]]},
              ].map((section,si)=>(
                <View key={si} style={[s.reportSection,{backgroundColor:C.SURFACE,borderColor:C.BORDER}]}>
                  <Text style={[s.reportSecTitle,{color:C.TEXT1}]}>{section.title}</Text>
                  {section.rows.map(([label,value],ri)=>(
                    <View key={ri} style={s.reportRow}>
                      <Text style={[s.reportLabel,{color:C.TEXT3}]}>{label}:</Text>
                      <Text style={[s.reportValue,{color:C.TEXT1}]}>{value}</Text>
                    </View>
                  ))}
                </View>
              ))}
              <Pressable style={({pressed})=>[s.shareReportBtn,{backgroundColor:C.GREEN},pressed&&{opacity:.9}]}
                onPress={async()=>{await handleShare();setShowReport(false);}}>
                <Ionicons name="share-outline" size={18} color="#FFFFFF"/>
                <Text style={s.shareReportTxt}>Compartir reporte</Text>
              </Pressable>
            </ScrollView>
          </View>
        </Modal>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:18,paddingHorizontal:20},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  shareBtn:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  headerTitle:{fontSize:17,fontWeight:'500'},content:{paddingHorizontal:20,paddingBottom:40},
  statusSection:{alignItems:'center',marginBottom:24},
  statusCircle:{width:96,height:96,borderRadius:48,alignItems:'center',justifyContent:'center',marginBottom:14},
  resultBadge:{paddingHorizontal:18,paddingVertical:7,borderRadius:20,marginBottom:8},
  resultTxt:{fontSize:11,fontWeight:'700',color:'#FFFFFF',letterSpacing:1},
  blockedBadge:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:12,paddingVertical:6,borderRadius:12,borderWidth:1},
  blockedTxt:{fontSize:11,fontWeight:'500'},
  infoCard:{borderRadius:16,padding:18,marginBottom:22,borderWidth:1},
  infoRow:{flexDirection:'row',alignItems:'center',gap:12},
  infoIco:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center'},
  infoLabel:{fontSize:11,marginBottom:3},infoValue:{fontSize:15,fontWeight:'500'},
  divider:{height:1,marginVertical:14},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  analysisCard:{borderRadius:16,padding:18,marginBottom:22,borderWidth:1},
  analysisHdr:{flexDirection:'row',alignItems:'center',gap:12},
  aHdrIco:{width:38,height:38,borderRadius:10,alignItems:'center',justifyContent:'center'},
  analysisTitle:{fontSize:15,fontWeight:'500',marginBottom:2},analysisSub:{fontSize:12},
  confBadge:{paddingHorizontal:10,paddingVertical:5,borderRadius:10},confTxt:{fontSize:13,fontWeight:'700',color:'#FFFFFF'},
  metric:{marginBottom:16},metricHdr:{flexDirection:'row',alignItems:'center',gap:7,marginBottom:8},
  metricLabel:{fontSize:13,fontWeight:'500'},
  progressBg:{height:7,borderRadius:4,overflow:'hidden',marginBottom:5},progressFill:{height:'100%',borderRadius:4},
  metricNote:{fontSize:11},
  timelineCard:{borderRadius:16,padding:18,marginBottom:22,borderWidth:1},
  tlItem:{flexDirection:'row',gap:12},tlLeft:{alignItems:'center',width:20},
  tlDot:{width:11,height:11,borderRadius:6,borderWidth:2},
  tlLine:{flex:1,width:2,marginTop:3},tlContent:{flex:1,paddingBottom:18},
  tlEvent:{fontSize:13,fontWeight:'500'},tlTime:{fontSize:11},
  actions:{gap:12},
  actionPrimary:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,borderRadius:13,paddingVertical:15,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  actionPrimaryTxt:{fontSize:15,fontWeight:'600',color:'#FFFFFF'},
  actionDanger:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,borderRadius:13,paddingVertical:15,borderWidth:1.5,backgroundColor:'transparent'},
  actionDangerTxt:{fontSize:15,fontWeight:'600'},
  modalRoot:{flex:1},
  modalHeader:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:18,paddingHorizontal:20,borderBottomWidth:1},
  modalTitle:{fontSize:18,fontWeight:'500'},
  modalClose:{width:38,height:38,borderRadius:10,alignItems:'center',justifyContent:'center'},
  modalContent:{padding:20,paddingBottom:40},
  reportHdr:{alignItems:'center',marginBottom:24,paddingBottom:20,borderBottomWidth:1},
  reportIco:{width:64,height:64,borderRadius:32,alignItems:'center',justifyContent:'center',marginBottom:12},
  reportTitle:{fontSize:22,fontWeight:'500',marginBottom:4},reportSub:{fontSize:13,marginBottom:6},reportDate:{fontSize:11},
  reportSection:{borderRadius:12,padding:16,marginBottom:14,borderWidth:1},
  reportSecTitle:{fontSize:13,fontWeight:'500',marginBottom:14},
  reportRow:{flexDirection:'row',justifyContent:'space-between',marginBottom:10},
  reportLabel:{fontSize:12,flex:1},reportValue:{fontSize:12,fontWeight:'500',flex:1,textAlign:'right'},
  shareReportBtn:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,borderRadius:13,paddingVertical:15,marginTop:8,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  shareReportTxt:{fontSize:15,fontWeight:'600',color:'#FFFFFF'},
});