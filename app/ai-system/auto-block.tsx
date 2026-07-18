import React from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Switch, Dimensions, Platform, ActivityIndicator } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useAIConfig } from '../../src/hooks/useAIConfig';

const { height } = Dimensions.get('window');
const isS = height < 700;

export default function AutoBlockScreen() {
  const router = useRouter();
  const C = useColors();
  const { config, isLoading, updateConfig } = useAIConfig();
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:2}, shadowOpacity:0.06, shadowRadius:10, elevation:2 };

  const toggle = (key: keyof typeof config, val: boolean) => {
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateConfig({ [key]: val });
  };

  if (isLoading) return (
    <View style={[s.root,{backgroundColor:C.BG,justifyContent:'center',alignItems:'center'}]}>
      <ActivityIndicator color={C.GREEN}/>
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
            <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Bloqueo Automático</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={[s.statusCard, { backgroundColor: C.SURFACE, borderColor: config.autoBlock ? C.GREEN+'40' : C.BORDER }, sh]}>
            <View style={s.statusRow}>
              <View style={s.statusPill}>
                <View style={[s.dot, { backgroundColor: config.autoBlock ? C.GREEN : C.TEXT3 }]} />
                <Text style={[s.statusTxt, { color: config.autoBlock ? C.GREEN : C.TEXT3 }]}>{config.autoBlock ? 'Activo' : 'Inactivo'}</Text>
              </View>
              <Ionicons name="ban" size={26} color={config.autoBlock ? C.RED : C.TEXT3} />
            </View>
            <Text style={[s.statusDesc, { color: C.TEXT2 }]}>Bloquea llamadas sospechosas automáticamente</Text>
          </View>

          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Reglas</Text>
          <View style={[s.group, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
            {[
              { key:'autoBlock'           as const, icon:'ban-outline'           as const, iconBg:C.RED_LT,   iconColor:C.RED,   title:'Bloqueo automático',         desc:'Bloquear sin intervención' },
              { key:'blockUnknown'        as const, icon:'person-remove-outline' as const, iconBg:C.AMBER_LT, iconColor:C.AMBER, title:'Bloquear desconocidos',       desc:'Números fuera de contactos' },
              { key:'blockInternational'  as const, icon:'globe-outline'         as const, iconBg:C.INFO_LT,  iconColor:C.INFO,  title:'Bloquear internacionales',    desc:'Números de otros países' },
            ].map((item, i) => (
              <View key={item.key} style={[s.item, { borderBottomColor: C.BORDER }, i===2 && { borderBottomWidth:0 }]}>
                <View style={[s.itemIco, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={18} color={item.iconColor} />
                </View>
                <View style={s.itemContent}>
                  <Text style={[s.itemTitle, { color: C.TEXT1 }]}>{item.title}</Text>
                  <Text style={[s.itemDesc, { color: C.TEXT3 }]}>{item.desc}</Text>
                </View>
                <Switch value={config[item.key] as boolean}
                  onValueChange={val => toggle(item.key, val)}
                  trackColor={{ false: C.SURFACE2, true: C.GREEN+'55' }}
                  thumbColor={config[item.key] ? C.GREEN : '#FFFFFF'} ios_backgroundColor={C.SURFACE2} />
              </View>
            ))}
          </View>
          <Text style={[s.hint, { color: C.TEXT3 }]}>La configuración se guarda automáticamente.</Text>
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
  statusRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:8},
  statusPill:{flexDirection:'row',alignItems:'center',gap:7},
  dot:{width:7,height:7,borderRadius:4}, statusTxt:{fontSize:13,fontWeight:'600'},
  statusDesc:{fontSize:13},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:10},
  group:{borderRadius:16,marginBottom:isS?22:28,borderWidth:1,overflow:'hidden'},
  item:{flexDirection:'row',alignItems:'center',padding:14,borderBottomWidth:1,gap:12},
  itemIco:{width:34,height:34,borderRadius:9,alignItems:'center',justifyContent:'center'},
  itemContent:{flex:1}, itemTitle:{fontSize:14,fontWeight:'500',marginBottom:2}, itemDesc:{fontSize:11},
  hint:{fontSize:12,textAlign:'center',lineHeight:18},
});