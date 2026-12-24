import { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View, ViewStyle } from 'react-native';
import { colors, size, space, tap } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

interface Props {
  title: string; meta?: string; icon?: IconName; onPress?: () => void; textSize?: number;
  /** Первая строка списка — без линии сверху. */ first?: boolean;
  /** Строка на медовом блоке: белый круг со стрелкой, подпись основным цветом. */ onAccent?: boolean;
  /** Вместо стрелки справа: слово состояния, дата. */ right?: ReactNode;
}
/** Строка списка: дело, вопрос, решение, семья в очереди. */
export function Row({ title, meta, icon, onPress, first, onAccent, right, textSize }: Props) {
  const { fontScale } = useWindowDimensions();
  const large = fontScale > 1.5;
  const body = (
    <>
      {icon && <Icon name={icon} color={colors.muted} />}
      <View style={[styles.words, large && { flex: 0, width: '100%' }, Platform.OS === 'web' && ({ minWidth: 'min-content' } as unknown as ViewStyle)]}>
        <Text font="strong" size={textSize || (onAccent ? size.body + 1 : size.body)}>{title}</Text>
        {!!meta && <Text size={textSize || (onAccent ? size.body - 1 : size.small)} color={onAccent ? colors.text : colors.muted}>{meta}</Text>}
      </View>
      {right || (onPress && <View style={onAccent && styles.go}><Icon name="next" color={onAccent ? colors.text : colors.muted} size={20} /></View>)}
    </>
  );
  const box = [styles.row, large && { flexDirection: 'column' as const, alignItems: 'stretch' as const }, !first && styles.split];
  if (!onPress) return <View style={box}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={[title, meta].filter(Boolean).join('. ').replace(/\u00ad/g, '')} onPress={onPress}
      style={({ pressed }) => [box, pressed && { opacity: 0.6 }]}>{body}</Pressable>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.m, minHeight: tap + 12, paddingVertical: space.m + 1 },
  split: { borderTopWidth: 1, borderTopColor: colors.divide },
  words: { flex: 1, minWidth: 0, gap: 2 },
  go: { width: tap, height: tap, borderRadius: tap / 2, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
});
