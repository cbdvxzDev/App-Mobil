// src/components/CallItem.tsx
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const GREEN='#3D7A5A', RED='#A32D2D', AMBER='#854F0B';
const TEXT1='#1E1D1B', TEXT2='#5E5D59', TEXT3='#9E9C96';
const BORDER='rgba(30,29,27,0.09)', SURFACE='#FFFFFF', SURFACE2='#EDECEA';

export const CallItem: React.FC<{
  call: any;
  onBlock:  (id: string) => void;
  onAllow:  (id: string) => void;
  onReport: (id: string) => void;
}> = ({ call, onBlock, onAllow, onReport }) => {
  const [open, setOpen] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, []);

  const callTime = call.timestamp
    ? new Date(call.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : call.date
    ? new Date(call.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '--:--';

  // color semántico del punto según categoría
  const dotColor =
    call.category === 'Bloqueado' ? RED  :
    call.category === 'Seguro'    ? GREEN :
    AMBER;

  return (
    <Animated.View style={[s.card, { opacity }]}>
      <TouchableOpacity onPress={() => setOpen(v => !v)} activeOpacity={0.8} style={s.row}>
        <View style={[s.dot, { backgroundColor: dotColor }]} />
        <View style={s.meta}>
          <Text style={s.number}>{call.phoneNumber}</Text>
          <Text style={s.note}>{call.label || call.category}</Text>
        </View>
        <Text style={s.time}>{callTime}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={TEXT3} style={{ marginLeft: 6 }} />
      </TouchableOpacity>

      {open && (
        <View style={s.actions}>
          <TouchableOpacity onPress={() => onAllow(call.id)} style={s.actionBtn}>
            <Ionicons name="checkmark-circle-outline" size={20} color={GREEN} />
            <Text style={[s.actionTxt, { color: GREEN }]}>Permitir</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onBlock(call.id)} style={s.actionBtn}>
            <Ionicons name="ban-outline" size={20} color={RED} />
            <Text style={[s.actionTxt, { color: RED }]}>Bloquear</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onReport(call.id)} style={s.actionBtn}>
            <Ionicons name="flag-outline" size={20} color={AMBER} />
            <Text style={[s.actionTxt, { color: AMBER }]}>Reportar</Text>
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
};

const s = StyleSheet.create({
  card: {
    backgroundColor: SURFACE, borderRadius: 13, padding: 13, marginBottom: 9,
    borderWidth: 1, borderColor: BORDER,
    shadowColor: '#1E1D1B', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 6, elevation: 1,
  },
  row:  { flexDirection: 'row', alignItems: 'center' },
  dot:  { width: 10, height: 10, borderRadius: 5, marginRight: 11, flexShrink: 0 },
  meta: { flex: 1 },
  number: { fontWeight: '500', fontSize: 14, color: TEXT1, marginBottom: 2 },
  note:   { color: TEXT3, fontSize: 11 },
  time:   { color: TEXT3, fontSize: 11, marginLeft: 8, fontWeight: '500' },
  actions:{
    flexDirection: 'row', marginTop: 12, paddingTop: 12,
    borderTopWidth: 1, borderTopColor: BORDER,
    justifyContent: 'space-around',
  },
  actionBtn: { alignItems: 'center', gap: 4 },
  actionTxt: { fontSize: 11, fontWeight: '500' },
});