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
    <Pressable accessibilityRole="button" accessibilityLabel="Мне плохо. Позвонить диспетчеру 24/7. Обычно отвечаем за 30 сек" onPress={() => onCall('Диспетчерская 24/7')}
      style={({ pressed }) => [styles.box, { flexGrow: 2, flexBasis: 170 }, minimum(150), pressed && styles.pressed]}>
      <Icon name="phone" color={colors.paper} size={24} />
      <Text font="strong" size={24} color={colors.paper} style={styles.center}>МНЕ ПЛОХО</Text>
      <Text size={18} color={colors.paper} style={styles.center}>Позвонить{'\n'}диспетчеру 24/7</Text>
      <Text size={14} color={colors.paper} style={styles.center}>Обычно отвечаем за 30 сек</Text>
    </Pressable>
    <View style={[styles.box, { flexGrow: 1, flexBasis: 80 }, minimum(88)]}>
      <Pressable accessibilityRole="button" accessibilityLabel="103 · Скорая" onPress={() => onCall('Скорая, 103')} style={({ pressed }) => [styles.number, pressed && styles.pressed]}>
        <Text font="strong" size={30} color={colors.paper}>103</Text><Text size={18} color={colors.paper}>Скорая</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="или 112 · Экстренная помощь" onPress={() => onCall('112')} style={({ pressed }) => [styles.number, pressed && styles.pressed]}>
        <Text size={18} color={colors.paper}>или 112</Text>
      </Pressable>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 20, marginTop: 24 },
  box: { alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 140, paddingVertical: 16, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.urgent },
  pressed: { backgroundColor: colors.urgentPressed }, center: { textAlign: 'center' },
  number: { minHeight: 56, minWidth: 56, alignItems: 'center', justifyContent: 'center' },
});
