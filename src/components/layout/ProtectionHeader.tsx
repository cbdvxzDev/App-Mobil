import React, { useMemo, useEffect } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

export const ProtectionHeader: React.FC<{ userName?: string; isFilterActive: boolean }> = ({ userName, isFilterActive }) => {
  const pulse = useMemo(() => new Animated.Value(1), []);
  useEffect(() => {
    if (isFilterActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.06, duration: 900, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [isFilterActive, pulse]);

  return (
    <LinearGradient
      colors={isFilterActive ? ['#3D7A5A', '#2A5C40'] : ['#EDECEA', '#E4E3DF']}
      style={styles.header}
    >
      <View style={styles.row}>
        <View>
          <Text style={styles.title}>Hola{userName ? `, ${userName}` : ''} 👋</Text>
          <Text style={styles.subtitle}>{isFilterActive ? 'Protección activa' : 'Protección en pausa'}</Text>
        </View>

        <Animated.View style={{ transform: [{ scale: pulse }] }}>
          <View style={styles.badge}>
            <Ionicons name={isFilterActive ? 'shield-checkmark' : 'shield-outline'} size={28} color="#fff" />
          </View>
        </Animated.View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  header: { paddingTop: 56, paddingBottom: 20, paddingHorizontal: 20, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '500' },
  subtitle: { marginTop: 4 },
  badge: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.18)', justifyContent: 'center', alignItems: 'center' },
});