import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { colors, radius, size, space, tap } from '../theme';
import { Icon, IconName } from './Icon';
import { Text } from './Text';

const kinds = {
  /** Главное действие экрана, одно. */ primary: { bg: colors.brand, ink: colors.paper, edge: colors.brand },
  /** Второе действие на белом. */ plain: { bg: colors.soft, ink: colors.text, edge: colors.soft },
  /** Белая кнопка на цветном блоке. */ paper: { bg: colors.paper, ink: colors.text, edge: colors.paper },
  /** Крупная тёплая кнопка у родителя. */ accent: { bg: colors.brand, ink: colors.paper, edge: colors.brand },
  outline: { bg: colors.soft, ink: colors.text, edge: colors.soft },
  text: { bg: colors.canvas, ink: colors.muted, edge: colors.canvas },
  destructive: { bg: colors.canvas, ink: colors.destructive, edge: colors.canvas },
  urgent: { bg: colors.urgent, ink: colors.paper, edge: colors.urgent },
} as const;

interface Props {
  trailing?: ReactNode; label: string; onPress: () => void; kind?: keyof typeof kinds; icon?: IconName; hint?: string;
  textSize?: number; minHeight?: number; disabled?: boolean; /** Значок над словами: для крупных кнопок. */ stacked?: boolean; accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}
export function Button({ trailing, label, onPress, kind = 'primary', icon, hint, textSize = size.body, minHeight = tap + 8, disabled, stacked, accessibilityLabel, style }: Props) {
  const c = disabled ? { bg: colors.soft, ink: colors.muted } : kinds[kind];
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={accessibilityLabel || [label, hint].filter(Boolean).join('. ')} accessibilityState={{ disabled: !!disabled }}
      disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.box, { backgroundColor: pressed && !disabled && (kind === 'primary' || kind === 'accent') ? colors.pressed : pressed && !disabled && kind === 'urgent' ? colors.urgentPressed : c.bg, minHeight, borderRadius: ['plain', 'paper'].includes(kind) ? 12 : radius.field }, stacked && styles.stacked, pressed && { opacity: 0.9 }, style]}
    >
      {icon && <Icon name={icon} color={c.ink} size={Math.round(textSize * 1.3)} />}
      <View style={styles.words}>
        <Text font="strong" size={textSize} color={c.ink} style={styles.label}>{label}</Text>
        {hint && <Text size={Math.min(textSize - 4, 22)} color={c.ink} style={styles.label}>{hint}</Text>}
      </View>
      {trailing}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.s, paddingHorizontal: space.xl, paddingVertical: space.s + 2, borderRadius: radius.pill, borderWidth: 0 },
  stacked: { flexDirection: 'column', gap: space.xs },
  words: { flexShrink: 1, alignItems: 'center' },
  label: { textAlign: 'center' },
});
