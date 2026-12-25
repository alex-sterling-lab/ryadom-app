import { Platform, Pressable, ScrollView, useWindowDimensions, View, ViewStyle } from 'react-native';
import { colors } from '../theme';
import { Text } from './Text';
export function Chips<T extends string>({ label, items, value, choose, disabled = false, wrap = false, thin = false }: { label: string; items: [T, string][]; value: T | null; choose: (value: T) => void; disabled?: boolean; wrap?: boolean; thin?: boolean }) {
  const { fontScale, width } = useWindowDimensions();
  const minimum = Platform.OS === 'web' ? { minWidth: 'min-content' } as unknown as ViewStyle : { minWidth: Math.min(width - 40, 170 * fontScale) };
  const buttons = items.map(([id, title]) => <Pressable key={id} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: id === value, disabled }} aria-selected={id === value} disabled={disabled} onPress={() => choose(id)} style={[{ minHeight: thin ? 44 : 48, paddingVertical: thin ? 6 : 12, paddingHorizontal: thin ? 12 : 16, borderRadius: 12, backgroundColor: id === value ? colors.brand : colors.soft, justifyContent: 'center', ...(wrap && { flexGrow: 1, ...(!thin && { flexBasis: '45%' }) }), alignItems: 'center' }, wrap && !thin && minimum]}>
    <Text font="strong" size={thin ? 13 : undefined} color={id === value ? colors.paper : colors.text}>{title}</Text>
  </Pressable>);
  return wrap ? <View accessibilityRole="tablist" accessibilityLabel={label} style={{ paddingHorizontal: 20, gap: 8, flexDirection: 'row', flexWrap: 'wrap' }}>{buttons}</View> : <ScrollView horizontal accessibilityRole="tablist" accessibilityLabel={label} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>{buttons}</ScrollView>;
}
