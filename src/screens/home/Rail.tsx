import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { colors } from '../../theme';
import { Text } from '../../ui/Text';
import { Day } from './days';
import { haptic } from '../../ui/haptic';
export function Rail({ days, active, onPick }: { days: Day[]; active: string; paper?: string; onPick: (day: Day) => void }) {
  const scroll = useRef<ScrollView>(null); const [viewport, setViewport] = useState(0);
  const { fontScale } = useWindowDimensions();
  // Целое число ячеек в ширину ленты: ни одна дата не обрезается краем.
  const least = Math.max(56, 56 * fontScale);
  const fit = Math.max(1, Math.min(days.length, Math.floor((viewport + 8) / (least + 8))));
  const cell = viewport ? (viewport - 8 * (fit - 1)) / fit : least;
  const index = Math.max(0, days.findIndex(d => d.key === active));
  const align = () => scroll.current?.scrollTo({ x: Math.max(0, Math.min(index - 2, days.length - fit)) * (cell + 8), animated: false });
  return <View style={styles.rail} onLayout={e => setViewport(e.nativeEvent.layout.width)}><ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} snapToInterval={cell + 8} accessibilityRole="tablist" accessibilityLabel="События и визиты"
    onContentSizeChange={align} contentContainerStyle={{ gap: 8 }}>
    {days.map(d => { const on = d.key === active; return <Pressable key={d.key} accessibilityRole="tab" accessibilityLabel={`${d.name}, открыть события`} accessibilityState={{ selected: on }} aria-selected={on} onPress={() => { onPick(d); void haptic(); }}
      style={({ pressed }) => [styles.cell, { width: cell, backgroundColor: on ? colors.selected : colors.canvas }, pressed && { opacity: 0.6 }]}>
      <Text font="number" size={20}>{d.day}</Text><Text size={12} color={colors.muted}>{d.label}</Text>
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.bronze }} />
    </Pressable>; })}</ScrollView></View>;
}
const styles = StyleSheet.create({ rail: { marginTop: 12, marginHorizontal: 20 }, cell: { alignItems: 'center', justifyContent: 'center', gap: 5, paddingVertical: 8, paddingHorizontal: 2, minHeight: 82, borderRadius: 18 } });
