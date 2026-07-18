import React from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, Platform, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useNotificationsStore, type AppNotification, type NotificationType } from '../../src/contexts/NotificationsStore';

const META: Record<NotificationType, { icon: any; bgKey: string; colorKey: string }> = {
  threat:   { icon: 'warning',            bgKey: 'RED_LT',   colorKey: 'RED'   },
  deepfake: { icon: 'eye-off',            bgKey: 'AMBER_LT', colorKey: 'AMBER' },
  success:  { icon: 'checkmark-circle',   bgKey: 'GREEN_LT', colorKey: 'GREEN' },
  info:     { icon: 'information-circle', bgKey: 'INFO_LT',  colorKey: 'INFO'  },
};

const fmt = (ts: number) => {
  const m = Math.floor((Date.now()-ts)/60000);
  const h = Math.floor(m/60), d = Math.floor(h/24);
  if (m<1) return 'Ahora';
  if (m<60) return `Hace ${m}m`;
  if (h<24) return `Hace ${h}h`;
  return `Hace ${d}d`;
};

export default function NotificationsScreen() {
  const router = useRouter();
  const C = useColors();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotificationsStore();
  const sh = { shadowColor:C.TEXT1, shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:6, elevation:1 };
  const tap = () => { if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={[s.header,{backgroundColor:C.BG}]}>
          <Pressable onPress={()=>{tap();router.back();}}
            style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:0.6}]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <View style={s.hCenter}>
            <Text style={[s.title,{color:C.TEXT1}]}>Notificaciones</Text>
            {unreadCount>0 && (
              <View style={[s.badge,{backgroundColor:C.RED}]}>
                <Text style={s.badgeTxt}>{unreadCount}</Text>
              </View>
            )}
          </View>
          {notifications.length>0
            ? <Pressable onPress={()=>{tap();Alert.alert('Limpiar','¿Eliminar todas?',[{text:'Cancelar',style:'cancel'},{text:'Limpiar',style:'destructive',onPress:clearAll}]);}}>
                <Text style={[s.clearTxt,{color:C.RED}]}>Limpiar</Text>
              </Pressable>
            : <View style={{width:52}}/>
          }
        </View>

        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
          {unreadCount>0 && (
            <Pressable onPress={()=>{tap();markAllAsRead();}} style={[s.markRow,{borderColor:C.BORDER}]}>
              <Ionicons name="checkmark-done-outline" size={15} color={C.GREEN}/>
              <Text style={[s.markTxt,{color:C.GREEN}]}>Marcar todas como leídas</Text>
            </Pressable>
          )}

          {notifications.length===0 && (
            <View style={s.empty}>
              <View style={[s.emptyIco,{backgroundColor:C.SURFACE2}]}>
                <Ionicons name="notifications-off-outline" size={36} color={C.TEXT3}/>
              </View>
              <Text style={[s.emptyTitle,{color:C.TEXT1}]}>Sin notificaciones</Text>
              <Text style={[s.emptyDesc,{color:C.TEXT3}]}>
                Cuando GiborSec detecte una amenaza{'\n'}aparecerá aquí automáticamente
              </Text>
            </View>
          )}

          {notifications.map((n:AppNotification)=>{
            const meta = META[n.type];
            const bg    = (C as any)[meta.bgKey];
            const color = (C as any)[meta.colorKey];
            return (
              <Pressable key={n.id}
                style={({pressed})=>[s.card,{backgroundColor:n.read?C.BG:C.SURFACE,borderColor:C.BORDER},sh,pressed&&{opacity:0.75}]}
                onPress={()=>{tap();markAsRead(n.id);}}>
                <View style={[s.ico,{backgroundColor:bg}]}>
                  <Ionicons name={meta.icon} size={20} color={color}/>
                </View>
                <View style={s.body}>
                  <View style={s.row}>
                    <Text style={[s.cardTitle,{color:C.TEXT1}]} numberOfLines={1}>{n.title}</Text>
                    <Text style={[s.time,{color:C.TEXT3}]}>{fmt(n.timestamp)}</Text>
                  </View>
                  <Text style={[s.msg,{color:C.TEXT2}]} numberOfLines={2}>{n.message}</Text>
                </View>
                {!n.read && <View style={[s.dot,{backgroundColor:C.GREEN}]}/>}
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},
  header:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',paddingTop:Platform.OS==='ios'?62:52,paddingBottom:14,paddingHorizontal:20},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  hCenter:{flexDirection:'row',alignItems:'center',gap:8},
  title:{fontSize:17,fontWeight:'500'},
  badge:{minWidth:20,height:20,borderRadius:10,alignItems:'center',justifyContent:'center',paddingHorizontal:6},
  badgeTxt:{color:'#fff',fontSize:11,fontWeight:'700'},
  clearTxt:{fontSize:13,fontWeight:'500',paddingHorizontal:4},
  content:{paddingHorizontal:20,paddingBottom:40,paddingTop:8},
  markRow:{flexDirection:'row',alignItems:'center',gap:7,paddingVertical:12,marginBottom:12,borderBottomWidth:1},
  markTxt:{fontSize:13,fontWeight:'500'},
  card:{flexDirection:'row',alignItems:'flex-start',gap:12,borderRadius:14,padding:14,marginBottom:8,borderWidth:1},
  ico:{width:40,height:40,borderRadius:20,alignItems:'center',justifyContent:'center',flexShrink:0},
  body:{flex:1},
  row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:4},
  cardTitle:{fontSize:14,fontWeight:'500',flex:1,marginRight:8},
  time:{fontSize:11,flexShrink:0},
  msg:{fontSize:13,lineHeight:18},
  dot:{width:8,height:8,borderRadius:4,marginTop:4,flexShrink:0},
  empty:{alignItems:'center',paddingTop:80,gap:14},
  emptyIco:{width:80,height:80,borderRadius:40,alignItems:'center',justifyContent:'center'},
  emptyTitle:{fontSize:17,fontWeight:'500'},
  emptyDesc:{fontSize:14,textAlign:'center',lineHeight:22},
});