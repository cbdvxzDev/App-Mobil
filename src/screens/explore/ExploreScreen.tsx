import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Timestamp } from 'firebase/firestore';
import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { saveCall, type CallCategory, type CallRecord } from '../../firebase/fireStoreService';
import { useAuth } from '../../hooks/useAuth';
import { useCalls } from '../../hooks/useCalls';
import { useColors } from '../../hooks/useColors';
import { useFilterStatus } from '../../hooks/useFilterStatus';

const { height } = Dimensions.get('window');
const isS = height < 700;

const formatDate = (ts: Timestamp | undefined) => {
  if (!ts) return '—';
  const d = ts.toDate();
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
  const time = d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  if (diff === 0) return `Hoy, ${time}`;
  if (diff === 1) return `Ayer, ${time}`;
  return `Hace ${diff}d, ${time}`;
};

const categoryColor = (cat: CallCategory, C: any) => ({
  Seguro:     { color: C.GREEN,  bg: C.GREEN_LT,  icon: 'checkmark-circle' },
  Bloqueado:  { color: C.RED,    bg: C.RED_LT,    icon: 'close-circle'     },
  Sospechoso: { color: C.AMBER,  bg: C.AMBER_LT,  icon: 'warning'          },
  Spam:       { color: C.AMBER,  bg: C.AMBER_LT,  icon: 'ban'              },
}[cat] ?? { color: C.TEXT3, bg: C.SURFACE2, icon: 'call' });

export const ExploreScreen: React.FC = () => {
  const router = useRouter();
  const C = useColors();
  const { user } = useAuth();
  const { isFilterActive, toggleFilter } = useFilterStatus();
  const { calls, isLoading, refresh } = useCalls(100);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? calls.filter(c => c.phoneNumber?.toLowerCase().includes(q)) : calls;
  }, [calls, query]);

  const handleBlock = async (call: CallRecord) => {
    if (!user || !call.id) return;
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await saveCall(user.uid, { ...call, category: 'Bloqueado' });
    refresh();
  };

  const handleAllow = async (call: CallRecord) => {
    if (!user || !call.id) return;
    if (Platform.OS === 'ios') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await saveCall(user.uid, { ...call, category: 'Seguro' });
    refresh();
  };

  const handleToggle = () => {
    if (Platform.OS === 'ios') Haptics.notificationAsync(
      isFilterActive ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success
    );
    toggleFilter();
  };

  const renderCall = ({ item }: { item: CallRecord }) => {
    const meta = categoryColor(item.category, C);
    return (
      <Pressable
        style={({ pressed }) => [s.callCard, { backgroundColor: C.SURFACE, borderColor: C.BORDER }, pressed && { opacity: 0.75 }]}
        onPress={() => router.push({ pathname: '/stats/call-detail', params: { number: item.phoneNumber, time: formatDate(item.date), status: item.category === 'Bloqueado' ? 'blocked' : 'safe', result: item.category } })}>
        <View style={[s.callIco, { backgroundColor: meta.bg }]}>
          <Ionicons name={meta.icon as any} size={20} color={meta.color} />
        </View>
        <View style={s.callBody}>
          <Text style={[s.callNumber, { color: C.TEXT1 }]}>{item.phoneNumber}</Text>
          <Text style={[s.callTime, { color: C.TEXT3 }]}>{formatDate(item.date)}</Text>
        </View>
        <Text style={[s.callCat, { color: meta.color }]}>{item.category}</Text>
        {item.category !== 'Bloqueado' && (
          <Pressable onPress={() => handleBlock(item)} style={[s.actionBtn, { backgroundColor: C.RED_LT }]}>
            <Ionicons name="ban" size={14} color={C.RED} />
          </Pressable>
        )}
        {item.category === 'Bloqueado' && (
          <Pressable onPress={() => handleAllow(item)} style={[s.actionBtn, { backgroundColor: C.GREEN_LT }]}>
            <Ionicons name="checkmark" size={14} color={C.GREEN} />
          </Pressable>
        )}
      </Pressable>
    );
  };

  return (
    <View style={[s.root, { backgroundColor: C.BG }]}>
      <StatusBar barStyle={C.STATUS_BAR} backgroundColor={C.BG} />
      <View style={[s.header, { backgroundColor: C.BG }]}>
        <View>
          <Text style={[s.headerTitle, { color: C.TEXT1 }]}>Actividad</Text>
          <Text style={[s.headerSub, { color: C.TEXT3 }]}>{calls.length} llamadas registradas</Text>
        </View>
        <Pressable onPress={handleToggle}
          style={[s.filterBtn, { backgroundColor: isFilterActive ? C.GREEN_LT : C.SURFACE, borderColor: isFilterActive ? C.GREEN + '40' : C.BORDER }]}>
          <View style={[s.filterDot, { backgroundColor: isFilterActive ? C.GREEN : C.TEXT3 }]} />
          <Text style={[s.filterTxt, { color: isFilterActive ? C.GREEN : C.TEXT3 }]}>
            {isFilterActive ? 'Activo' : 'Pausado'}
          </Text>
        </Pressable>
      </View>

      <View style={[s.searchRow, { backgroundColor: C.SURFACE2, borderColor: C.BORDER }]}>
        <Ionicons name="search-outline" size={16} color={C.TEXT3} />
        <TextInput
          style={[s.searchInput, { color: C.TEXT1 }]}
          placeholder="Buscar número..."
          placeholderTextColor={C.TEXT3}
          value={query}
          onChangeText={setQuery}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={16} color={C.TEXT3} />
          </Pressable>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id ?? item.phoneNumber}
        renderItem={renderCall}
        contentContainerStyle={s.list}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refresh} tintColor={C.GREEN} />}
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <Ionicons name="call-outline" size={40} color={C.TEXT3} />
            <Text style={[s.emptyTxt, { color: C.TEXT3 }]}>
              {isLoading ? 'Cargando...' : 'Sin llamadas registradas aún'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default ExploreScreen;

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', paddingTop: Platform.OS==='ios'?(isS?52:62):52, paddingHorizontal:20, paddingBottom:12 },
  headerTitle: { fontSize: isS?20:22, fontWeight:'500', letterSpacing:-0.3 },
  headerSub: { fontSize:12, marginTop:2 },
  filterBtn: { flexDirection:'row', alignItems:'center', gap:6, paddingHorizontal:12, paddingVertical:8, borderRadius:20, borderWidth:1 },
  filterDot: { width:6, height:6, borderRadius:3 },
  filterTxt: { fontSize:12, fontWeight:'500' },
  searchRow: { flexDirection:'row', alignItems:'center', gap:10, marginHorizontal:20, marginBottom:12, borderRadius:12, borderWidth:1, paddingHorizontal:14, height:44 },
  searchInput: { flex:1, fontSize:14 },
  list: { paddingHorizontal:20, paddingBottom:40 },
  callCard: { flexDirection:'row', alignItems:'center', gap:12, borderRadius:13, padding:14, marginBottom:8, borderWidth:1 },
  callIco: { width:40, height:40, borderRadius:20, alignItems:'center', justifyContent:'center', flexShrink:0 },
  callBody: { flex:1 },
  callNumber: { fontSize:14, fontWeight:'500', marginBottom:2 },
  callTime: { fontSize:11 },
  callCat: { fontSize:12, fontWeight:'500', marginRight:8 },
  actionBtn: { width:30, height:30, borderRadius:15, alignItems:'center', justifyContent:'center' },
  emptyWrap: { alignItems:'center', paddingTop:80, gap:12 },
  emptyTxt: { fontSize:14 },
});