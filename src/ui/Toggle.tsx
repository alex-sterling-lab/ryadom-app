import { Platform, Pressable, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { colors, space } from '../theme';
import { Text } from './Text';

interface Props { displayLabel?: string; label: string; hint?: string; on: boolean; onPress: () => void; textSize: number; minHeight: number; disabled?: boolean; stacked?: boolean }
/** Переключатель на всю строку: состояние видно по слову «Да/Нет», а не только по цвету. */
export function Toggle({ label, hint, on, onPress, textSize, minHeight, disabled, stacked, displayLabel }: Props) {
  const { fontScale, width } = useWindowDimensions();
  const minimum = Platform.OS === 'web' ? { minWidth: 'min-content' } as unknown as ViewStyle : { minWidth: Math.min(width - 72, 140 * fontScale) };
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={[label, hint].filter(Boolean).join('. ')} accessibilityState={{ checked: on, disabled: !!disabled }} aria-checked={on} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.row, { minHeight }, stacked && styles.stacked, (pressed || disabled) && { opacity: 0.6 }]}>
      <View style={[styles.label, minimum, stacked && styles.fullLabel]}><Text font={hint ? 'strong' : 'ui'} size={textSize}>{displayLabel || label}</Text>{!!hint && <Text size={textSize} color={colors.muted}>{hint}</Text>}</View>
      <View style={[styles.side, stacked && styles.stackedSide]}>
        <View style={[styles.track, on && styles.trackOn]}><View style={styles.knob} /></View>
        <Text font="strong" size={textSize}>{on ? 'Да' : 'Нет'}</Text>
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.m },
  label: { flex: 1, minWidth: 140, maxWidth: '100%' },
  stacked: { flexDirection: 'column', alignItems: 'stretch' },
  fullLabel: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', minWidth: 0, width: '100%' },
  stackedSide: { flexDirection: 'row', alignSelf: 'flex-end', gap: space.s },
  side: { alignItems: 'center', gap: space.xs },
  track: { width: 58, height: 34, borderRadius: 17, padding: 4, backgroundColor: colors.muted, alignItems: 'flex-start' },
  trackOn: { backgroundColor: colors.brand, alignItems: 'flex-end' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.paper },
});
