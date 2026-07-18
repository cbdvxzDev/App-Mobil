import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';

export default function LegalTermsScreen() {
  const router = useRouter();
  const C = useColors();
  const [activeTab, setActiveTab] = useState<'terms'|'privacy'>('terms');
  const switchTab = (tab: 'terms'|'privacy') => {
    if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}
            style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Legal</Text>
          <View style={{width:40}}/>
        </View>
        <View style={[s.tabs,{backgroundColor:C.SURFACE2}]}>
          {(['terms','privacy'] as const).map(tab=>(
            <Pressable key={tab} style={[s.tab,activeTab===tab&&{backgroundColor:C.GREEN}]} onPress={()=>switchTab(tab)}>
              <Text style={[s.tabTxt,{color:activeTab===tab?'#FFFFFF':C.TEXT3}]}>{tab==='terms'?'Términos':'Privacidad'}</Text>
            </Pressable>
          ))}
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          {activeTab==='terms'?(
            <View>
              <Text style={[s.sectionTitle,{color:C.TEXT1}]}>Términos de Servicio</Text>
              <Text style={[s.updated,{color:C.TEXT3}]}>Actualizado: Enero 2026</Text>
              {[
                ['1. Aceptación','Al usar GiborSec, aceptas estos términos. Si no estás de acuerdo, no uses la aplicación.'],
                ['2. Uso del Servicio','GiborSec es un sistema de protección contra llamadas fraudulentas mediante IA. El servicio se proporciona "tal cual" sin garantías absolutas.'],
                ['3. Suscripción Premium','• Precio: $1.49/mes o $3.99/año\n• Período de prueba: 7 días gratis\n• Cancelación: En cualquier momento\n• Renovación: Automática salvo cancelación'],
                ['4. Limitaciones','No garantizamos detección del 100% de amenazas. La IA puede generar falsos positivos o negativos.'],
                ['5. Terminación','Podemos suspender tu cuenta por uso indebido o violación de términos.'],
              ].map(([heading,text],i)=>(
                <View key={i}>
                  <Text style={[s.heading,{color:C.TEXT1}]}>{heading}</Text>
                  <Text style={[s.text,{color:C.TEXT2}]}>{text}</Text>
                </View>
              ))}
            </View>
          ):(
            <View>
              <Text style={[s.sectionTitle,{color:C.TEXT1}]}>Política de Privacidad</Text>
              <Text style={[s.updated,{color:C.TEXT3}]}>Actualizado: Enero 2026</Text>
              {[
                ['Datos que Recopilamos','• Información de cuenta (email, nombre)\n• Historial de llamadas\n• Datos de análisis IA\n• Información de dispositivo'],
                ['Cómo Usamos tus Datos','• Detectar amenazas y fraudes\n• Mejorar algoritmos de IA\n• Proporcionar soporte técnico\n• Análisis estadísticos anónimos'],
                ['Protección de Datos','Encriptación AES-256 en tránsito y reposo. No vendemos ni compartimos tus datos con terceros para marketing.'],
                ['Tus Derechos','• Acceso a tus datos\n• Corrección de información\n• Eliminación de cuenta\n• Exportar tus datos'],
              ].map(([heading,text],i)=>(
                <View key={i}>
                  <Text style={[s.heading,{color:C.TEXT1}]}>{heading}</Text>
                  <Text style={[s.text,{color:C.TEXT2}]}>{text}</Text>
                </View>
              ))}
            </View>
          )}
          <Pressable style={({pressed})=>[s.contactBtn,{backgroundColor:C.SURFACE,borderColor:C.INFO+'30'},pressed&&{opacity:.85}]}>
            <View style={[s.contactIco,{backgroundColor:C.INFO_LT}]}>
              <Ionicons name="mail-outline" size={17} color={C.INFO}/>
            </View>
            <Text style={[s.contactTxt,{color:C.INFO}]}>legal@giborsec.com</Text>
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
  tabs:{flexDirection:'row',marginHorizontal:20,marginBottom:20,borderRadius:12,padding:4},
  tab:{flex:1,paddingVertical:10,alignItems:'center',borderRadius:10},
  tabTxt:{fontSize:14,fontWeight:'500'},
  content:{padding:20,paddingTop:0,paddingBottom:40},
  sectionTitle:{fontSize:22,fontWeight:'500',marginBottom:6},
  updated:{fontSize:12,marginBottom:22},
  heading:{fontSize:15,fontWeight:'500',marginTop:18,marginBottom:8},
  text:{fontSize:14,lineHeight:22},
  contactBtn:{flexDirection:'row',alignItems:'center',borderRadius:12,padding:14,marginTop:28,gap:12,borderWidth:1,shadowColor:'#1E1D1B',shadowOffset:{width:0,height:1},shadowOpacity:0.04,shadowRadius:4,elevation:1},
  contactIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  contactTxt:{flex:1,fontSize:13,fontWeight:'500'},
});