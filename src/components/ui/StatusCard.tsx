import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../hooks/useColors';

type Props = {
  isFilterActive: boolean;
  toggleFilter: () => void;
  isPremium?: boolean;
};

export default function StatusCard({ isFilterActive, toggleFilter, isPremium = false }: Props) {
  const C = useColors();

  return (
    <View style={[s.container, { backgroundColor: C.SURFACE, borderColor: isFilterActive ? C.GREEN+'40' : C.BORDER, borderWidth: 1 }]}>
      <View style={s.headerRow}>
        <View>
          <View style={s.labelRow}>
            <Text style={[s.label, { color: C.TEXT3 }]}>Filtro de Llamadas IA</Text>
            {isPremium && (
              <View style={[s.premiumMini, { backgroundColor: C.PREMIUM_LT }]}>
                <Ionicons name="star" size={10} color={C.PREMIUM} />
              </View>
            )}
          </View>
          <Text style={[s.value, { color: isFilterActive ? C.GREEN : C.RED }]}>
            {isFilterActive ? 'ACTIVO' : 'INACTIVO'}
          </Text>
        </View>

        <TouchableOpacity onPress={toggleFilter} activeOpacity={0.9} style={s.buttonWrap}>
          <View style={[s.iconCircle, { backgroundColor: isFilterActive ? C.GREEN : C.TEXT3 }]}>
            <Ionicons name={isFilterActive ? 'power' : 'power-outline'} size={24} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>

      <Text style={[s.description, { color: C.TEXT3 }]}>
        {isFilterActive
          ? `Protección ${isPremium ? 'Premium' : 'Básica'} operando`
          : 'Pulsa el botón para activar la protección'}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  container:   { borderRadius: 16, overflow: 'hidden', marginBottom: 12, padding: 16,
                 shadowColor: '#1E1D1B', shadowOffset: { width:0,height:2 }, shadowOpacity:0.06, shadowRadius:10, elevation:2 },
  headerRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  labelRow:    { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label:       { fontSize: 14, fontWeight: '600' },
  premiumMini: { marginLeft: 8, borderRadius: 8, padding: 4, justifyContent: 'center', alignItems: 'center' },
  value:       { fontSize: 22, fontWeight: '800', marginTop: 6 },
  buttonWrap:  { borderRadius: 28, overflow: 'hidden' },
  iconCircle:  { width: 56, height: 56, justifyContent: 'center', alignItems: 'center', borderRadius: 28 },
  description: { marginTop: 12, fontSize: 14 },
});