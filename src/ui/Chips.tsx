import { Platform, Pressable, ScrollView, useWindowDimensions, View, ViewStyle } from 'react-native';
import { colors } from '../theme';
import { Text } from './Text';
export function Chips<T extends string>({ label, items, value, choose, disabled = false, wrap = false }: { label: string; items: [T, string][]; value: T | null; choose: (value: T) => void; disabled?: boolean; wrap?: boolean }) {
  const { fontScale, width } = useWindowDimensions();
  const minimum = Platform.OS === 'web' ? { minWidth: 'min-content' } as unknown as ViewStyle : { minWidth: Math.min(width - 40, 170 * fontScale) };
  const buttons = items.map(([id, title]) => <Pressable key={id} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: id === value, disabled }} aria-selected={id === value} disabled={disabled} onPress={() => choose(id)} style={[{ minHeight: 48, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, backgroundColor: id === value ? colors.brand : colors.soft, justifyContent: 'center', ...(wrap && { flexGrow: 1, flexBasis: '45%' }) }, wrap && minimum]}>
    <Text font="strong" color={id === value ? colors.paper : colors.text}>{title}</Text>
  </Pressable>);
  return wrap ? <View accessibilityRole="tablist" accessibilityLabel={label} style={{ paddingHorizontal: 20, gap: 8, flexDirection: 'row', flexWrap: 'wrap' }}>{buttons}</View> : <ScrollView horizontal accessibilityRole="tablist" accessibilityLabel={label} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>{buttons}</ScrollView>;
}
