import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { api } from '../api';
import { ApiError, QueueFilter } from '../contract/api';
import { Task } from '../contract/types';
import { date, dayDiff } from '../dates';
import { staff } from '../strings-staff';
import { f } from '../strings-family';
import { useLoad } from '../useLoad';
import { Block } from '../ui/Block';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';
import { Leave } from '../ui/Leave';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
const filters: [QueueFilter, string][] = [['overdue', 'Просрочено'], ['today', 'Сегодня'], ['waiting_family', 'Ждём семью'], ['all', 'Все']];
export function QueueScreen() {
  const router = useRouter(); const [filter, setFilter] = useState<QueueFilter>('all'); const [picking, setPicking] = useState(false);
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    try { const tasks = await api.getQueue(filter); const me = await api.me(); return { tasks, people: me.parents, me: me.profile }; }
    catch (e) { if (e instanceof ApiError && ['forbidden', 'access_closed', 'unauthorized'].includes(e.code)) return null; throw e; }
  }, [filter]));
  const create = (id: string) => { setPicking(false); router.push(`/family/${id}?new=1`); };
  const tz = (t: Task) => data?.people.find(p => p.id === t.patient_id)?.tz || 'Europe/Samara';
  const events = data?.tasks.filter(t => t.kind !== 'question' && t.state !== 'waiting_family' && t.state !== 'cancelled') || [];
  const today = (t: Task, at: string) => dayDiff(at, tz(t)) === 0;
  const done = filter === 'overdue' ? [] : events.filter(t => t.state === 'done' && !!t.done_at && today(t, t.done_at));
  const groups = [
    { title: 'Сервисные заявки', tasks: data?.tasks.filter(t => t.service_request && t.service_request !== 'family_care' && !['done', 'cancelled'].includes(t.state)) || [] },
    { title: 'Заявки на подключение семьи', tasks: data?.tasks.filter(t => t.service_request === 'family_care' && !['done', 'cancelled'].includes(t.state)) || [] },
    { title: 'Медицинские заявки', tasks: data?.tasks.filter(t => t.medical_request && !['done', 'cancelled'].includes(t.state)) || [] },
    { title: 'Ждут ответа семьи', tasks: data?.tasks.filter(t => t.state === 'waiting_family') || [] },
    { title: filter === 'overdue' ? 'Просроченные события' : 'События сегодня', tasks: events.filter(t => t.state !== 'done' && !!t.due_at && (filter === 'overdue' || today(t, t.due_at))) },
    ...(done.length ? [{ title: 'Сделано сегодня', tasks: done }] : []),
    { title: 'Вопросы от близких', tasks: data?.tasks.filter(t => t.kind === 'question' && t.question?.status !== 'answered' && t.state !== 'done') || [] },
  ];
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}>
    <View style={{ padding: 20, gap: 12 }}><Brand staff /><Text>Марина Ветрова</Text><Text heading font="title" size={32}>Очередь</Text></View>
    {!data && phase === 'ready' && <Block><Text>{staff.closed}</Text></Block>}
    <Block gap>{!!data?.people.length && <Button label={staff.newTask} onPress={() => data.people.length === 1 ? create(data.people[0].id) : setPicking(true)} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{filters.map(([v, label]) => <Button key={v} kind="plain" label={`${filter === v ? '✓ ' : ''}${label}`} onPress={() => setFilter(v)} style={{ paddingHorizontal: 12 }} />)}</View>
    </Block>
    {data && groups.filter(group => group.tasks.length).map(group => <Block key={group.title} title={group.title} gap>
      {group.tasks.map((task, i) => <Row key={task.id} first={!i} title={task.title} meta={`${data.people.find(p => p.id === task.patient_id)?.name} · ${f.states[task.state]}${task.due_at || task.reply_by ? ` · ${date((task.due_at || task.reply_by)!, tz(task))}` : ''}`} onPress={() => router.push(`/family/${task.patient_id}`)} />)}
    </Block>)}
    <Block title="Семьи">{data?.people.map(p => <Row key={p.id} first title={`Семья Лавровых · ${p.name}`} onPress={() => router.push(`/family/${p.id}`)} />)}</Block><Block><Leave /></Block>
    {picking && <Sheet title={staff.pickFamily} onClose={() => setPicking(false)}>{data?.people.map(p => <Row key={p.id} first title={p.name} onPress={() => create(p.id)} />)}</Sheet>}
  </Screen>;
}
