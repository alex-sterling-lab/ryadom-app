import { GestureResponderEvent, Pressable, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { colors } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';
interface Props { style?: StyleProp<ViewStyle>; onLabelHeight?: (height: number) => void; label: string; icon: IconName; onPress?: ((event: GestureResponderEvent) => void) | null; 'aria-selected'?: boolean }
export function TabButton({ label, icon, onPress, 'aria-selected': on, style, onLabelHeight }: Props) {
  const ink = on ? colors.brand : colors.inactive;
  return <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: !!on }} aria-selected={!!on} onPress={onPress} style={({ pressed }) => [styles.box, style, pressed && { opacity: 0.6 }]}>
    <Icon name={icon} color={ink} size={22} /><Text onLayout={e => onLabelHeight?.(e.nativeEvent.layout.height)} font={on ? 'strong' : 'ui'} size={11} color={ink} style={{ textAlign: 'center' }}>{label}</Text></Pressable>;
}
const styles = StyleSheet.create({ box: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6, minHeight: 52 } });
