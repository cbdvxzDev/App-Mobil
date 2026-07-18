import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, Alert, ActivityIndicator, Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useColors } from '../../hooks/useColors';
import { useAuth } from '../../hooks/useAuth';
import {
  doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp
} from 'firebase/firestore';
import { db } from '../../firebase/firebase';

interface WhiteEntry { number: string; label: string }

const getWhitelist = async (uid: string): Promise<WhiteEntry[]> => {
  const snap = await getDoc(doc(db, 'users', uid, 'meta', 'whitelist'));
  return snap.exists() ? (snap.data().entries ?? []) : [];
};

const WhitelistScreen = () => {
  const C = useColors();
  const { user } = useAuth();
  const [list, setList] = useState<WhiteEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [newNumber, setNewNumber] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [adding, setAdding] = useState(false);
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:6, elevation:1 };

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try { setList(await getWhitelist(user.uid)); }
    catch { Alert.alert('Error', 'No se pudo cargar la lista blanca'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [user]);

  const handleAdd = async () => {
    const num = newNumber.trim();
    if (num.length < 7) { Alert.alert('Número inválido', 'Ingresa un número válido'); return; }
    if (list.some(e => e.number === num)) { Alert.alert('Ya existe', 'Este número ya está en la lista'); return; }
    if (!user) return;
    setAdding(true);
    try {
      const entry: WhiteEntry = { number: num, label: newLabel.trim() || 'Contacto de confianza' };
      const ref = doc(db, 'users', user.uid, 'meta', 'whitelist');
      await setDoc(ref, { entries: arrayUnion(entry), updatedAt: serverTimestamp() }, { merge: true });
      setNewNumber(''); setNewLabel('');
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await load();
    } catch { Alert.alert('Error', 'No se pudo agregar'); }
    finally { setAdding(false); }
  };

  const handleRemove = (entry: WhiteEntry) => {
    if (!user) return;
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Eliminar', `¿Quitar ${entry.number} de la lista blanca?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
        const ref = doc(db, 'users', user.uid, 'meta', 'whitelist');
        await updateDoc(ref, { entries: arrayRemove(entry) });
        await load();
      }},
    ]);
  };

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <Text style={[s.title, { color: C.TEXT1 }]}>Lista Blanca</Text>
      <Text style={[s.sub, { color: C.TEXT3 }]}>Números que siempre pasan sin análisis</Text>

      <View style={[s.inputGroup, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
        <View style={s.inputRow}>
          <Ionicons name="call-outline" size={16} color={C.TEXT3} />
          <TextInput style={[s.input, { color: C.TEXT1 }]} placeholder="+57 300 000 0000"
            placeholderTextColor={C.TEXT3} value={newNumber} onChangeText={setNewNumber} keyboardType="phone-pad" />
        </View>
        <View style={[s.divider, { backgroundColor: C.BORDER }]} />
        <View style={s.inputRow}>
          <Ionicons name="person-outline" size={16} color={C.TEXT3} />
          <TextInput style={[s.input, { color: C.TEXT1 }]} placeholder="Etiqueta (opcional)"
            placeholderTextColor={C.TEXT3} value={newLabel} onChangeText={setNewLabel} />
        </View>
      </View>
      <Pressable onPress={handleAdd} disabled={adding || !newNumber.trim()}
        style={({ pressed }) => [s.addBtn, { backgroundColor: newNumber.trim() ? C.GREEN : C.TEXT3 }, pressed && { opacity: 0.85 }]}>
        {adding ? <ActivityIndicator size="small" color="#fff" /> : <>
          <Ionicons name="add" size={17} color="#fff" />
          <Text style={s.addTxt}>Agregar a lista blanca</Text>
        </>}
      </Pressable>

      {loading ? <ActivityIndicator color={C.GREEN} style={{ marginTop: 40 }} />
      : list.length === 0 ? (
        <View style={s.emptyWrap}>
          <Ionicons name="checkmark-circle-outline" size={40} color={C.TEXT3} />
          <Text style={[s.emptyTxt, { color: C.TEXT3 }]}>Sin números en lista blanca</Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={item => item.number}
          contentContainerStyle={s.list}
          renderItem={({ item }) => (
            <View style={[s.item, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
              <View style={[s.itemIco, { backgroundColor: C.GREEN_LT }]}>
                <Ionicons name="checkmark-circle" size={18} color={C.GREEN} />
              </View>
              <View style={s.itemBody}>
                <Text style={[s.itemNumber, { color: C.TEXT1 }]}>{item.number}</Text>
                <Text style={[s.itemLabel, { color: C.TEXT3 }]}>{item.label}</Text>
              </View>
              <Pressable onPress={() => handleRemove(item)}
                style={({ pressed }) => [s.removeBtn, { backgroundColor: C.SURFACE2 }, pressed && { opacity: 0.6 }]}>
                <Ionicons name="trash-outline" size={16} color={C.RED} />
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
};

export default WhitelistScreen;

const s = StyleSheet.create({
  root: { flex:1, paddingHorizontal:20 },
  title: { fontSize:20, fontWeight:'500', marginTop:16, marginBottom:4 },
  sub: { fontSize:12, marginBottom:16 },
  inputGroup: { borderRadius:14, borderWidth:1, marginBottom:12, overflow:'hidden' },
  inputRow: { flexDirection:'row', alignItems:'center', gap:10, paddingHorizontal:14, height:48 },
  divider: { height:1 },
  input: { flex:1, fontSize:14 },
  addBtn: { flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8, borderRadius:12, paddingVertical:14, marginBottom:20 },
  addTxt: { color:'#fff', fontSize:14, fontWeight:'500' },
  list: { paddingBottom:40 },
  item: { flexDirection:'row', alignItems:'center', gap:12, borderRadius:13, padding:14, marginBottom:8, borderWidth:1 },
  itemIco: { width:36, height:36, borderRadius:18, alignItems:'center', justifyContent:'center' },
  itemBody: { flex:1 },
  itemNumber: { fontSize:14, fontWeight:'500', marginBottom:2 },
  itemLabel: { fontSize:11 },
  removeBtn: { width:32, height:32, borderRadius:10, alignItems:'center', justifyContent:'center' },
  emptyWrap: { alignItems:'center', paddingTop:60, gap:12 },
  emptyTxt: { fontSize:14 },
});