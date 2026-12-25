import { dayName } from '../dates';
import { QueueTask } from './staff/QueueTask';
import { StatusEditor } from './staff/StatusEditor';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { api } from '../api';
import { ApiError, QueueFilter } from '../contract/api';
import { activeTask, deadline, queueGroup, queueMatches } from '../queue';
import { colors } from '../theme';
import { staff } from '../strings-staff';
import { useLoad } from '../useLoad';
import { Block } from '../ui/Block';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';
import { Chips } from '../ui/Chips';
import { Field } from '../ui/Field';
import { Leave } from '../ui/Leave';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { Duty } from './staff/Duty';
import { TourAnchor } from '../tour/Anchor';
const filters: [QueueFilter, string][] = [['all', 'Все'], ['overdue', 'Просрочено'], ['soon', 'Меньше 15 мин'], ['waiting_family', 'Ждём семью'], ['today', 'Сегодня']];
export function QueueScreen() {
  const router = useRouter(); const [filter, setFilter] = useState<QueueFilter>('all'); const [picking, setPicking] = useState(false);
  const [summary, setSummary] = useState(false); const [summaryId, setSummaryId] = useState<string | null>(null);
  const [query, setQuery] = useState(''); const [duty, setDuty] = useState(false); const [clock, setClock] = useState(Date.now());
  useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 30000); return () => clearInterval(timer); }, []);
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    try { const tasks = await api.getQueue('all'); const me = await api.me(); return { tasks, people: me.parents, duty: await api.getDuty() }; }
    catch (e) { if (e instanceof ApiError && ['forbidden', 'access_closed', 'unauthorized'].includes(e.code)) return null; throw e; }
  }, []));
  const create = (id: string) => { setPicking(false); router.push(`/family?id=${id}&new=1`); };
  const search = query.trim().toLocaleLowerCase('ru-RU');
  const tasks = (data?.tasks || []).filter(t => activeTask(t) && `${t.title} ${data?.people.find(p => p.id === t.patient_id)?.name || ''} ${data?.people.find(p => p.id === t.patient_id)?.city || ''}`.toLocaleLowerCase('ru-RU').includes(search));
  const visible = tasks.filter(t => queueMatches(t, filter, data?.people || [], clock)).sort((a, b) => (deadline(a) || '9999').localeCompare(deadline(b) || '9999'));
  const groups = [...new Set(visible.map(queueGroup))].map(title => ({ title, tasks: visible.filter(t => queueGroup(t) === title) }));
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}>
    <View style={{ padding: 20, gap: 8 }}><Brand staff /><Text size={13}>Марина Ветрова · {data?.people.length || 58} пациентов</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}><Text heading font="title" size={32}>Очередь</Text>
        {!!data?.people.length && <Button minHeight={44} textSize={13} label="+ Задача" onPress={() => data.people.length === 1 ? create(data.people[0].id) : setPicking(true)} />}
      </View>
      {data && <><Field hideLabel label="Поиск" placeholder="Поиск по пациенту или городу" style={{ minHeight: 44, paddingVertical: 8 }} value={query} onChangeText={setQuery} />
        <View style={{ flexDirection: 'row', gap: 8 }}><Button kind="plain" minHeight={44} textSize={13} style={{ flex: 1, paddingHorizontal: 6 }} label="Обновить сводку" onPress={() => setSummary(true)} />
        <Button kind="plain" minHeight={44} textSize={13} style={{ flex: 1, paddingHorizontal: 6 }} label="Дежурство 24/7" onPress={() => setDuty(true)} /></View></>}
    </View>
    {!data && phase === 'ready' && <Block><Text>{staff.closed}</Text></Block>}
    {data && <TourAnchor step={4}><Chips thin wrap label="Фильтры очереди" items={filters.map(([v, title]) => [v, `${title} · ${tasks.filter(t => queueMatches(t, v, data.people, clock)).length}`])} value={filter} choose={setFilter} />
      <View style={{ paddingHorizontal: 20, marginTop: 12 }}><Text size={13} color={colors.muted}>{data.people.length} пациентов под наблюдением · В очереди: {visible.length}</Text></View>
      {!visible.length && <Block><Text>По выбранным условиям задач нет.</Text></Block>}
      {groups.map(group => <Block key={group.title} title={group.title} gap>{group.tasks.map(task => <QueueTask key={task.id} task={task} patient={data.people.find(p => p.id === task.patient_id)} clock={clock} open={() => router.push(`/family?id=${task.patient_id}`)} />)}</Block>)}
      <Block title="Сделано сегодня" gap>{data.tasks.filter(task => task.state === 'done' && task.done_at && dayName(task.done_at, data.people.find(p => p.id === task.patient_id)?.tz || 'Europe/Samara') === 'сегодня').map(task => <QueueTask key={task.id} task={task} patient={data.people.find(p => p.id === task.patient_id)} clock={clock} done open={() => router.push(`/family?id=${task.patient_id}`)} />)}</Block>
    </TourAnchor>}
    <View style={{ paddingHorizontal: 20, marginTop: 24 }}><Leave /></View>
    {picking && <Sheet title={staff.pickFamily} onClose={() => setPicking(false)}>{data?.people.map(p => <Row key={p.id} first title={p.name} onPress={() => create(p.id)} />)}</Sheet>}
    {summary && data && <Sheet title="Выберите семью для сводки" onClose={() => setSummary(false)}>{data.people.filter(p => p.consent === 'accepted').map(p => <Row key={p.id} first title={p.name} onPress={() => { setSummary(false); setSummaryId(p.id); }} />)}</Sheet>}
    {summaryId && <Sheet title="Обновить сводку семье" onClose={() => setSummaryId(null)}><StatusEditor id={summaryId} current={null} onSaved={() => { setSummaryId(null); reload(); }} /></Sheet>}
    {duty && data && <Duty value={data.duty} saved={reload} close={() => setDuty(false)} />}
  </Screen>;
}
