import { useState } from 'react';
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
  const next = upcoming.filter(t => !['cancelled', 'done'].includes(t.state));
  const dynamics = (['pressure', 'sugar'] as const).flatMap(metric => {
    const rows = readings.filter(r => r.metric === metric).sort((a, b) => a.at.localeCompare(b.at));
    if (!rows.length) return [];
    const first = rows[0], last = rows[rows.length - 1];
    const format = (r: Reading) => `${String(r.value).replace('.', ',')}${r.second ? `/${r.second}` : ''}`;
    return [`${metric === 'pressure' ? 'Давление' : 'Сахар'}: ${format(first)} → ${format(last)}. Записи переданы врачу.`];
  });
  const cards = [
    { title: 'Сделано командой', lines: completed.map(t => `${t.done_at ? date(t.done_at, tz) + ' · ' : ''}${t.title}`), empty: 'За этот месяц пока нет завершённых дел.' },
    { title: 'Динамика простыми словами', lines: dynamics.length ? dynamics : completed.filter(t => t.family_result).map(t => t.family_result!), empty: 'Результатов за этот месяц пока нет.' },
    { title: `План на ${new Intl.DateTimeFormat('ru-RU', { month: 'long' }).format(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1))}`, lines: next.map(t => `${t.title} · ${t.state === 'waiting_family' ? 'Ждём вашего решения' : t.due_at ? date(t.due_at, tz) : 'Согласовано, дату уточнит куратор'}`), empty: 'Ближайших дел пока нет.' },
  ];
  return <Sheet title="Отчёт месяца" onClose={onClose}>
    <Text size={13}>Листайте три карточки отчёта вбок.</Text>
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)}><ScrollView horizontal pagingEnabled accessibilityLabel="Три карточки отчёта месяца">
    {cards.map(card => <View key={card.title} style={[styles.card, { width }]}>
      <Text heading font="title" size={26}>{card.title}</Text>
      {card.lines.length ? card.lines.map((line, i) => <Text key={i}>{line}</Text>) : <Text color={colors.muted}>{card.empty}</Text>}
    </View>)}</ScrollView></View>
    <Button kind="plain" label={details ? 'Скрыть подробности отчёта' : 'Подробные результаты'} onPress={() => setDetails(v => !v)} />
    {details && completed.map(t => <Text key={t.id}>{t.title} · {t.family_result || t.why}</Text>)}
    <Button label="Закрыть отчёт" onPress={onClose} />
  </Sheet>;
}
const styles = StyleSheet.create({ card: { padding: 18, gap: 12, borderRadius: 18, backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, ...cardShadow } });
