import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, TextInput, Alert, ActivityIndicator, Image } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useUserData } from '../src/contexts/UserContext';
import { useColors } from '../src/hooks/useColors';
import { auth, storage } from '../src/firebase/firebase';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function EditProfileScreen() {
  const router = useRouter();
  const C = useColors();
  const { userData, updateUserData } = useUserData();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUri, setAvatarUri] = useState<string|null>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showCon, setShowCon] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  useEffect(()=>{
    setFirstName(userData.firstName); setLastName(userData.lastName);
    setEmail(userData.email); setPhone(userData.phone); setAvatarUri(userData.avatarUri);
  },[userData]);

  const change = (setter: Function, val: string) => { setter(val); setHasChanges(true); };

  const handlePhoto = () => {
    if (Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const opts: any[] = [
      {text:'Cámara',onPress:async()=>{
        const {status}=await ImagePicker.requestCameraPermissionsAsync();
        if(status!=='granted')return;
        const r=await ImagePicker.launchCameraAsync({allowsEditing:true,aspect:[1,1],quality:.8});
        if(!r.canceled){setAvatarUri(r.assets[0].uri);setHasChanges(true);}
      }},
      {text:'Galería',onPress:async()=>{
        const {status}=await ImagePicker.requestMediaLibraryPermissionsAsync();
        if(status!=='granted')return;
        const r=await ImagePicker.launchImageLibraryAsync({allowsEditing:true,aspect:[1,1],quality:.8});
        if(!r.canceled){setAvatarUri(r.assets[0].uri);setHasChanges(true);}
      }},
    ];
    if(avatarUri) opts.push({text:'Eliminar foto',style:'destructive',onPress:()=>{setAvatarUri(null);setHasChanges(true);}});
    opts.push({text:'Cancelar',style:'cancel'});
    Alert.alert('Cambiar foto','Selecciona una opción',opts);
  };

  const handleSave = async () => {
    if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if(!firstName.trim()){Alert.alert('Error','El nombre es obligatorio');return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){Alert.alert('Error','Email inválido');return;}
    setIsSaving(true);
    try{
      let finalAvatarUri = avatarUri;

      // Subir foto a Firebase Storage si cambió
      if(avatarUri && avatarUri !== userData.avatarUri && !avatarUri.startsWith('https://')) {
        const user = auth.currentUser;
        if(user) {
          const response = await fetch(avatarUri);
          const blob = await response.blob();
          const storageRef = ref(storage, `avatars/${user.uid}.jpg`);
          await uploadBytes(storageRef, blob);
          finalAvatarUri = await getDownloadURL(storageRef);
        }
      }

      await updateUserData({firstName:firstName.trim(),lastName:lastName.trim(),email:email.trim(),phone:phone.trim(),avatarUri:finalAvatarUri});
      if(Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Perfil actualizado','Tus datos se guardaron correctamente',[{text:'OK',onPress:()=>{setHasChanges(false);router.back();}}]);
    }catch(e:any){Alert.alert('Error','No se pudo actualizar el perfil: ' + (e?.message ?? ''));}
    finally{setIsSaving(false);}
  };

  const handleChangePwd = async () => {
    if(!currentPassword||!newPassword||!confirmPassword){Alert.alert('Campos incompletos','Completa todos los campos');return;}
    if(newPassword.length<8){Alert.alert('Contraseña débil','Mínimo 8 caracteres');return;}
    if(newPassword!==confirmPassword){Alert.alert('Error','Las contraseñas no coinciden');return;}
    setIsSaving(true);
    try{
      const user = auth.currentUser;
      if(!user || !user.email) throw new Error('No hay sesión activa');

      // Reautenticar antes de cambiar la contraseña (requerido por Firebase)
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      if(Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Contraseña actualizada','Tu contraseña se cambió correctamente',[{text:'OK',onPress:()=>{setCurrentPassword('');setNewPassword('');setConfirmPassword('');}}]);
    }catch(e:any){
      const msg = e?.code === 'auth/wrong-password' ? 'La contraseña actual es incorrecta.' : (e?.message ?? 'No se pudo cambiar la contraseña');
      Alert.alert('Error', msg);
    }
    finally{setIsSaving(false);}
  };

  const letter = (firstName||userData.firstName||'U').charAt(0).toUpperCase();

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <View style={s.header}>
          <Pressable style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}
            onPress={()=>{
              if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              if(hasChanges){Alert.alert('Cambios sin guardar','¿Deseas salir sin guardar?',[{text:'Cancelar',style:'cancel'},{text:'Salir',style:'destructive',onPress:()=>router.back()}]);}
              else router.back();
            }}>
            <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
          </Pressable>
          <Text style={[s.headerTitle,{color:C.TEXT1}]}>Editar perfil</Text>
          <View style={{width:40,alignItems:'center',justifyContent:'center'}}>
            {hasChanges&&<View style={[s.unsavedDot,{backgroundColor:C.RED}]}/>}
          </View>
        </View>
        <ScrollView style={s.scroll} contentContainerStyle={s.content}>
          <View style={s.avatarSection}>
            <View style={s.avatarWrap}>
              {avatarUri
                ? <Image source={{uri:avatarUri}} style={s.avatarImg}/>
                : <View style={[s.avatarBg,{backgroundColor:C.GREEN_LT,borderColor:C.GREEN+'30'}]}>
                    <Text style={[s.avatarLetter,{color:C.GREEN}]}>{letter}</Text>
                  </View>
              }
              <Pressable style={[s.editAvatarBtn,{backgroundColor:C.GREEN,borderColor:C.BG}]} onPress={handlePhoto}>
                <Ionicons name="camera" size={15} color="#FFFFFF"/>
              </Pressable>
            </View>
            <Text style={[s.avatarLabel,{color:C.GREEN}]}>{avatarUri?'Cambiar foto':'Agregar foto'}</Text>
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Información personal</Text>
          <View style={[s.card,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              {icon:'person-outline',label:'Nombre',val:firstName,setter:setFirstName,placeholder:'Tu nombre',cap:'words',kb:'default'},
              {icon:'person-outline',label:'Apellido',val:lastName,setter:setLastName,placeholder:'Tu apellido',cap:'words',kb:'default'},
              {icon:'mail-outline',label:'Email',val:email,setter:setEmail,placeholder:'tu@email.com',cap:'none',kb:'email-address'},
              {icon:'call-outline',label:'Teléfono',val:phone,setter:setPhone,placeholder:'+57 300 123 4567',cap:'none',kb:'phone-pad'},
            ].map((f,i)=>(
              <View key={i} style={s.inputGroup}>
                <Text style={[s.inputLabel,{color:C.TEXT2}]}>{f.label}</Text>
                <View style={[s.inputRow,{backgroundColor:C.SURFACE2,borderColor:C.BORDER}]}>
                  <Ionicons name={f.icon as any} size={17} color={C.TEXT3}/>
                  <TextInput style={[s.input,{color:C.TEXT1}]} value={f.val}
                    onChangeText={val=>change(f.setter,val)} placeholder={f.placeholder}
                    placeholderTextColor={C.TEXT3} autoCapitalize={f.cap as any} keyboardType={f.kb as any} autoCorrect={false}/>
                </View>
              </View>
            ))}
            <Pressable style={[s.saveBtn,{backgroundColor:(!hasChanges||isSaving)?C.TEXT3:C.GREEN},(!hasChanges||isSaving)&&{shadowOpacity:0}]}
              onPress={handleSave} disabled={!hasChanges||isSaving}>
              {isSaving?<ActivityIndicator size="small" color="#FFFFFF"/>:<Ionicons name="checkmark-circle" size={17} color="#FFFFFF"/>}
              <Text style={s.saveBtnTxt}>{isSaving?'Guardando...':'Guardar cambios'}</Text>
            </Pressable>
          </View>

          <Text style={[s.secLbl,{color:C.TEXT3}]}>Cambiar contraseña</Text>
          <View style={[s.card,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
            {[
              {label:'Contraseña actual',val:currentPassword,setter:setCurrentPassword,show:showCur,setShow:setShowCur},
              {label:'Nueva contraseña',val:newPassword,setter:setNewPassword,show:showNew,setShow:setShowNew},
              {label:'Confirmar contraseña',val:confirmPassword,setter:setConfirmPassword,show:showCon,setShow:setShowCon},
            ].map((f,i)=>(
              <View key={i} style={s.inputGroup}>
                <Text style={[s.inputLabel,{color:C.TEXT2}]}>{f.label}</Text>
                <View style={[s.inputRow,{backgroundColor:C.SURFACE2,borderColor:C.BORDER}]}>
                  <Ionicons name="lock-closed-outline" size={17} color={C.TEXT3}/>
                  <TextInput style={[s.input,{color:C.TEXT1}]} value={f.val} onChangeText={f.setter}
                    placeholder="••••••••" placeholderTextColor={C.TEXT3} secureTextEntry={!f.show} autoCapitalize="none" autoCorrect={false}/>
                  <Pressable onPress={()=>f.setShow(!f.show)} hitSlop={8}>
                    <Ionicons name={f.show?'eye-off-outline':'eye-outline'} size={17} color={C.TEXT3}/>
                  </Pressable>
                </View>
              </View>
            ))}
            <View style={s.hints}>
              <View style={s.hintRow}>
                <Ionicons name={newPassword.length>=8?'checkmark-circle':'ellipse-outline'} size={13} color={newPassword.length>=8?C.GREEN:C.TEXT3}/>
                <Text style={[s.hintTxt,{color:newPassword.length>=8?C.GREEN:C.TEXT3}]}>Mínimo 8 caracteres</Text>
              </View>
              {confirmPassword.length>0&&(
                <View style={s.hintRow}>
                  <Ionicons name={newPassword===confirmPassword?'checkmark-circle':'close-circle'} size={13} color={newPassword===confirmPassword?C.GREEN:C.RED}/>
                  <Text style={[s.hintTxt,{color:newPassword===confirmPassword?C.GREEN:C.RED}]}>{newPassword===confirmPassword?'Coinciden':'No coinciden'}</Text>
                </View>
              )}
            </View>
            <Pressable style={[s.saveBtn,{backgroundColor:(!currentPassword||!newPassword)?C.TEXT3:C.RED},(!currentPassword||!newPassword)&&{shadowOpacity:0}]}
              onPress={handleChangePwd} disabled={!currentPassword||!newPassword}>
              <Ionicons name="key" size={17} color="#FFFFFF"/>
              <Text style={s.saveBtnTxt}>Cambiar contraseña</Text>
            </Pressable>
          </View>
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
  unsavedDot:{width:8,height:8,borderRadius:4},
  scroll:{flex:1}, content:{paddingHorizontal:20,paddingBottom:40},
  avatarSection:{alignItems:'center',marginBottom:28},
  avatarWrap:{position:'relative',marginBottom:10},
  avatarBg:{width:90,height:90,borderRadius:45,alignItems:'center',justifyContent:'center',borderWidth:2},
  avatarLetter:{fontSize:38,fontWeight:'500'},
  avatarImg:{width:90,height:90,borderRadius:45},
  editAvatarBtn:{position:'absolute',bottom:0,right:0,width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',borderWidth:2},
  avatarLabel:{fontSize:13,fontWeight:'500'},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:12},
  card:{borderRadius:16,padding:20,marginBottom:24,borderWidth:1},
  inputGroup:{marginBottom:14},
  inputLabel:{fontSize:13,fontWeight:'500',marginBottom:7},
  inputRow:{flexDirection:'row',alignItems:'center',gap:10,borderRadius:12,borderWidth:1,paddingHorizontal:13,height:50},
  input:{flex:1,fontSize:14},
  saveBtn:{borderRadius:12,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,paddingVertical:14,marginTop:6,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  saveBtnTxt:{fontSize:14,fontWeight:'600',color:'#FFFFFF'},
  hints:{marginTop:10,gap:7},
  hintRow:{flexDirection:'row',alignItems:'center',gap:7},
  hintTxt:{fontSize:12},
});