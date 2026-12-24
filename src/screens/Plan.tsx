import { Service } from './service/Service';
import { Medical } from './medical/Medical';
import { usePatientSelection } from '../family-selection';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { ParentPicker } from '../ui/ParentPicker';
import { api } from '../api';
import { Task } from '../contract/types';
import { date, time } from '../dates';
import { f } from '../strings-family';
import { colors } from '../theme';
import { useLoad } from '../useLoad';
import { Badge } from '../ui/Badge';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { familyData } from './family/data';
import { inCurrentMonth, monthIn, planGroups, taskBadge } from './family/plan';
import { Report } from './family/Report';
export function PlanScreen() {
  const selected = usePatientSelection(); return <PlanBody key={selected} />;
}
function PlanBody() {
  const [service, setService] = useState(false);
  const [medical, setMedical] = useState(false);
  const router = useRouter();
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    const base = await familyData('plan');
    const summary = base.patient && !base.home?.access_closed ? await api.getCareSummary(base.patient.id) : { completed: [], risks: [] };
    return { ...base, ...summary };
  }, []));
  const [picked, setPicked] = useState<Task | null>(null); const [report, setReport] = useState(false);
  const tz = data?.patient?.tz || 'Europe/Samara';
  const groups = planGroups(data?.tasks || [], tz);
  const completed = data?.completed.filter(t => inCurrentMonth(t, tz)) || [];
  const nextAt = groups[1][0]?.target_at || groups[1][0]?.due_at;
  const nextLabel = nextAt ? new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: tz }).format(new Date(nextAt)) : 'Дальше';
  const open = (task: Task) => task.state === 'waiting_family' ? router.push(`/decision/${task.id}`) : setPicked(task);
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}>
    <TopBar title="План заботы" /><View style={{ paddingHorizontal: 20 }}><Text size={13} color={colors.muted}>План здоровья · {data?.patient?.relation_label}</Text></View>
    {data && <ParentPicker parents={data.me.parents} />}
    {data && (!data.patient ? <Block><Text>{f.noParent}</Text></Block> : data.home?.access_closed ? <Block><Text>{f.closed}</Text></Block> : <>
      {groups.map((group, i) => <Block key={i} title={i ? nextLabel : 'Этот месяц'} gap>
        {!group.length && <Text>{f.emptyPlan}</Text>}
        {group.map(task => <View key={task.id} style={{ gap: 6 }}><Badge pending={task.state === 'waiting_family'}>{taskBadge(task)}</Badge>
          <Row first title={`${task.due_at ? date(task.due_at, tz) : task.target_at ? `До ${date(task.target_at, tz)}` : ''}${task.due_at || task.target_at ? ' · ' : ''}${task.title}`} meta={task.state === 'waiting_family' ? task.kind === 'money' ? `Забота: ${data.patient.name} · Требует вашего решения` : 'Три даты на выбор' : task.due_at ? `${time(task.due_at, tz)} · ${task.why}` : 'Дату согласует куратор'} onPress={() => open(task)} />
        </View>)}
      </Block>)}
      <Block title="Разделы заботы"><Row first title="Открыть медкарту" onPress={() => setMedical(true)} /><Row title="Сервис и деньги" onPress={() => setService(true)} /></Block>
      <Block title={`Что уже сделано в ${monthIn(undefined, tz)}`} gap>
        {completed.filter(t => /Терапевт|дневник|выписк/.test(t.title)).slice(0, 3).map(t => <Text key={t.id}>{t.title}</Text>)}
        {!completed.length && <Text>За этот месяц пока нет завершённых дел.</Text>}
        <Button kind="plain" label="Смотреть отчёт месяца" onPress={() => setReport(true)} />
      </Block>
      <Block title="Годовой план и риски" gap>{data.risks.map(risk => <View key={risk.title} style={{ gap: 8 }}><Text font="strong">{risk.title}</Text><Text size={14} color={colors.muted}>{risk.detail}</Text><Badge pending={risk.status === 'В процессе'}>{risk.status}</Badge></View>)}</Block>
    </>)}
    {service && data?.patient && <Service id={data.patient.id} onClose={() => setService(false)} />}
    {medical && data?.patient && <Medical id={data.patient.id} onClose={() => setMedical(false)} />}
    {picked && <Sheet title={picked.title} onClose={() => setPicked(null)}><Badge>{taskBadge(picked)}</Badge><Text>{picked.why}</Text>{picked.due_at && <Text>{date(picked.due_at, tz)} · {time(picked.due_at, tz)}</Text>}</Sheet>}
    {report && <Report completed={completed} upcoming={data?.tasks || []} tz={tz} onClose={() => setReport(false)} />}
  </Screen>;
}
