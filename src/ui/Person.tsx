import { StyleSheet, View } from 'react-native';
import { t } from '../strings';
import { colors, size, space } from '../theme';
import { Button } from './Button';
import { Text } from './Text';

/** Человек и кнопка звонка. Стоит на цветном блоке. */
export function Person({ name, role, onCall }: { name: string; role: string; onCall: () => void }) {
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text font="strong">{name}</Text>
        <Text size={size.body - 1} color={colors.muted}>{role}</Text>
      </View>
      <Button kind="paper" icon="phone" label={t.call} accessibilityLabel={`${t.call}: ${name}, ${role}`} onPress={onCall} style={styles.call} />
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.s, paddingVertical: space.s },
  words: { flex: 1, minWidth: 110 },
  call: { paddingHorizontal: 18, minHeight: 48 },
});
