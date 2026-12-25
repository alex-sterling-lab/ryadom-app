import { CareFocus } from './home/CareFocus';
import { Medical } from './medical/Medical';
import { usePatientSelection } from '../family-selection';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import { TourAnchor } from '../tour/Anchor';
import { setTour, useTour } from '../tour/store';
export function PlanScreen() {
  const selected = usePatientSelection(); return <PlanBody key={selected} />;
}
function PlanBody() {
  const [medical, setMedical] = useState(false);
  const router = useRouter();
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    const base = await familyData('plan');
    const summary = base.patient && !base.home?.access_closed ? await api.getCareSummary(base.patient.id) : { completed: [], risks: [] };
    return { ...base, ...summary, readings: base.patient && !base.home?.access_closed ? (await api.getMedical(base.patient.id)).readings : [] };
  }, []));
  const tour = useTour();
  useEffect(() => { if (tour.report && data) { setReport(true); setTour({ report: false }); } }, [tour.report, data]);
  const [picked, setPicked] = useState<Task | null>(null); const [report, setReport] = useState(false);
  const tz = data?.patient?.tz || 'Europe/Samara';
  const groups = planGroups(data?.tasks || [], tz);
  const completed = data?.completed.filter(t => inCurrentMonth(t, tz)) || [];
  const nextAt = groups[1][0]?.target_at || groups[1][0]?.due_at;
  const nextLabel = nextAt ? new Intl.DateTimeFormat('ru-RU', { month: 'long', timeZone: tz }).format(new Date(nextAt)) : 'Дальше';
  const open = (task: Task) => task.state === 'waiting_family' ? router.push(`/decision/${task.id}`) : setPicked(task);
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}>
    <TopBar title="План заботы" />
    {data && <ParentPicker parents={data.me.parents} />}
    {data && (!data.patient ? <Block><Text>{f.noParent}</Text></Block> : data.home?.access_closed ? <Block><Text>{f.closed}</Text></Block> : <>
      <CareFocus id={data.patient.id} profile={data.home?.care_profile} />
      {groups.map((group, i) => <Block key={i} title={i ? nextLabel : 'Этот месяц'} gap>
        {!group.length && <Text>{f.emptyPlan}</Text>}
        {group.map(task => <View key={task.id} style={{ gap: 6 }}>
          <Row first title={`${task.due_at ? date(task.due_at, tz) : task.target_at ? `Пройти до ${date(task.target_at, tz)}` : ''}${task.due_at || task.target_at ? ' · ' : ''}${task.title}`} meta={task.state === 'waiting_family' ? task.kind === 'money' ? '5\u00A0сеансов · требуется ваше решение' : 'Три даты на выбор' : task.due_at ? `${time(task.due_at, tz)} · ${task.why}` : 'Дату согласует куратор'} onPress={() => open(task)} right={<View style={{ marginLeft: 'auto', alignItems: 'flex-end', maxWidth: '100%' }}><Badge pending={task.state === 'waiting_family'}>{taskBadge(task)}</Badge></View>} />
        </View>)}
      </Block>)}
      <Block title="Разделы заботы"><Row first title="Открыть медкарту" onPress={() => setMedical(true)} /></Block>
      <TourAnchor step={1}>
      <Block title={`Что уже сделано в ${monthIn(undefined, tz)}`} gap>
        {completed.filter(t => /Терапевт|дневник|выписк/.test(t.title)).slice(0, 3).map(t => <Text key={t.id} color={colors.ok}>✓ {t.title}{t.done_at ? ` · ${date(t.done_at, tz)}` : ''}</Text>)}
        {!completed.length && <Text>За этот месяц пока нет завершённых дел.</Text>}
        <Button kind="plain" label="Открыть отчёт месяца →" onPress={() => setReport(true)} />
      </Block>
      </TourAnchor>
      <Block title="Годовой план и риски" gap>{data.risks.map(risk => <Row key={risk.title} first title={risk.title} meta={risk.detail} right={<View style={{ marginLeft: 'auto', alignItems: 'flex-end', maxWidth: '100%' }}><Badge pending={risk.status === 'В процессе'}>{risk.status}</Badge></View>} />)}</Block>
    </>)}
    {medical && data?.patient && <Medical id={data.patient.id} onClose={() => setMedical(false)} />}
    {picked && <Sheet title={picked.title} onClose={() => setPicked(null)}><Badge>{taskBadge(picked)}</Badge><Text>{picked.why}</Text>{picked.due_at && <Text>{date(picked.due_at, tz)} · {time(picked.due_at, tz)}</Text>}</Sheet>}
    {report && <Report readings={data?.readings} completed={completed} upcoming={data?.tasks || []} tz={tz} onClose={() => setReport(false)} />}
  </Screen>;
}
