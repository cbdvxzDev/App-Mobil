import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, StatusBar, Platform, Dimensions, ScrollView, Animated, Linking, Alert, TextInput } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useColors } from '../src/hooks/useColors';
import { analyzeUrl } from '../src/services/aiAnalysisService';

const { height, width } = Dimensions.get('window');
const isS = height < 700;
type ScanMode = 'qr'|'link'|null;

export default function UniversalScanScreen() {
  const router = useRouter();
  const C = useColors();
  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState<ScanMode>(null);
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [linkInput, setLinkInput] = useState('');
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const sh = {shadowColor:C.TEXT1,shadowOffset:{width:0,height:2},shadowOpacity:0.06,shadowRadius:10,elevation:2};

  useEffect(()=>{
    if(scanning&&!scanned&&mode==='qr'){
      Animated.loop(Animated.timing(scanLineAnim,{toValue:1,duration:2000,useNativeDriver:true})).start();
    } else { scanLineAnim.setValue(0); }
  },[scanning,scanned,mode]);

  const startQR = async () => {
    if(!permission?.granted){const {granted}=await requestPermission();if(!granted){Alert.alert('Permiso necesario','GiborSec necesita acceso a la cámara');return;}}
    if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMode('qr');setScanning(true);setScanned(false);setResult(null);
  };

  const startLink = () => {
    if(Platform.OS==='ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMode('link');setResult(null);
  };

  const handleBarCode = ({data}:{type:string;data:string}) => {
    if(scanned)return;
    setScanned(true);
    if(Platform.OS==='ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    analyzeURL(data);
  };

  const analyzeURL = async (url: string) => {
    setScanning(true);
    try {
      const analysis = await analyzeUrl(url);

      setResult({
        status: analysis.status,
        type: analysis.status === 'safe' ? 'Sitio verificado' : 'Sitio no verificado',
        url: analysis.url,
        domain: analysis.domain,
        phishingRisk: analysis.phishingRisk,
        ssl: analysis.ssl,
        malware: analysis.malware,
        isTrusted: analysis.status === 'safe' && analysis.aiScore < 1,
        threatLevel: analysis.threatLevel,
        reports: analysis.reports,
        aiScore: analysis.aiScore.toFixed(1),
        warnings: analysis.threats.map(t => `⚠️ ${t}`),
      });

      if (Platform.OS === 'ios') {
        Haptics.notificationAsync(
          analysis.status === 'safe'
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Warning
        );
      }
    } catch (err) {
      Alert.alert('Error', 'No se pudo analizar el enlace. Verifica tu conexión.');
    } finally {
      setScanning(false);
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: .97, duration: 80, useNativeDriver: true }),
        Animated.timing(scaleAnim, { toValue: 1, duration: 80, useNativeDriver: true }),
      ]).start();
    }
  };

  const reset = () => {setResult(null);setScanning(false);setScanned(false);setMode(null);setLinkInput('');};
  const scanLineTranslate = scanLineAnim.interpolate({inputRange:[0,1],outputRange:[-100,100]});
  const safeColor = result?.status==='safe' ? C.GREEN : C.RED;
  const safeBg    = result?.status==='safe' ? C.GREEN_LT : C.RED_LT;

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG}/>
      <View style={[s.root,{backgroundColor:C.BG}]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          <View style={s.header}>
            <Pressable onPress={()=>{if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);router.back();}}
              style={({pressed})=>[s.back,{backgroundColor:C.SURFACE,borderColor:C.BORDER},pressed&&{opacity:.6}]}>
              <Ionicons name="arrow-back" size={22} color={C.TEXT1}/>
            </Pressable>
            <View style={{flex:1}}>
              <Text style={[s.title,{color:C.TEXT1}]}>Verificador</Text>
              <Text style={[s.subtitle,{color:C.TEXT3}]}>QR codes y links sospechosos</Text>
            </View>
          </View>

          {!mode&&!result&&(
            <>
              <Text style={[s.secLbl,{color:C.TEXT3}]}>Selecciona método</Text>
              <View style={s.modeRow}>
                {[
                  {icon:'qr-code-outline' as const,color:C.INFO,bg:C.INFO_LT,title:'Escanear QR',desc:'Verifica códigos QR con la cámara',onPress:startQR},
                  {icon:'link-outline' as const,color:C.AMBER,bg:C.AMBER_LT,title:'Verificar link',desc:'Pega links de SMS, email o chat',onPress:startLink},
                ].map((m,i)=>(
                  <Pressable key={i} style={({pressed})=>[s.modeCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh],pressed&&{opacity:.8}]} onPress={m.onPress}>
                    <View style={[s.modeIco,{backgroundColor:m.bg}]}>
                      <Ionicons name={m.icon} size={28} color={m.color}/>
                    </View>
                    <Text style={[s.modeTitle,{color:C.TEXT1}]}>{m.title}</Text>
                    <Text style={[s.modeDesc,{color:C.TEXT3}]}>{m.desc}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[s.secLbl,{color:C.TEXT3}]}>Protégete de</Text>
              {[
                {icon:'mail-outline' as const,color:C.RED,bg:C.RED_LT,title:'Emails de phishing',desc:'Links falsos de bancos y servicios'},
                {icon:'chatbubble-outline' as const,color:C.AMBER,bg:C.AMBER_LT,title:'SMS fraudulentos',desc:'Mensajes urgentes con links maliciosos'},
                {icon:'card-outline' as const,color:C.INFO,bg:C.INFO_LT,title:'QR de pago falsos',desc:'Códigos que roban tu dinero'},
              ].map((item,i)=>(
                <View key={i} style={[s.infoCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
                  <View style={[s.infoIco,{backgroundColor:item.bg}]}>
                    <Ionicons name={item.icon} size={20} color={item.color}/>
                  </View>
                  <View style={{flex:1}}>
                    <Text style={[s.infoTitle,{color:C.TEXT1}]}>{item.title}</Text>
                    <Text style={[s.infoDesc,{color:C.TEXT3}]}>{item.desc}</Text>
                  </View>
                </View>
              ))}
            </>
          )}

          {mode==='qr'&&scanning&&!result&&(
            <View style={s.cameraSection}>
              <CameraView style={s.camera} facing="back"
                barcodeScannerSettings={{barcodeTypes:['qr']}}
                onBarcodeScanned={scanned?undefined:handleBarCode}>
                <View style={s.cameraOverlay}>
                  {(['TL','TR','BL','BR'] as const).map(c=>(
                    <View key={c} style={[s.corner,s[`corner${c}` as keyof typeof s] as any,{borderColor:C.GREEN}]}/>
                  ))}
                  {!scanned&&<Animated.View style={[s.scanLine,{backgroundColor:C.GREEN,transform:[{translateY:scanLineTranslate}]}]}/>}
                  <View style={s.cameraHint}>
                    <Text style={s.cameraHintTxt}>{scanned?'Analizando...':'Posiciona el QR dentro del marco'}</Text>
                  </View>
                </View>
              </CameraView>
              <Pressable style={({pressed})=>[s.cancelBtn,{backgroundColor:C.RED_LT,borderColor:C.RED+'40'},pressed&&{opacity:.8}]} onPress={reset}>
                <Ionicons name="close" size={18} color={C.RED}/>
                <Text style={[s.cancelBtnTxt,{color:C.RED}]}>Cancelar</Text>
              </Pressable>
            </View>
          )}

          {mode==='link'&&!result&&(
            <View>
              <Text style={[s.secLbl,{color:C.TEXT3}]}>Pega el link sospechoso</Text>
              <View style={[s.warningBanner,{backgroundColor:C.AMBER_LT,borderColor:C.AMBER+'30'}]}>
                <Ionicons name="warning" size={18} color={C.AMBER}/>
                <Text style={[s.warningTxt,{color:C.AMBER}]}>No abras el link hasta verificarlo</Text>
              </View>
              <View style={[s.linkInputCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER},...[sh]]}>
                <TextInput style={[s.linkInput,{color:C.TEXT1}]}
                  placeholder="https://ejemplo-sospechoso.com" placeholderTextColor={C.TEXT3}
                  value={linkInput} onChangeText={setLinkInput} multiline autoCapitalize="none" autoCorrect={false} keyboardType="url"/>
                {linkInput.length>0&&(
                  <Pressable onPress={()=>setLinkInput('')} style={s.clearBtn}>
                    <Ionicons name="close-circle" size={18} color={C.TEXT3}/>
                  </Pressable>
                )}
              </View>
              <Pressable style={({pressed})=>[s.verifyBtn,{backgroundColor:!linkInput.trim()?C.TEXT3:C.GREEN},pressed&&linkInput.trim()&&{opacity:.87}]}
                onPress={()=>{if(!linkInput.trim()){Alert.alert('Error','Ingresa un link');return;}if(Platform.OS==='ios')Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);analyzeURL(linkInput);}}
                disabled={!linkInput.trim()}>
                <Ionicons name="shield-checkmark" size={18} color="#FFFFFF"/>
                <Text style={s.verifyBtnTxt}>Verificar con IA</Text>
              </Pressable>
              <Pressable style={({pressed})=>[s.backBtn,pressed&&{opacity:.7}]} onPress={reset}>
                <Text style={[s.backBtnTxt,{color:C.TEXT3}]}>← Cambiar método</Text>
              </Pressable>
            </View>
          )}

          {result&&(
            <Animated.View style={[s.resultCard,{backgroundColor:C.SURFACE,borderColor:C.BORDER,transform:[{scale:scaleAnim}]},...[sh]]}>
              <View style={[s.resultHeader,{backgroundColor:safeBg}]}>
                <View style={[s.resultIconBg,{backgroundColor:safeColor+'20'}]}>
                  <Ionicons name={result.status==='safe'?'shield-checkmark':'warning'} size={48} color={safeColor}/>
                </View>
                <Text style={[s.resultStatus,{color:safeColor}]}>{result.status==='safe'?(result.isTrusted?'✓ Sitio confiable':'Parece seguro'):'⚠️ PELIGRO DETECTADO'}</Text>
                <Text style={[s.resultType,{color:C.TEXT2}]}>{result.type}</Text>
              </View>
              {result.warnings?.length>0&&(
                <View style={s.warningsSection}>
                  {result.warnings.map((w:string,i:number)=>(
                    <View key={i} style={[s.warningItem,{backgroundColor:C.AMBER_LT,borderColor:C.AMBER+'30'}]}>
                      <Text style={[s.warningItemTxt,{color:C.AMBER}]}>{w}</Text>
                    </View>
                  ))}
                </View>
              )}
              <View style={[s.urlSection,{borderTopColor:C.BORDER}]}>
                <Text style={[s.urlLabel,{color:C.TEXT3}]}>Destino</Text>
                <View style={[s.urlBox,{backgroundColor:C.SURFACE2}]}>
                  <Ionicons name={result.ssl?'lock-closed':'lock-open'} size={15} color={result.ssl?C.GREEN:C.RED}/>
                  <Text style={[s.urlTxt,{color:C.TEXT1}]} numberOfLines={2}>{result.url}</Text>
                </View>
                <Text style={[s.domainTxt,{color:C.TEXT3}]}>Dominio: {result.domain}</Text>
              </View>
              <View style={[s.analysisSection,{borderTopColor:C.BORDER}]}>
                <Text style={[s.analysisTitle,{color:C.TEXT1}]}>Análisis de amenaza</Text>
                {[
                  {icon:'fish' as const,iconColor:C.AMBER,label:'Riesgo phishing',value:result.phishingRisk,valueColor:result.status==='safe'?C.GREEN:C.RED},
                  {icon:'bug' as const,iconColor:C.RED,label:'Malware',value:result.malware?'Detectado':'Limpio',valueColor:result.malware?C.RED:C.GREEN},
                  {icon:'flag' as const,iconColor:C.INFO,label:'Reportes',value:`${result.reports}`,valueColor:C.TEXT1},
                  {icon:'analytics' as const,iconColor:C.GREEN,label:'Score IA',value:`${result.aiScore}/10`,valueColor:C.TEXT1},
                ].map((row,i)=>(
                  <View key={i} style={[s.analysisRow,{borderBottomColor:C.BORDER},i===3&&{borderBottomWidth:0}]}>
                    <View style={s.analysisLeft}>
                      <View style={[s.analysisIco,{backgroundColor:row.iconColor+'18'}]}>
                        <Ionicons name={row.icon} size={16} color={row.iconColor}/>
                      </View>
                      <Text style={[s.analysisLabel,{color:C.TEXT2}]}>{row.label}</Text>
                    </View>
                    <Text style={[s.analysisValue,{color:row.valueColor}]}>{row.value}</Text>
                  </View>
                ))}
              </View>
              <View style={[s.threatBadge,{backgroundColor:safeBg,borderColor:safeColor+'40'}]}>
                <Ionicons name="shield-checkmark" size={15} color={safeColor}/>
                <Text style={[s.threatBadgeTxt,{color:safeColor}]}>Nivel de amenaza: {result.threatLevel}</Text>
              </View>
              <View style={s.resultActions}>
                {result.status==='safe'?(
                  <>
                    <Pressable style={({pressed})=>[s.actionBtn,{backgroundColor:C.GREEN},pressed&&{opacity:.9}]}
                      onPress={()=>{try{Linking.openURL(result.url);}catch{Alert.alert('Error','No se pudo abrir el enlace');}}}>
                      <Ionicons name="open-outline" size={17} color="#FFFFFF"/>
                      <Text style={s.actionBtnTxt}>Abrir enlace</Text>
                    </Pressable>
                    <Pressable style={({pressed})=>[s.actionBtn,{backgroundColor:C.INFO_LT,borderWidth:1,borderColor:C.INFO+'40'},pressed&&{opacity:.8}]} onPress={reset}>
                      <Ionicons name="refresh" size={17} color={C.INFO}/>
                      <Text style={[s.actionBtnTxt,{color:C.INFO}]}>Nueva verificación</Text>
                    </Pressable>
                  </>
                ):(
                  <>
                    <Pressable style={({pressed})=>[s.actionBtn,{backgroundColor:C.RED},pressed&&{opacity:.9}]}
                      onPress={()=>{if(Platform.OS==='ios')Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);Alert.alert('Reportado','Gracias por ayudar a mantener GiborSec seguro');}}>
                      <Ionicons name="warning" size={17} color="#FFFFFF"/>
                      <Text style={s.actionBtnTxt}>Reportar amenaza</Text>
                    </Pressable>
                    <Pressable style={({pressed})=>[s.actionBtn,{backgroundColor:C.INFO_LT,borderWidth:1,borderColor:C.INFO+'40'},pressed&&{opacity:.8}]} onPress={reset}>
                      <Ionicons name="refresh" size={17} color={C.INFO}/>
                      <Text style={[s.actionBtnTxt,{color:C.INFO}]}>Nueva verificación</Text>
                    </Pressable>
                  </>
                )}
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  root:{flex:1},scroll:{paddingTop:Platform.OS==='ios'?(isS?52:62):52,paddingHorizontal:20,paddingBottom:40},
  header:{flexDirection:'row',alignItems:'center',marginBottom:24,gap:14},
  back:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',borderWidth:1},
  title:{fontSize:isS?20:22,fontWeight:'500',marginBottom:2,letterSpacing:-0.2},subtitle:{fontSize:12},
  secLbl:{fontSize:11,fontWeight:'500',letterSpacing:0.8,textTransform:'uppercase',marginBottom:14},
  modeRow:{flexDirection:'row',gap:12,marginBottom:32},
  modeCard:{flex:1,borderRadius:16,padding:isS?20:24,borderWidth:1,alignItems:'center'},
  modeIco:{width:isS?60:68,height:isS?60:68,borderRadius:isS?30:34,alignItems:'center',justifyContent:'center',marginBottom:14},
  modeTitle:{fontSize:13,fontWeight:'500',marginBottom:5,textAlign:'center'},modeDesc:{fontSize:11,textAlign:'center',lineHeight:16},
  infoCard:{flexDirection:'row',alignItems:'center',borderRadius:13,padding:14,marginBottom:9,gap:12,borderWidth:1},
  infoIco:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center'},
  infoTitle:{fontSize:13,fontWeight:'500',marginBottom:3},infoDesc:{fontSize:12},
  cameraSection:{marginBottom:24},
  camera:{width:'100%',aspectRatio:1,borderRadius:18,overflow:'hidden'},
  cameraOverlay:{flex:1,backgroundColor:'transparent',justifyContent:'center',alignItems:'center'},
  corner:{position:'absolute',width:28,height:28},
  cornerTL:{top:20,left:20,borderTopWidth:3,borderLeftWidth:3,borderTopLeftRadius:7},
  cornerTR:{top:20,right:20,borderTopWidth:3,borderRightWidth:3,borderTopRightRadius:7},
  cornerBL:{bottom:20,left:20,borderBottomWidth:3,borderLeftWidth:3,borderBottomLeftRadius:7},
  cornerBR:{bottom:20,right:20,borderBottomWidth:3,borderRightWidth:3,borderBottomRightRadius:7},
  scanLine:{position:'absolute',width:'80%',height:2,shadowOpacity:0.8,shadowRadius:8,elevation:4},
  cameraHint:{position:'absolute',bottom:26,backgroundColor:'rgba(0,0,0,0.7)',paddingHorizontal:18,paddingVertical:10,borderRadius:12},
  cameraHintTxt:{color:'#FFFFFF',fontSize:13,fontWeight:'500'},
  cancelBtn:{flexDirection:'row',alignItems:'center',justifyContent:'center',marginTop:14,paddingVertical:13,borderRadius:12,gap:8,borderWidth:1},
  cancelBtnTxt:{fontSize:14,fontWeight:'500'},
  warningBanner:{flexDirection:'row',alignItems:'center',paddingVertical:11,paddingHorizontal:14,borderRadius:12,gap:10,marginBottom:16,borderWidth:1},
  warningTxt:{flex:1,fontSize:13,fontWeight:'500'},
  linkInputCard:{borderRadius:14,padding:14,borderWidth:1,marginBottom:14,minHeight:90},
  linkInput:{fontSize:13,lineHeight:20},clearBtn:{position:'absolute',top:14,right:14},
  verifyBtn:{borderRadius:13,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,paddingVertical:15,marginBottom:14,shadowOffset:{width:0,height:3},shadowOpacity:0.25,shadowRadius:8,elevation:4},
  verifyBtnTxt:{fontSize:15,fontWeight:'600',color:'#FFFFFF'},
  backBtn:{alignItems:'center',paddingVertical:10},backBtnTxt:{fontSize:13,fontWeight:'500'},
  resultCard:{borderRadius:20,overflow:'hidden',borderWidth:1,marginBottom:28},
  resultHeader:{padding:24,alignItems:'center'},
  resultIconBg:{width:88,height:88,borderRadius:44,alignItems:'center',justifyContent:'center',marginBottom:14},
  resultStatus:{fontSize:20,fontWeight:'500',marginBottom:4,letterSpacing:-0.2},resultType:{fontSize:13},
  warningsSection:{padding:16,paddingTop:0},
  warningItem:{paddingVertical:9,paddingHorizontal:12,borderRadius:9,marginBottom:7,borderWidth:1},warningItemTxt:{fontSize:12,fontWeight:'500'},
  urlSection:{padding:18,borderTopWidth:1},
  urlLabel:{fontSize:11,fontWeight:'500',letterSpacing:0.8,marginBottom:9},
  urlBox:{flexDirection:'row',alignItems:'center',padding:11,borderRadius:9,gap:9,marginBottom:6},
  urlTxt:{flex:1,fontSize:12},domainTxt:{fontSize:11},
  analysisSection:{padding:18,borderTopWidth:1},analysisTitle:{fontSize:13,fontWeight:'500',marginBottom:12},
  analysisRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingVertical:10,borderBottomWidth:1},
  analysisLeft:{flexDirection:'row',alignItems:'center',gap:10},
  analysisIco:{width:30,height:30,borderRadius:8,alignItems:'center',justifyContent:'center'},
  analysisLabel:{fontSize:13},analysisValue:{fontSize:13,fontWeight:'500'},
  threatBadge:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:7,padding:11,margin:18,marginTop:0,borderRadius:11,borderWidth:1},
  threatBadgeTxt:{fontSize:13,fontWeight:'500'},
  resultActions:{flexDirection:'row',padding:18,paddingTop:4,gap:10},
  actionBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',paddingVertical:13,borderRadius:11,gap:7},
  actionBtnTxt:{fontSize:13,fontWeight:'600',color:'#FFFFFF'},
});