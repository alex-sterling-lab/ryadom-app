import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { cardShadow, colors, space } from '../theme';
import { Text } from './Text';
interface Props { title?: string; children: ReactNode; fill?: 'paper' | 'soft' | 'accent'; titleSize?: number; round?: boolean; last?: boolean; gap?: boolean }
export function Block({ title, children, fill = 'paper', gap }: Props) {
  return <View style={styles.section}>{!!title && <SectionTitle>{title}</SectionTitle>}
    <View style={[styles.card, { backgroundColor: fill === 'paper' ? colors.paper : colors.soft }, gap && { gap: space.m }]}>{children}</View>
  </View>;
}
export function SectionTitle({ children }: { children: string; size?: number }) {
  return <Text heading font="eyebrow" size={11} color={colors.eyebrow} style={styles.title}>{children.toLocaleUpperCase('ru-RU')}</Text>;
}
const styles = StyleSheet.create({
  section: { paddingHorizontal: space.xl, marginTop: 24, gap: 10 },
  card: { padding: 18, borderRadius: 18, borderWidth: 1, borderColor: colors.line, ...cardShadow },
  title: { letterSpacing: 0.88 },
});
