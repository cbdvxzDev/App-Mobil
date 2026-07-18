// app/(tabs)/_layout.tsx
import React from 'react';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../src/hooks/useColors';

export default function TabLayout() {
  const C = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor:   C.GREEN,
        tabBarInactiveTintColor: C.TEXT3,
        tabBarStyle: {
          backgroundColor: C.SURFACE,
          borderTopWidth:  0.5,
          borderTopColor:  C.BORDER,
          height:          Platform.OS === 'ios' ? 88 : 68,
          paddingBottom:   Platform.OS === 'ios' ? 28 : 12,
          paddingTop:      8,
          shadowColor:     C.TEXT1,
          shadowOffset:    { width: 0, height: -1 },
          shadowOpacity:   0.05,
          shadowRadius:    8,
          elevation:       5,
        },
        tabBarLabelStyle: { fontSize: 10, fontWeight: '500', marginTop: 2 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Inicio',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={focused ? 25 : 23} color={color} /> }} />
      <Tabs.Screen name="explore" options={{ title: 'Actividad',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'analytics' : 'analytics-outline'} size={focused ? 25 : 23} color={color} /> }} />
      <Tabs.Screen name="premium" options={{ title: 'Premium', tabBarActiveTintColor: C.PREMIUM,
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'diamond' : 'diamond-outline'} size={focused ? 25 : 23} color={focused ? C.PREMIUM : C.TEXT3} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Cuenta',
        tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={focused ? 25 : 23} color={color} /> }} />
    </Tabs>
  );
}