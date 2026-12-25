import { useId, useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { colors, fonts, radius, size, space, tap } from '../theme';
import { Text } from './Text';

interface Props extends TextInputProps { label: string; error?: string; help?: string; hideLabel?: boolean }
/** Поле ввода: подпись всегда видна, ошибка стоит под полем. */
export function Field({ label, error, help, hideLabel, multiline, style, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  const id = useId();
  const edge = error ? colors.destructive : focused ? colors.brand : colors.fieldLine;
  return (
    <View style={styles.wrap}>
      {!hideLabel && <Text nativeID={id} font="strong" size={size.small}>{label}</Text>}
      <TextInput
        {...rest} multiline={multiline} accessibilityLabel={label} accessibilityLabelledBy={hideLabel ? undefined : id} placeholderTextColor={colors.muted}
        onFocus={e => { setFocused(true); onFocus?.(e); }} onBlur={e => { setFocused(false); onBlur?.(e); }}
        style={[styles.input, { borderColor: edge }, multiline && styles.tall, style]}
      />
      {(error || help) && <Text size={size.small} color={error ? colors.destructive : colors.muted} accessibilityRole={error ? 'alert' : undefined}>{error || help}</Text>}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: space.xs + 2 },
  input: { outlineWidth: 0, minHeight: tap + 8, borderWidth: 1, borderRadius: radius.field, backgroundColor: colors.canvas, color: colors.text, fontFamily: fonts.ui, fontVariant: ['tabular-nums'], fontSize: size.body, paddingHorizontal: space.m, paddingVertical: space.m },
  tall: { minHeight: 120, textAlignVertical: 'top' },
});
