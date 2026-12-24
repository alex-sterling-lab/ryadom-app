import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, space, tap } from '../theme';
import { Text } from './Text';
import { haptic } from './haptic';

/** Строка-вариант с радиокнопкой: выбор из нескольких, видно отмеченный. */
export function Choice({ label, checked, onPress, displayLabel }: { displayLabel?: string; label: string; checked: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked }} aria-checked={checked} onPress={() => { onPress(); void haptic(); }}
      style={({ pressed }) => [styles.row, checked && styles.on, pressed && { opacity: 0.7 }]}>
      <View style={[styles.ring, checked && styles.ringOn]}>{checked && <View style={styles.dot} />}</View>
      <Text font={checked ? 'strong' : 'ui'} style={styles.label}>{displayLabel || label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: tap + 8, paddingHorizontal: space.l, paddingVertical: space.m, borderRadius: radius.field, borderWidth: 1, borderColor: colors.fieldLine, backgroundColor: colors.paper },
  on: { borderColor: colors.brand, backgroundColor: colors.okBg },
  ring: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  ringOn: { borderColor: colors.brand },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand },
  label: { flex: 1 },
});
