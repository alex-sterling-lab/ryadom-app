import { LaunchTracker } from './onboarding/LaunchTracker';
import { CareFocus } from './home/CareFocus';
import { BillingList } from './service/BillingList';
import { usePatientSelection } from '../family-selection';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { selectedPatient } from '../family-selection';
import { ParentPicker } from '../ui/ParentPicker';
import { Invitation } from './family/Invitation';
import { api, getDemoScenario } from '../api';
import { Preview, previewHome, previewParents } from '../demo/preview';
import { t } from '../strings';
import { useLoad } from '../useLoad';
import { Block, SectionTitle } from '../ui/Block';
import { Letter } from '../ui/Letter';
import { Screen } from '../ui/Screen';
import { Team } from '../ui/Team';
import { Urgent } from '../ui/Urgent';
import { Ask, MyQuestions } from './home/Blocks';
import { buildDays } from './home/days';
import { Rail } from './home/Rail';
import { DayLetter, Head } from './home/Sheet';
import { Summary } from './home/Summary';
import { HomeData } from './home/types';
import { HospitalNotice } from './support/HospitalNotice';
import { Reschedule } from './home/Reschedule';
import { Task } from '../contract/types';
import { railDay } from '../dates';
export function HomeScreen({ preview }: { preview: Preview }) {
  const selected = usePatientSelection(); return <HomeBody key={selected} preview={preview} />;
}
function HomeBody({ preview }: { preview: Preview }) {
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);
  const [rescheduling, setRescheduling] = useState<Task | null>(null);
  const load = useCallback(async (): Promise<HomeData> => {
    const parents = previewParents((await api.me()).parents, preview);
    const patient = selectedPatient(parents);
    const home = previewHome(await api.getHome(patient.id), preview, patient.id !== parents[0].id);
    const questions = home.access_closed ? (await api.getTasks(patient.id, 'questions')).items : [];
    return { home, patient, parents, questions, scenario: await getDemoScenario() };
  }, [preview]);
  const { data, phase, offline, reload } = useLoad(load);
  const days = data ? buildDays(data.home, data.patient.tz) : [];
  const day = days.find(d => d.key === picked);
  const urgent = !data?.home.access_closed && data?.home.status?.level === 'urgent';
  return <Screen tabs phase={preview === 'loading' || preview === 'error' ? preview : phase} offline={offline || preview === 'offline'} onRetry={reload}>
    {data && <><Head patient={data.patient} /><ParentPicker parents={data.parents} /><Invitation patient={data.patient} onSaved={reload} />
      {data.home.access_closed ? <Block><Letter mark={t.closed(data.patient.relation_label)} text={t.closedHint} /></Block> : <>
        {data.scenario === 'onboarding' ? <LaunchTracker id={data.patient.id} tz={data.patient.tz} saved={reload} /> : data.home.hospital?.active ? <HospitalNotice value={data.home.hospital} tz={data.patient.tz} /> : <Summary home={data.home} patient={data.patient} />}
        {data.scenario !== 'onboarding' && <><Ask tasks={data.home.decisions} tz={data.patient.tz} onOpen={task => router.push(`/decision/${task.id}`)} />
        <CareFocus id={data.patient.id} profile={data.home.care_profile} />
        {urgent && <Urgent compact />}
        <View style={{ marginTop: 24, paddingHorizontal: 20 }}><SectionTitle>Дни с визитами</SectionTitle></View>
        <Rail days={days} active={day?.key || days.find(d => d.when === 'today')!.key} onPick={d => setPicked(d.key)} />
        {day && <Block title={day.name}><DayLetter day={day} reschedule={() => setRescheduling(day.visit || null)} /></Block>}</>}
      </>}
      <BillingList items={data.home.payments || []} onOpen={id => router.push(`/decision/${id}`)} />
      <MyQuestions tasks={data.questions} onOpen={task => router.push(`/question/${task.id}`)} />
      <Team home={data.home} patientId={data.patient.id} />{!urgent && <Urgent compact />}
      {rescheduling && <Reschedule task={rescheduling} tz={data.patient.tz} close={() => setRescheduling(null)} saved={at => { setPicked(String(railDay(at, data.patient.tz).index)); reload(); }} />}
    </>}
  </Screen>;
}
