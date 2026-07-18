import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';

export default function HelpCenterScreen() {
  const router = useRouter();
  const C = useColors();
  const [open, setOpen] = useState<number|null>(null);

  const faqs = [
    {q:'¿Cómo funciona la IA?',a:'Analizamos patrones de llamadas en tiempo real comparando con millones de casos de fraude conocidos.'},
    {q:'¿Qué es detección deepfake?',a:'Identificamos voz clonada o sintética analizando más de 50 indicadores de audio imperceptibles para el oído humano.'},
    {q:'¿Cómo cancelo Premium?',a:'Ve a Perfil > Configuración > Suscripción > Cancelar. Sin penalización, mantienes acceso hasta fin del periodo.'},
    {q:'¿Funciona sin internet?',a:'Listas negras y reglas básicas funcionan offline. El análisis IA completo requiere conexión activa.'},
    {q:'¿Mis datos están seguros?',a:'Encriptación AES-256. No vendemos información. Todo se procesa de forma anónima.'},
  ];

  const toggle = (i: number) => {
    if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen(open===i ? null : i);
  };
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.04,shadowRadius:8,elevation:1};

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}
            style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Centro de Ayuda</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          <Text style={[s.secLbl,{color:C.TEXT3}]}>Preguntas frecuentes</Text>
          <View style={[s.faqGroup,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {faqs.map((faq,i)=>(
              <Pressable key={i} style={({pressed})=>[s.faqItem,{borderBottomColor:C.BORDER},i===faqs.length-1&&{borderBottomWidth:0},pressed&&{backgroundColor:C.SURFACE2}]}
                onPress={()=>toggle(i)}>
                <View style={s.faqHeader}>
                  <Text style={[s.faqQ,{color:C.TEXT1}]}>{faq.q}</Text>
                  <Ionicons name={open===i?'chevron-up':'chevron-down'} size={16} color={C.TEXT3}/>
                </View>
                {open===i&&<Text style={[s.faqA,{color:C.TEXT2}]}>{faq.a}</Text>}
              </Pressable>
            ))}
          </View>
          <Pressable style={({pressed})=>[s.contactBtn,{backgroundColor:C.SURFACE,borderColor:C.INFO+'30'},...[sh],pressed&&{opacity:.85}]}
            onPress={()=>router.push('/support/contact' as any)}>
            <View style={[s.contactIco,{backgroundColor:C.INFO_LT}]}>
              <Ionicons name="headset-outline" size={18} color={C.INFO}/>
            </View>
            <View style={{flex:1}}>
              <Text style={[s.contactTitle,{color:C.TEXT1}]}>Contactar soporte</Text>
              <Text style={[s.contactSub,{color:C.TEXT3}]}>Respuesta en 24-48 horas</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={C.TEXT3}/>
          </Pressable>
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
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  faqGroup:{borderRadius:16,marginBottom:24,borderWidth:1,overflow:'hidden'},
  faqItem:{borderBottomWidth:1,padding:16},
  faqHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},
  faqQ:{flex:1,fontSize:14,fontWeight:'500'},
  faqA:{fontSize:13,lineHeight:20,marginTop:10,paddingRight:28},
  contactBtn:{flexDirection:'row',alignItems:'center',borderRadius:14,padding:16,borderWidth:1,gap:12},
  contactIco:{width:38,height:38,borderRadius:10,alignItems:'center',justifyContent:'center'},
  contactTitle:{fontSize:14,fontWeight:'500',marginBottom:2},
  contactSub:{fontSize:12},
});