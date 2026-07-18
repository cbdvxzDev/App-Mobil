import React from 'react';
import { View, Text, Pressable, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useColors } from '../../hooks/useColors';

interface HeaderProps {
  title: string;
  rightIconName?: keyof typeof Ionicons.glyphMap;
  rightActionLink?: string;
  leftIconName?: keyof typeof Ionicons.glyphMap;
  leftActionLink?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  rightIconName,
  rightActionLink,
  leftIconName,
  leftActionLink,
}) => {
  const C = useColors();
  const router = useRouter();

  return (
    <View style={[s.container, {
      backgroundColor: C.SURFACE,
      borderBottomColor: C.BORDER,
      shadowColor: C.TEXT1,
    }]}>
      <View style={s.content}>

        {/* Left */}
        <View style={s.side}>
          {leftIconName && leftActionLink ? (
            <Pressable style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
              onPress={() => router.push(leftActionLink as any)}>
              <View style={[s.iconInner, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '25' }]}>
                <Ionicons name={leftIconName} size={20} color={C.GREEN} />
              </View>
            </Pressable>
          ) : null}
        </View>

        {/* Title */}
        <View style={s.titleWrap}>
          <Text style={[s.title, { color: C.TEXT1 }]} numberOfLines={1}>{title}</Text>
          <View style={[s.underline, { backgroundColor: C.GREEN }]} />
        </View>

        {/* Right */}
        <View style={s.side}>
          {rightIconName && rightActionLink ? (
            <Pressable style={({ pressed }) => [s.iconBtn, pressed && { opacity: 0.7 }]}
              onPress={() => router.push(rightActionLink as any)}>
              <View style={[s.iconInner, { backgroundColor: C.GREEN_LT, borderColor: C.GREEN + '25' }]}>
                <Ionicons name={rightIconName} size={20} color={C.GREEN} />
              </View>
            </Pressable>
          ) : null}
        </View>

      </View>
    </View>
  );
};

const s = StyleSheet.create({
  container: {
    paddingTop: Platform.OS === 'ios' ? 60 : 48,
    paddingBottom: 16,
    borderBottomWidth: 1,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  content:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  side:      { width: 44, alignItems: 'center' },
  iconBtn:   { padding: 4 },
  iconInner: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  titleWrap: { flex: 1, alignItems: 'center' },
  title:     { fontSize: 18, fontWeight: '600', letterSpacing: -0.2, textAlign: 'center' },
  underline: { width: 32, height: 3, borderRadius: 2, marginTop: 4 },
});