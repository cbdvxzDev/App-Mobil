// app/detection.tsx
// CAMBIO: reemplaza colores hardcodeados por useColors() para soporte correcto de modo oscuro.

import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, StatusBar, Platform, Modal, Share, Alert } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useColors } from '../src/hooks/useColors';

export default function DetectionDetailScreen() {
  const router = useRouter();
  const C = useColors();
  const [showReport, setShowReport] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const callData = {
    number: '+57 300 XXX 4567',
    time:   '10 Enero 2026, 14:30',
    duration: '2:34',
    location: 'Bogotá, Colombia',
    carrier:  'Claro',
    confidence: 97,
    result: 'Bloqueada',
    aiAnalysis: { voicePattern: 97, frequency: 85, authenticity: 15, deepfake: true, reason: 'Voz sintética detectada' },
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: `🛡️ REPORTE GIBORSEC\n📞 ${callData.number}\n📅 ${callData.time}\n⚡ ${callData.result}\n🤖 Confianza: ${callData.confidence}%\n🔐 Protegido por GiborSec`, title: 'Reporte GiborSec' });
    } catch {}
  };

  const handleBlock = () => {
    Alert.alert('Bloquear permanentemente', `¿Deseas bloquear ${callData.number}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Bloquear', style: 'destructive', onPress: () => { setIsBlocked(true); router.back(); } },
    ]);
  };

  const shadow = {
    shadowColor: C.TEXT1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  };

  return (
    <>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.root, { backgroundColor: C.BG }]}>

        <View style={[s.header, { borderBottomColor: C.BORDER }]}>
          <Pressable
            style={({ pressed }) => [s.back, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.6 }]}
            onPress={() => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); router.back(); }}
          >
            <Ionicons name="arrow-back" size={22} color={C.TEXT1} />
          </Pressable>
          <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Detección</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

          {/* Ícono */}
          <View style={s.iconSection}>
            <View style={[s.iconCircle, { backgroundColor: C.RED_LT, borderColor: C.RED + '33' }]}>
              <Ionicons name="warning" size={56} color={C.RED} />
            </View>
          </View>

          {/* Estado */}
          <View style={s.statusSection}>
            <View style={[s.statusBadge, { backgroundColor: C.RED_LT, borderColor: C.RED + '33' }]}>
              <Text style={[s.statusTxt, { color: C.RED }]}>BLOQUEADO</Text>
            </View>
            <Text style={[s.title, { color: C.TEXT1 }]}>Voz sintética detectada</Text>
            <Text style={[s.subtitle, { color: C.TEXT2 }]}>
              La IA bloqueó automáticamente{'\n'}esta llamada sospechosa
            </Text>
          </View>

          {/* Detalles */}
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Detalles</Text>
          <View style={[s.card, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, shadow]}>
            {[
              { icon: 'time-outline'             as const, iconBg: C.INFO_LT,  iconColor: C.INFO,  label: 'Fecha y hora',       value: '10 Enero 2026, 14:30'  },
              { icon: 'call-outline'             as const, iconBg: C.INFO_LT,  iconColor: C.INFO,  label: 'Número bloqueado',    value: '+57 300 XXX 4567'      },
              { icon: 'analytics-outline'        as const, iconBg: C.RED_LT,   iconColor: C.RED,   label: 'Confianza IA',        value: '97% Deepfake', valueColor: C.RED },
              { icon: 'shield-checkmark-outline' as const, iconBg: C.GREEN_LT, iconColor: C.GREEN, label: 'Tipo de amenaza',     value: 'Voz sintética (IA)'    },
            ].map((row, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={[s.divider, { backgroundColor: C.BORDER }]} />}
                <View style={s.detailRow}>
                  <View style={[s.detailIco, { backgroundColor: row.iconBg }]}>
                    <Ionicons name={row.icon} size={18} color={row.iconColor} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.detailLabel, { color: C.TEXT3 }]}>{row.label}</Text>
                    <Text style={[s.detailValue, { color: row.valueColor ?? C.TEXT1 }]}>{row.value}</Text>
                  </View>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Análisis IA */}
          <Text style={[s.secLbl, { color: C.TEXT3 }]}>Análisis IA</Text>
          <View style={[s.card, { backgroundColor: C.AMBER_LT, borderColor: C.AMBER + '33' }, shadow]}>
            {[
              { label: 'Patrón de voz',      pct: 97, color: C.RED,   note: 'Altamente anormal' },
              { label: 'Frecuencia de audio', pct: 85, color: C.AMBER, note: 'Sospechosa'         },
              { label: 'Autenticidad',        pct: 15, color: C.GREEN, note: 'Muy baja'            },
            ].map((m, i) => (
              <React.Fragment key={i}>
                {i > 0 && <View style={[s.divider, { backgroundColor: C.AMBER + '33' }]} />}
                <View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                    <Text style={[s.metricLabel, { color: C.TEXT1 }]}>{m.label}</Text>
                    <Text style={[s.metricPct, { color: m.color }]}>{m.pct}%</Text>
                  </View>
                  <View style={[s.progressBg, { backgroundColor: C.SURFACE2 }]}>
                    <View style={[s.progressFill, { width: `${m.pct}%` as any, backgroundColor: m.color }]} />
                  </View>
                  <Text style={[s.metricNote, { color: C.TEXT2 }]}>{m.note}</Text>
                </View>
              </React.Fragment>
            ))}
          </View>

          {/* Acciones */}
          <View style={s.actions}>
            <Pressable
              style={({ pressed }) => [s.primaryBtn, { backgroundColor: C.INFO, shadowColor: C.INFO }, pressed && { opacity: 0.9 }]}
              onPress={() => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowReport(true); }}
            >
              <Ionicons name="document-text-outline" size={18} color="#FFFFFF" />
              <Text style={s.primaryBtnTxt}>Ver reporte completo</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [s.dangerBtn, { borderColor: C.RED + '55' }, pressed && { opacity: 0.9 }]}
              onPress={handleBlock}
            >
              <Ionicons name="ban-outline" size={18} color={C.RED} />
              <Text style={[s.dangerBtnTxt, { color: C.RED }]}>Bloquear permanentemente</Text>
            </Pressable>
          </View>

        </ScrollView>
      </View>

      {/* Modal Reporte Completo */}
      <Modal visible={showReport} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowReport(false)}>
        <View style={[s.modalRoot, { backgroundColor: C.BG }]}>
          <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
          <View style={[s.modalHeader, { borderBottomColor: C.BORDER }]}>
            <Text style={[s.modalTitle, { color: C.TEXT1 }]}>Reporte Completo</Text>
            <Pressable style={({ pressed }) => [s.modalClose, { backgroundColor: C.SURFACE2 }, pressed && { opacity: 0.6 }]}
              onPress={() => { if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowReport(false); }}>
              <Ionicons name="close" size={22} color={C.TEXT1} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={s.modalContent} showsVerticalScrollIndicator={false}>
            <View style={[s.reportHdr, { borderBottomColor: C.BORDER }]}>
              <View style={[s.reportIco, { backgroundColor: C.INFO_LT }]}>
                <Ionicons name="shield-checkmark" size={40} color={C.INFO} />
              </View>
              <Text style={[s.reportTitle, { color: C.TEXT1 }]}>GiborSec</Text>
              <Text style={[s.reportSub, { color: C.TEXT2 }]}>Reporte de Análisis de Llamada</Text>
              <Text style={[s.reportDate, { color: C.TEXT3 }]}>Generado: {new Date().toLocaleString('es-CO')}</Text>
            </View>
            {[
              { title: '📞 Información de llamada', rows: [['Número', callData.number], ['Fecha y hora', callData.time], ['Duración', callData.duration], ['Ubicación', callData.location], ['Operador', callData.carrier]] },
              { title: '🤖 Análisis de IA', rows: [['Estado', callData.result], ['Confianza', `${callData.confidence}%`], ['Deepfake', callData.aiAnalysis.deepfake ? 'Detectado ⚠️' : 'No ✅'], ['Razón', callData.aiAnalysis.reason]] },
              { title: '📊 Métricas', rows: [['Patrón de voz', `${callData.aiAnalysis.voicePattern}% Anormal`], ['Frecuencia', `${callData.aiAnalysis.frequency}% Sospechosa`], ['Autenticidad', `${callData.aiAnalysis.authenticity}% Baja`]] },
            ].map((section, si) => (
              <View key={si} style={[s.reportSection, { backgroundColor: C.SURFACE, borderColor: C.BORDER }]}>
                <Text style={[s.reportSecTitle, { color: C.TEXT1 }]}>{section.title}</Text>
                {section.rows.map(([label, value], ri) => (
                  <View key={ri} style={s.reportRow}>
                    <Text style={[s.reportLabel, { color: C.TEXT3 }]}>{label}:</Text>
                    <Text style={[s.reportValue, { color: C.TEXT1 }]}>{value}</Text>
                  </View>
                ))}
              </View>
            ))}
            <Pressable style={({ pressed }) => [s.shareReportBtn, { backgroundColor: C.GREEN }, pressed && { opacity: 0.9 }]}
              onPress={async () => { await handleShare(); setShowReport(false); }}>
              <Ionicons name="share-outline" size={18} color="#FFFFFF" />
              <Text style={s.shareReportTxt}>Compartir reporte</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  root:         { flex: 1 },
  header:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: Platform.OS === 'ios' ? 62 : 52, paddingBottom: 18, paddingHorizontal: 20, borderBottomWidth: 0 },
  back:         { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  headerTitle:  { fontSize: 17, fontWeight: '500' },
  content:      { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 12 },
  iconSection:  { alignItems: 'center', paddingVertical: 20, marginBottom: 14 },
  iconCircle:   { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  statusSection:{ alignItems: 'center', marginBottom: 28, paddingHorizontal: 20 },
  statusBadge:  { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 8, marginBottom: 14, borderWidth: 1 },
  statusTxt:    { fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title:        { fontSize: 24, fontWeight: '500', marginBottom: 8, textAlign: 'center', letterSpacing: -0.3 },
  subtitle:     { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  secLbl:       { fontSize: 11, fontWeight: '500', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 12 },
  card:         { borderRadius: 16, padding: 18, marginBottom: 22, borderWidth: 1 },
  detailRow:    { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailIco:    { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  detailLabel:  { fontSize: 11, marginBottom: 3 },
  detailValue:  { fontSize: 14, fontWeight: '500' },
  divider:      { height: 1, marginVertical: 14 },
  metricLabel:  { fontSize: 13, fontWeight: '500' },
  metricPct:    { fontSize: 14, fontWeight: '500' },
  progressBg:   { height: 7, borderRadius: 4, overflow: 'hidden', marginBottom: 5 },
  progressFill: { height: '100%', borderRadius: 4 },
  metricNote:   { fontSize: 11 },
  actions:      { gap: 12 },
  primaryBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 13, paddingVertical: 15, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.25, shadowRadius: 8, elevation: 4 },
  primaryBtnTxt:{ fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
  dangerBtn:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 13, paddingVertical: 15, borderWidth: 1.5 },
  dangerBtnTxt: { fontSize: 15, fontWeight: '600' },
  // Modal
  modalRoot:    { flex: 1 },
  modalHeader:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: Platform.OS === 'ios' ? 62 : 52, paddingBottom: 18, paddingHorizontal: 20, borderBottomWidth: 1 },
  modalTitle:   { fontSize: 18, fontWeight: '500' },
  modalClose:   { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  modalContent: { padding: 20, paddingBottom: 40 },
  reportHdr:    { alignItems: 'center', marginBottom: 24, paddingBottom: 20, borderBottomWidth: 1 },
  reportIco:    { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  reportTitle:  { fontSize: 22, fontWeight: '500', marginBottom: 4 },
  reportSub:    { fontSize: 13, marginBottom: 6 },
  reportDate:   { fontSize: 11 },
  reportSection:{ borderRadius: 12, padding: 16, marginBottom: 14, borderWidth: 1 },
  reportSecTitle:{ fontSize: 13, fontWeight: '500', marginBottom: 14 },
  reportRow:    { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  reportLabel:  { fontSize: 12, flex: 1 },
  reportValue:  { fontSize: 12, fontWeight: '500', flex: 1, textAlign: 'right' },
  shareReportBtn:{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 13, paddingVertical: 15, marginTop: 8 },
  shareReportTxt:{ fontSize: 15, fontWeight: '600', color: '#FFFFFF' },
});