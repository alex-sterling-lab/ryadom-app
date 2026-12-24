import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../../theme';
import { Text } from '../../ui/Text';
import { Day } from './days';
export function Rail({ days, active, onPick }: { days: Day[]; active: string; paper?: string; onPick: (day: Day) => void }) {
  const scroll = useRef<ScrollView>(null);
  const { fontScale } = useWindowDimensions();
  const cell = Math.max(56, 56 * fontScale);
  const index = Math.max(0, days.findIndex(d => d.key === active));
  return <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator accessibilityRole="tablist" accessibilityLabel="События и визиты" style={styles.rail}
    onContentSizeChange={() => scroll.current?.scrollTo({ x: Math.max(0, (index - 2) * (cell + 8)), animated: false })} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
    {days.map(d => { const on = d.key === active; return <Pressable key={d.key} accessibilityRole="tab" accessibilityLabel={`${d.name}, открыть события`} accessibilityState={{ selected: on }} aria-selected={on} onPress={() => onPick(d)}
      style={({ pressed }) => [styles.cell, { minWidth: cell, backgroundColor: on ? colors.selected : colors.canvas }, pressed && { opacity: 0.6 }]}>
      <Text font="number" size={20}>{d.day}</Text><Text size={12} color={colors.muted}>{d.label}</Text>
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.bronze }} />
    </Pressable>; })}</ScrollView>;
}
const styles = StyleSheet.create({ rail: { flexGrow: 0, marginTop: 12 }, cell: { alignItems: 'center', justifyContent: 'center', gap: 5, padding: 8, minHeight: 82, borderRadius: 18 } });
