import React, { useState } from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, Pressable, TextInput, Alert, Platform, Keyboard } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../src/hooks/useColors';
import { useAuth } from '../../src/hooks/useAuth';
import { Linking } from 'react-native';

export default function ContactSupportScreen() {
  const router = useRouter();
  const C = useColors();
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!subject.trim() || !message.trim()) {
      if (Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Error','Completa todos los campos'); return;
    }
    setSending(true);
    Keyboard.dismiss();
    try {
      const body = encodeURIComponent(
        `Usuario: ${user?.email ?? 'No autenticado'}\n\n${message.trim()}`
      );
      const subjectEncoded = encodeURIComponent(`[GiborSec] ${subject.trim()}`);
      const mailUrl = `mailto:soporte@giborsec.com?subject=${subjectEncoded}&body=${body}`;
      const canOpen = await Linking.canOpenURL(mailUrl);
      if (canOpen) {
        await Linking.openURL(mailUrl);
        Alert.alert('Listo','Se abrió tu cliente de correo con el mensaje listo para enviar.',[{text:'OK',onPress:()=>{setSubject('');setMessage('');router.back();}}]);
      } else {
        Alert.alert('Correo no disponible','No tienes una app de correo configurada. Escríbenos a soporte@giborsec.com');
      }
    } catch {
      Alert.alert('Error','No se pudo abrir el correo. Escríbenos directamente a soporte@giborsec.com');
    } finally { setSending(false); }
  };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}
            style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Contactar Soporte</Text>
          <View style={{width:40}}/>
        </View>
        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={[s.label,{color:C.TEXT2}]}>Asunto</Text>
          <View style={[s.inputRow,{backgroundColor:C.SURFACE2,borderColor:C.BORDER}]}>
            <Ionicons name="chatbubble-outline" size={17} color={C.TEXT3}/>
            <TextInput style={[s.input,{color:C.TEXT1}]} placeholder="¿En qué podemos ayudarte?"
              placeholderTextColor={C.TEXT3} value={subject} onChangeText={setSubject} maxLength={80}/>
          </View>
          <Text style={[s.label,{color:C.TEXT2}]}>Mensaje</Text>
          <TextInput style={[s.textarea,{backgroundColor:C.SURFACE2,borderColor:C.BORDER,color:C.TEXT1}]}
            placeholder="Describe tu consulta con detalle..." placeholderTextColor={C.TEXT3}
            value={message} onChangeText={setMessage} multiline maxLength={500}/>
          <Text style={[s.counter,{color:C.TEXT3}]}>{message.length}/500</Text>
          <Pressable style={({pressed})=>[s.btn,{backgroundColor:(!subject||!message)?C.TEXT3:C.GREEN},pressed&&{opacity:.87}]}
            onPress={send} disabled={!subject||!message}>
            <Ionicons name="send" size={16} color="#FFFFFF"/>
            <Text style={s.btnTxt}>{sending ? 'Abriendo correo...' : 'Enviar mensaje'}</Text>
          </Pressable>
          <Text style={[s.info,{color:C.TEXT3}]}>Responderemos en 24-48 horas hábiles.</Text>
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
  content:{padding:20,paddingTop:8,paddingBottom:40},
  label:{fontSize:13,fontWeight:'500',marginBottom:8,marginTop:16},
  inputRow:{flexDirection:'row',alignItems:'center',gap:10,borderRadius:13,borderWidth:1,paddingHorizontal:14,height:52,marginBottom:4},
  input:{flex:1,fontSize:14},
  textarea:{borderRadius:13,borderWidth:1,padding:14,fontSize:14,minHeight:130,textAlignVertical:'top',marginBottom:6},
  counter:{fontSize:11,textAlign:'right',marginBottom:22},
  btn:{borderRadius:13,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,paddingVertical:15,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  btnTxt:{fontSize:15,fontWeight:'600',color:'#FFFFFF'},
  info:{fontSize:12,textAlign:'center',marginTop:16},
});