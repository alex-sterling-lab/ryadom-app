import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Reading } from '../../contract/medical';
import { Task } from '../../contract/types';
import { date } from '../../dates';
import { cardShadow, colors } from '../../theme';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Report({ readings = [], completed, upcoming, tz, onClose }: { readings?: Reading[]; completed: Task[]; upcoming: Task[]; tz: string; onClose: () => void }) {
  const [width, setWidth] = useState(280); const [details, setDetails] = useState(false);
  const [page, setPage] = useState(0); const scroll = useRef<ScrollView>(null); const card = width - 28, step = card + 10;
  const go = (n: number) => { setPage(n); scroll.current?.scrollTo({ x: n * step, animated: true }); };
  const next = upcoming.filter(t => !['cancelled', 'done'].includes(t.state));
  const dynamics = (['pressure', 'sugar'] as const).flatMap(metric => {
    const rows = readings.filter(r => r.metric === metric).sort((a, b) => a.at.localeCompare(b.at));
    if (!rows.length) return [];
    const first = rows[0], last = rows[rows.length - 1];
    const format = (r: Reading) => `${String(r.value).replace('.', ',')}${r.second ? `/${r.second}` : ''}`;
    const calm = metric === 'pressure' ? last.value <= 130 && (last.second ?? 0) <= 85 : last.value <= 6.1;
    return [`${metric === 'pressure' ? 'Давление' : 'Сахар'}: ${format(first)} → ${format(last)}. ${calm ? 'Колебания в пределах нормы.' : 'Выше нормы, врач посмотрит записи.'}`];
  });
  const cards = [
    { title: 'Сделано командой', lines: completed.map(t => `${t.done_at ? date(t.done_at, tz) + ' · ' : ''}${t.title}`), empty: 'За этот месяц пока нет завершённых дел.' },
    { title: 'Динамика простыми словами', lines: dynamics.length ? dynamics : completed.filter(t => t.family_result).map(t => t.family_result!), empty: 'Результатов за этот месяц пока нет.' },
    { title: `План на ${new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1))}`, lines: next.map(t => `${t.title} · ${t.state === 'waiting_family' ? 'Ждём вашего решения' : t.due_at ? date(t.due_at, tz) : 'Согласовано, дату уточнит куратор'}`), empty: 'Ближайших дел пока нет.' },
  ];
  return <Sheet title="Отчёт месяца" onClose={onClose}>
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)}><ScrollView ref={scroll} horizontal snapToInterval={step} decelerationRate="fast" scrollEventThrottle={50} onScroll={e => setPage(Math.min(cards.length - 1, Math.round(e.nativeEvent.contentOffset.x / step)))} accessibilityLabel="Три карточки отчёта месяца" contentContainerStyle={{ gap: 10 }}>
    {cards.map(item => <View key={item.title} style={[styles.card, { width: card }]}>
      <Text heading font="title" size={26}>{item.title}</Text>
      {item.lines.length ? item.lines.map((line, i) => <Text key={i}>{line}</Text>) : <Text color={colors.muted}>{item.empty}</Text>}
    </View>)}</ScrollView></View>
    <View style={styles.pager}>
      <Button kind="plain" label="← Назад" disabled={page === 0} onPress={() => go(page - 1)} style={{ paddingHorizontal: 12 }} />
      <View accessibilityLabel={`Карточка ${page + 1} из ${cards.length}`} style={styles.dots}>{cards.map((item, i) => <View key={item.title} style={[styles.dot, i === page && styles.on]} />)}</View>
      <Button kind="plain" label="Дальше →" disabled={page === cards.length - 1} onPress={() => go(page + 1)} style={{ paddingHorizontal: 12 }} />
    </View>
    <Button kind="plain" label={details ? 'Скрыть подробности отчёта' : 'Подробные результаты'} onPress={() => setDetails(v => !v)} />
    {details && completed.map(t => <Text key={t.id}>{t.title} · {t.family_result || t.why}</Text>)}
    <Button label="Закрыть отчёт" onPress={onClose} />
  </Sheet>;
}
const styles = StyleSheet.create({ card: { padding: 18, gap: 12, borderRadius: 18, backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, ...cardShadow },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.disabled }, on: { width: 20, backgroundColor: colors.brand } });
