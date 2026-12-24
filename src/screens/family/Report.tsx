import { useState } from 'react';
import { Task } from '../../contract/types';
import { date } from '../../dates';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Report({ completed, upcoming, tz, onClose }: { completed: Task[]; upcoming: Task[]; tz: string; onClose: () => void }) {
  const [page, setPage] = useState(0);
  return <Sheet title={['Отчёт месяца · Что сделано', 'Отчёт месяца · Результаты', 'Отчёт месяца · Что дальше'][page]} onClose={onClose}>
    <Text>{page + 1} из 3</Text>
    {page === 0 && (completed.length ? completed.map(t => <Text key={t.id}>{t.done_at ? date(t.done_at, tz) : ''} · {t.title}</Text>) : <Text>За этот месяц пока нет завершённых дел.</Text>)}
    {page === 1 && completed.map(t => <Text key={t.id}>{t.title}: {t.family_result}</Text>)}
    {page === 2 && upcoming.filter(t => t.state !== 'cancelled').slice(0, 4).map(t => <Text key={t.id}>{t.title} · {t.state === 'waiting_family' ? 'Ждём вашего решения' : t.due_at ? date(t.due_at, tz) : 'Согласовано, дату уточнит куратор'}</Text>)}
    {page < 2 && <Button label="Дальше" onPress={() => setPage(page + 1)} />}
    {page > 0 && <Button kind="plain" label="Предыдущий экран" onPress={() => setPage(page - 1)} />}
    {page === 2 && <Button label="Закрыть отчёт" onPress={onClose} />}
  </Sheet>;
}
