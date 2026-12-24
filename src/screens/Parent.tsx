import { Service } from './service/Service';
import { Medical } from './medical/Medical';
import { HospitalNotice } from './support/HospitalNotice';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { selectedPatient } from '../family-selection';
import { Invitation } from './family/Invitation';
import { api } from '../api';
import { AccessMember } from '../contract/api';
import { capital, moment } from '../dates';
import { p } from '../strings';
import { colors, parentSize as size, parentTap } from '../theme';
import { useLoad } from '../useLoad';
import { Avatar } from '../ui/Avatar';
import { Block, SectionTitle } from '../ui/Block';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';
import { Emergency } from '../ui/Emergency';
import { Leave } from '../ui/Leave';
import { Screen } from '../ui/Screen';
import { CallSheet, Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { Toggle } from '../ui/Toggle';
export function ParentScreen() {
  const [service, setService] = useState(false);
  const [medical, setMedical] = useState(false);
  const [who, setWho] = useState<string | null>(null);
  const [asking, setAsking] = useState<AccessMember | null>(null);
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    const { profile, parents } = await api.me(); const patient = selectedPatient(parents);
    return { home: await api.getHome(patient.id), patient, members: (await api.getAccess(patient.id)).filter(m => m.profile_id !== profile.id) };
  }, []));
  const visit = data?.home.upcoming;
  return <Screen phase={phase} offline={offline} onRetry={reload} textSize={size.body}>
    <View style={styles.head}><Brand parent clock /></View>
    {data && <>
      <View style={styles.head}><Text size={22} font="title">{data.patient.name}</Text></View><Invitation patient={data.patient} parent senderName={data.members.find(m => m.profile_id === data.patient.invitation?.sender_id)?.name} onSaved={reload} />
      <Emergency onCall={setWho} />
      <HospitalNotice value={data.home.hospital} tz={data.patient.tz} />
      <View style={styles.visit}><SectionTitle>Ближайший визит</SectionTitle><Text heading font="title" size={34}>{visit?.due_at ? capital(moment(visit.due_at, data.patient.tz)) : 'Визитов пока нет'}</Text>
        {visit && <Text size={18}>{visit.title === 'Медсестра измерит давление' ? 'Медсестра измерит давление и возьмёт анализы' : visit.title}</Text>}
        {!!visit && <View style={styles.prepare}><Text font="strong" size={18}>Перед визитом:</Text><Text size={18}>{visit.preparation || visit.why}</Text></View>}
      </View>
      <View style={styles.call}><Button icon="phone" label={`Позвонить куратору: ${data.home.contacts.curator.name}`} textSize={17} minHeight={56} trailing={<Avatar name={data.home.contacts.curator.name} size={32} />} onPress={() => setWho(data.home.contacts.curator.name)} /></View>
      <Block title={p.family} gap>{data.members.map(member => <Toggle key={member.profile_id} label={`${member.name} (${member.relation_label || 'близкий человек'})`} hint={member.access_open ? p.familyOn : p.familyOff} disabled={data.patient.consent !== 'accepted'} on={member.access_open} onPress={() => { if (data.patient.consent === 'accepted') setAsking(member); }} textSize={18} minHeight={parentTap} />)}</Block>
      {!!data.home.shared_doctor_card && <Block title="Визитка от близкого человека" gap><Avatar name={data.home.contacts.doctor_name} /><Text size={18}>{data.home.shared_doctor_card}</Text></Block>}
      {!data.home.access_closed && <><Block><Button label="Медкарта и показатели" minHeight={56} textSize={18} onPress={() => setMedical(true)} /></Block>
      <Block><Button kind="plain" label="Команда и часы" minHeight={56} textSize={18} onPress={() => setService(true)} /></Block></>}
      <View style={styles.leave}><Leave textSize={18} parent /></View>
    </>}
    {service && data && <Service id={data.patient.id} onClose={() => setService(false)} />}
    {medical && data && <Medical id={data.patient.id} parent onClose={() => setMedical(false)} />}
    {who && <CallSheet who={who} onClose={() => setWho(null)} textSize={18} />}
    {asking && data && <Confirm patientId={data.patient.id} member={asking} onClose={() => setAsking(null)} onSaved={() => { setAsking(null); reload(); }} />}
  </Screen>;
}
function Confirm({ patientId, member, onClose, onSaved }: { patientId: string; member: AccessMember; onClose: () => void; onSaved: () => void }) {
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const save = async () => { if (state === 'saving') return; setState('saving'); try { await api.setAccess(patientId, member.profile_id, !member.access_open); onSaved(); } catch { setState('failed'); } };
  const name = member.name;
  return <Sheet title={member.access_open ? `Закрыть доступ: ${name}?` : `Открыть доступ: ${name}?`} onClose={onClose} titleSize={30}>
    <Text size={18}>{member.access_open ? `${member.gender === 'male' ? 'Он' : member.gender === 'female' ? 'Она' : 'Близкий человек'} больше не сможет видеть план визитов и сообщения врача` : p.askOpenHint}</Text>
    {state === 'failed' && <Text size={18} accessibilityRole="alert">{p.saveFailed}</Text>}
    <Button label={member.access_open ? 'Оставить открытым' : 'Открыть доступ'} onPress={member.access_open ? onClose : save} disabled={state === 'saving'} textSize={18} minHeight={56} />
    <Button kind="plain" label={member.access_open ? 'Да, скрыть' : 'Отмена'} onPress={member.access_open ? save : onClose} disabled={state === 'saving'} textSize={18} minHeight={56} />
  </Sheet>;
}
const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingTop: 16 },
  visit: { paddingHorizontal: 20, marginTop: 24, gap: 12 }, prepare: { backgroundColor: colors.soft, borderRadius: 16, padding: 16, gap: 6 },
  call: { paddingHorizontal: 20, marginTop: 24, gap: 8 }, leave: { paddingHorizontal: 20, marginTop: 24 },
});
