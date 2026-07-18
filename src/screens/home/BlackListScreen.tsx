import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Platform, Pressable, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { blockNumber, getBlockedNumbers, unblockNumber, type BlockedNumber } from '../../firebase/fireStoreService';
import { useAuth } from '../../hooks/useAuth';
import { useColors } from '../../hooks/useColors';

export const BlackListScreen: React.FC = () => {
  const C = useColors();
  const { user } = useAuth();
  const [list, setList] = useState<BlockedNumber[]>([]);
  const [loading, setLoading] = useState(true);
  const [newNumber, setNewNumber] = useState('');
  const [adding, setAdding] = useState(false);
  const sh = { shadowColor: C.TEXT1, shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:6, elevation:1 };

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try { setList(await getBlockedNumbers(user.uid)); }
    catch { Alert.alert('Error', 'No se pudo cargar la lista negra'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [user]);

  const handleAdd = async () => {
    const cleaned = newNumber.trim();
    if (cleaned.length < 7) { Alert.alert('Número inválido', 'Ingresa un número válido'); return; }
    if (list.some(b => b.phoneNumber === cleaned)) { Alert.alert('Ya existe', 'Este número ya está bloqueado'); return; }
    if (!user) return;
    setAdding(true);
    try {
      await blockNumber(user.uid, cleaned, 'Bloqueado manualmente');
      setNewNumber('');
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await load();
    } catch { Alert.alert('Error', 'No se pudo agregar el número'); }
    finally { setAdding(false); }
  };

  const handleRemove = (item: BlockedNumber) => {
    if (!user || !item.id) return;
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert('Desbloquear', `¿Desbloquear ${item.phoneNumber}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Desbloquear', style: 'destructive', onPress: async () => {
        await unblockNumber(user.uid, item.id!);
        await load();
      }},
    ]);
  };

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <Text style={[s.sectionTitle, { color: C.TEXT1 }]}>Lista Negra</Text>
      <Text style={[s.sectionSub, { color: C.TEXT3 }]}>{list.length} números bloqueados</Text>

      <View style={[s.inputRow, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
        <Ionicons name="ban-outline" size={17} color={C.TEXT3} />
        <TextInput
          style={[s.input, { color: C.TEXT1 }]}
          placeholder="+57 300 000 0000"
          placeholderTextColor={C.TEXT3}
          value={newNumber}
          onChangeText={setNewNumber}
          keyboardType="phone-pad"
          returnKeyType="done"
          onSubmitEditing={handleAdd}
        />
        <Pressable onPress={handleAdd} disabled={adding || !newNumber.trim()}
          style={[s.addBtn, { backgroundColor: newNumber.trim() ? C.RED : C.SURFACE2 }]}>
          {adding ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="add" size={18} color={newNumber.trim() ? '#fff' : C.TEXT3} />}
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator color={C.GREEN} style={{ marginTop: 40 }} />
      ) : list.length === 0 ? (
        <View style={s.emptyWrap}>
          <Ionicons name="shield-checkmark-outline" size={40} color={C.TEXT3} />
          <Text style={[s.emptyTxt, { color: C.TEXT3 }]}>Sin números bloqueados</Text>
        </View>
      ) : (
        <FlatList
          data={list}
          keyExtractor={item => item.id ?? item.phoneNumber}
          contentContainerStyle={s.list}
          renderItem={({ item }) => (
            <View style={[s.item, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, sh]}>
              <View style={[s.itemIco, { backgroundColor: C.RED_LT }]}>
                <Ionicons name="ban" size={18} color={C.RED} />
              </View>
              <View style={s.itemBody}>
                <Text style={[s.itemNumber, { color: C.TEXT1 }]}>{item.phoneNumber}</Text>
                <Text style={[s.itemReason, { color: C.TEXT3 }]}>{item.reason}</Text>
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

export default BlackListScreen;

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '500', marginTop: 16, marginBottom: 4 },
  sectionSub: { fontSize: 12, marginBottom: 16 },
  inputRow: { flexDirection:'row', alignItems:'center', gap:10, borderRadius:12, borderWidth:1, paddingHorizontal:14, height:52, marginBottom:20 },
  input: { flex:1, fontSize:14 },
  addBtn: { width:32, height:32, borderRadius:10, alignItems:'center', justifyContent:'center' },
  list: { paddingBottom: 40 },
  item: { flexDirection:'row', alignItems:'center', gap:12, borderRadius:13, padding:14, marginBottom:8, borderWidth:1 },
  itemIco: { width:36, height:36, borderRadius:18, alignItems:'center', justifyContent:'center' },
  itemBody: { flex:1 },
  itemNumber: { fontSize:14, fontWeight:'500', marginBottom:2 },
  itemReason: { fontSize:11 },
  removeBtn: { width:32, height:32, borderRadius:10, alignItems:'center', justifyContent:'center' },
  emptyWrap: { alignItems:'center', paddingTop:60, gap:12 },
  emptyTxt: { fontSize:14 },
});