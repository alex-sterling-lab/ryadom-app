import { StyleSheet, Text as NativeText, TextProps } from 'react-native';
import { colors, Font, fonts, size as sizes } from '../theme';
import { Children } from 'react';
import { numberText } from './numberText';

type Props = TextProps & { font?: Font; size?: number; color?: string; heading?: boolean };

/** Весь текст приложения. Системный размер шрифта не отключаем: высоту строк считает сам. */
export function Text({ font = 'ui', size = sizes.body, color = colors.text, heading, style, children, ...rest }: Props) {
  const ratio = !['title', 'editorial', 'fallback'].includes(font) ? 1.42 : 1.22;
  return (
    <NativeText
      accessibilityRole={heading ? 'header' : undefined}
      {...rest}
      children={Children.map(children, child => typeof child === 'string' ? numberText(child) : child)}
      style={[styles.base, { fontFamily: fonts[font], fontSize: size, lineHeight: Math.round(size * ratio), letterSpacing: ['title', 'editorial'].includes(font) ? -size * 0.015 : 0, color }, style]}
    />
  );
}
const styles = StyleSheet.create({ base: { flexShrink: 1, minWidth: 0, fontVariant: ['tabular-nums', 'lining-nums'] } });
