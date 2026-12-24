import { Platform, Pressable, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { colors } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';
// min-content позволяет вебу перенести всю карточку при увеличении текста.
const webMin = { minWidth: 'min-content' } as unknown as ViewStyle;
export function Emergency({ onCall }: { onCall: (who: string) => void }) {
  const { fontScale, width } = useWindowDimensions();
  const minimum = (n: number) => Platform.OS === 'web' ? webMin : { minWidth: Math.min(width - 40, n * fontScale) };
  return <View style={styles.row}>
    <Pressable accessibilityRole="button" accessibilityLabel="Мне плохо. Позвонить диспетчеру 24/7. Ответ за 30 секунд" onPress={() => onCall('Диспетчерская 24/7')}
      style={({ pressed }) => [styles.box, { flexGrow: 2, flexBasis: 170 }, minimum(150), pressed && styles.pressed]}>
      <Icon name="phone" color={colors.paper} size={24} />
      <Text size={11} color={colors.paper} style={styles.center}>МНЕ ПЛОХО</Text>
      <Text font="strong" size={18} color={colors.paper} style={styles.center}>Позвонить диспетчеру 24/7</Text>
      <Text size={14} color={colors.paper} style={styles.center}>Ответ за 30 секунд</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="103 · Скорая" onPress={() => onCall('Скорая, 103')}
      style={({ pressed }) => [styles.box, { flexGrow: 1, flexBasis: 80 }, minimum(88), pressed && styles.pressed]}>
      <Text font="strong" size={30} color={colors.paper}>103</Text><Text size={22} color={colors.paper}>Скорая</Text>
    </Pressable>
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, marginTop: 24 },
  box: { alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 140, paddingVertical: 16, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.urgent },
  pressed: { backgroundColor: colors.urgentPressed }, center: { textAlign: 'center' },
});
