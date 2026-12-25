import { Pressable, StyleSheet, View } from 'react-native';
import { colors } from '../theme';
import { Icon } from './Icon';
import { Text } from './Text';
export function Emergency({ onCall }: { onCall: (who: string) => void }) {
  return <View style={styles.row}>
    <Pressable accessibilityRole="button" accessibilityLabel="Мне плохо. Позвонить диспетчеру 24/7. Обычно отвечаем за 30 сек" onPress={() => onCall('Диспетчерская 24/7')} style={[styles.box, { flex: 2 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Text font="strong" size={18} color={colors.paper}>МНЕ ПЛОХО</Text><Icon name="phone" color={colors.paper} size={20} /></View>
      <Text size={16} color={colors.paper}>Позвонить диспетчеру 24/7</Text>
      <Text size={12} color={colors.paper}>Обычно отвечаем за 30 сек</Text>
    </Pressable>
    <View style={[styles.box, { flex: 1, alignItems: 'center', paddingHorizontal: 6 }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="103 · Скорая" onPress={() => onCall('Скорая, 103')} style={styles.number}>
        <Text font="strong" size={30} style={{ lineHeight: 34 }} color={colors.paper}>103</Text><Text size={16} style={{ lineHeight: 18 }} color={colors.paper}>Скорая</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="или 112 · Экстренная помощь" onPress={() => onCall('112')} style={styles.number}><Text size={14} color={colors.paper}>или 112</Text></Pressable>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginTop: 16 },
  box: { justifyContent: 'center', gap: 4, minHeight: 116, padding: 8, borderRadius: 18, backgroundColor: colors.urgent },
  number: { minHeight: 44, minWidth: 56, alignItems: 'center', justifyContent: 'center' },
});
