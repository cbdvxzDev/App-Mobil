import React from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Switch, StatusBar, Platform, Alert, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../src/hooks/useColors';
import { useAIConfig } from '../src/hooks/useAIConfig';

export default function SettingsScreen() {
  const router = useRouter();
  const C = useColors();
  const { config, isLoading, updateConfig } = useAIConfig();
  const tap = () => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.04,shadowRadius:8,elevation:1};

  const toggle = (key: 'autoBlock'|'deepfakeDetection'|'notificationsEnabled', val: boolean) => {
    if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateConfig({ [key]: val });
  };

  const handleReset = () => {
    if (Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Restablecer', '¿Restablecer toda la configuración a valores por defecto?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Restablecer', style: 'destructive', onPress: () => updateConfig({
        autoBlock: true, deepfakeDetection: true, notificationsEnabled: true,
        blockUnknown: false, blockInternational: false,
        voiceDetection: true, videoDetection: true, realtimeAnalysis: true, sensitivity: 2,
      })},
    ]);
  };

  if (isLoading) return (
    <View style={[s.root, { backgroundColor: C.BG, justifyContent:'center', alignItems:'center' }]}>
      <ActivityIndicator color={C.GREEN} />
    </View>
  );

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable style={({pressed})=>[s.backBtn,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}
            onPress={()=>{tap();router.back();}}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Configuración</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView style={s.scroll} showsVerticalScrollIndicator={false}>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Protección</Text>
          <View style={[s.group,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              { key:'autoBlock'         as const, icon:'shield-checkmark' as const, iconBg:C.GREEN_LT, iconColor:C.GREEN, label:'Bloqueo automático', desc:'Bloquear llamadas sospechosas' },
              { key:'deepfakeDetection' as const, icon:'eye-outline'      as const, iconBg:C.AMBER_LT, iconColor:C.AMBER, label:'Detección deepfake', desc:'Analizar voces sintéticas'     },
            ].map((item,i)=>(
              <View key={item.key} style={[s.settingItem,{borderBottomColor:C.BORDER},i===1&&{borderBottomWidth:0}]}>
                <View style={[s.sIco,{backgroundColor:item.iconBg}]}>
                  <Ionicons name={item.icon} size={18} color={item.iconColor}/>
                </View>
                <View style={s.sText}>
                  <Text style={[s.sLabel,{color:C.TEXT1}]}>{item.label}</Text>
                  <Text style={[s.sDesc,{color:C.TEXT3}]}>{item.desc}</Text>
                </View>
                <Switch
                  value={config[item.key] as boolean}
                  onValueChange={val => toggle(item.key, val)}
                  trackColor={{false:C.SURFACE2,true:C.GREEN+'55'}}
                  thumbColor={config[item.key] ? C.GREEN : '#FFFFFF'}
                  ios_backgroundColor={C.SURFACE2}
                />
              </View>
            ))}
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Notificaciones</Text>
          <View style={[s.group,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            <View style={[s.settingItem,{borderBottomWidth:0}]}>
              <View style={[s.sIco,{backgroundColor:C.INFO_LT}]}>
                <Ionicons name="notifications-outline" size={18} color={C.INFO}/>
              </View>
              <View style={s.sText}>
                <Text style={[s.sLabel,{color:C.TEXT1}]}>Alertas</Text>
                <Text style={[s.sDesc,{color:C.TEXT3}]}>Notificar amenazas detectadas</Text>
              </View>
              <Switch
                value={config.notificationsEnabled}
                onValueChange={val => toggle('notificationsEnabled', val)}
                trackColor={{false:C.SURFACE2,true:C.GREEN+'55'}}
                thumbColor={config.notificationsEnabled ? C.GREEN : '#FFFFFF'}
                ios_backgroundColor={C.SURFACE2}
              />
            </View>
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Opciones</Text>
          <View style={[s.group,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              {icon:'lock-closed-outline'        as const, label:'Privacidad',  route:'/security/privacy'    },
              {icon:'help-circle-outline'        as const, label:'Ayuda',       route:'/support/help-center' },
              {icon:'information-circle-outline' as const, label:'Acerca de',   route: null                  },
            ].map((item,i)=>(
              <Pressable key={item.label}
                style={({pressed})=>[s.menuItem,{borderBottomColor:C.BORDER},i===2&&{borderBottomWidth:0},pressed&&{backgroundColor:C.SURFACE2}]}
                onPress={()=>{ tap(); item.route ? router.push(item.route as any) : Alert.alert('GiborSec','v1.0.0 · Protección IA'); }}>
                <Ionicons name={item.icon} size={19} color={C.TEXT2}/>
                <Text style={[s.menuTxt,{color:C.TEXT1}]}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={C.TEXT3}/>
              </Pressable>
            ))}
          </View>

          <Text style={[s.secLbl,{color:C.RED}]}>Zona de peligro</Text>
          <View style={[s.group,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            <Pressable style={({pressed})=>[s.dangerItem,pressed&&{opacity:.7}]} onPress={handleReset}>
              <View style={[s.sIco,{backgroundColor:C.RED_LT}]}>
                <Ionicons name="refresh-outline" size={18} color={C.RED}/>
              </View>
              <Text style={[s.dangerTxt,{color:C.RED}]}>Restablecer configuración</Text>
            </Pressable>
          </View>

          <Text style={[s.footerTxt,{color:C.TEXT3}]}>GiborSec v1.0.0 · Protección IA</Text>
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:18,paddingHorizontal:20},
  backBtn:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  headerTitle:{fontSize:17,fontWeight:'500'},
  scroll:{flex:1,paddingHorizontal:20},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:10,marginTop:22},
  group:{borderRadius:16,marginBottom:4,borderWidth:1,overflow:'hidden'},
  settingItem:{flexDirection:'row',alignItems:'center',padding:14,gap:12,borderBottomWidth:1},
  sIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center',flexShrink:0},
  sText:{flex:1}, sLabel:{fontSize:14,fontWeight:'500',marginBottom:2}, sDesc:{fontSize:11},
  menuItem:{flexDirection:'row',alignItems:'center',padding:14,gap:12,borderBottomWidth:1},
  menuTxt:{flex:1,fontSize:14,fontWeight:'500'},
  dangerItem:{flexDirection:'row',alignItems:'center',padding:14,gap:12},
  dangerTxt:{fontSize:14,fontWeight:'500'},
  footerTxt:{textAlign:'center',paddingVertical:40,fontSize:11},
});