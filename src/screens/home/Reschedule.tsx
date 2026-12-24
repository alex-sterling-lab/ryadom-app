import { useCallback, useState } from 'react';
import { api } from '../../api';
import { Task } from '../../contract/types';
import { capital, moment } from '../../dates';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { haptic } from '../../ui/haptic';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Reschedule({ task, tz, saved, close }: { task: Task; tz: string; saved: (at: string) => void; close: () => void }) {
  const { data, phase, reload } = useLoad(useCallback(() => api.getVisitSlots(task.id), [task.id]));
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const choose = async (at: string) => {
    if (busy) return; setBusy(true); setError('');
    try { await api.rescheduleVisit(task.id, at, task.due_at!); void haptic(); saved(at); close(); }
    catch { setError('Не удалось перенести визит. Закройте окно и обновите расписание.'); } finally { setBusy(false); }
  };
  return <Sheet title="Перенести визит" onClose={close}>
    <Text>{task.title}</Text><Text>Выберите новое окно. Демо-расписание обновится для семьи, родителя и куратора.</Text>
    {phase === 'loading' && <Text>Загружаем окна…</Text>}
    {phase === 'error' && <Button kind="plain" label="Повторить загрузку окон" onPress={reload} />}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    {data?.map(at => <Button key={at} kind="plain" label={capital(moment(at, tz))} disabled={busy} onPress={() => choose(at)} />)}
  </Sheet>;
}
