import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, StatusBar } from 'react-native';
import { SplashAnimation } from '../src/components/SplashAnimation';
import { useColors } from '../src/hooks/useColors';

export default function TestSplashScreen() {
  const C = useColors();
  const [showSplash, setShowSplash] = useState(false);

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <Text style={[s.title,{color:C.TEXT1}]}>Test Splash Animation</Text>
        <Text style={[s.subtitle,{color:C.TEXT3}]}>Pantalla de prueba</Text>
        <Pressable style={({pressed})=>[s.btn,{backgroundColor:C.GREEN},pressed&&{opacity:.87}]}
          onPress={()=>setShowSplash(true)}>
          <Text style={s.btnTxt}>Ver Splash (3 segundos)</Text>
        </Pressable>
        <Pressable style={({pressed})=>[s.btn,{backgroundColor:C.INFO},pressed&&{opacity:.87}]}
          onPress={()=>setShowSplash(true)}>
          <Text style={s.btnTxt}>Ver Splash (5 segundos)</Text>
        </Pressable>
        <SplashAnimation visible={showSplash} duration={5000} onFinish={()=>setShowSplash(false)}/>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1,justifyContent:'center',alignItems:'center',padding:24},
  title:{fontSize:22,fontWeight:'500',marginBottom:6,letterSpacing:-0.3},
  subtitle:{fontSize:13,marginBottom:40,textAlign:'center'},
  btn:{paddingHorizontal:32,paddingVertical:15,borderRadius:13,marginBottom:14,width:'100%',maxWidth:300,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  btnTxt:{color:'#FFFFFF',fontSize:15,fontWeight:'600',textAlign:'center'},
});