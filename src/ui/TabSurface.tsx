import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../theme';
export function TabSurface() {
  return Platform.OS === 'web' ? <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tab, backdropFilter: 'blur(16px)' } as ViewStyle]} />
    : <BlurView tint="light" intensity={32} style={[StyleSheet.absoluteFill, { backgroundColor: colors.tab }]} />;
}
