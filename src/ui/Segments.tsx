import { Pressable, View } from 'react-native';
import { cardShadow, colors } from '../theme';
import { Text } from './Text';
export function Segments<T extends string>({ items, value, choose, label, disabled = false }: { items: [T, string][]; value: T; choose: (value: T) => void; label: string; disabled?: boolean }) {
  return <View accessibilityRole="tablist" accessibilityLabel={label} style={{ flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: colors.soft }}>
    {items.map(([id, title]) => <Pressable key={id} accessibilityRole="tab" accessibilityLabel={title} accessibilityState={{ selected: value === id, disabled }} disabled={disabled} onPress={() => choose(id)}
      style={{ flex: 1, minHeight: 36, paddingHorizontal: 6, paddingVertical: 8, justifyContent: 'center', alignItems: 'center', borderRadius: 9, backgroundColor: value === id ? colors.paper : colors.soft, ...(value === id && cardShadow) }}>
      <Text size={13} font={value === id ? 'strong' : 'ui'}>{title}</Text>
    </Pressable>)}
  </View>;
}
