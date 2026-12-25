import { LaunchConsent } from './onboarding/LaunchConsent';
import { Rights } from './family/Rights';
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
import { CallSheet } from '../ui/Sheet';
import { Row } from '../ui/Row';
import { Confirm } from './parent/Confirm';
import { Voice } from './parent/Voice';
import { TourAnchor } from '../tour/Anchor';
import { Text } from '../ui/Text';
import { Toggle } from '../ui/Toggle';
export function ParentScreen() {
  const [service, setService] = useState(false);
  const [rights, setRights] = useState(false);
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
      {data.home.care_profile === 'heavy' && <Block fill="soft"><Text size={18}>Ваш кабинет ведут семья и сиделка. Куратор рядом и поможет со всеми вопросами.</Text></Block>}
      <HospitalNotice value={data.home.hospital} tz={data.patient.tz} />
      <TourAnchor step={3}><View style={styles.visit}><SectionTitle>Ближайший визит</SectionTitle><Text heading font="title" size={34}>{visit?.due_at ? capital(moment(visit.due_at, data.patient.tz)) : 'Визитов пока нет'}</Text>
        {visit && <Text size={18}>{visit.title === 'Медсестра измерит давление' ? 'Медсестра измерит давление и возьмёт анализы' : visit.title}</Text>}
        {!!visit && <View style={styles.prepare}><Text font="strong" size={18}>Перед визитом:</Text><Text size={18}>{visit.preparation || visit.why}</Text></View>}
      </View>
      <View style={styles.call}><Button icon="phone" trailing={<Avatar name="Марина Ветрова" size={28} />} label="Позвонить куратору Марине" textSize={17} minHeight={56} style={{ paddingHorizontal: 8, gap: 4 }} onPress={() => setWho(data.home.contacts.curator.name)} /><Voice id={data.patient.id} /></View></TourAnchor>
      <LaunchConsent id={data.patient.id} saved={reload} />
      <Block title={p.family} gap>{data.members.map(member => <Toggle key={member.profile_id} label={`${member.name} (${member.relation_label || 'близкий человек'})`} hint={member.access_open ? p.familyOn : p.familyOff} disabled={data.patient.consent !== 'accepted'} on={member.access_open} onPress={() => { if (data.patient.consent === 'accepted') setAsking(member); }} textSize={18} minHeight={parentTap} />)}</Block>
      {!!data.home.shared_doctor_card && <Block title="Визитка от близкого человека" gap><Avatar name={data.home.contacts.doctor_name} /><Text size={18}>{data.home.shared_doctor_card}</Text></Block>}
      {!data.home.access_closed && <Block><Row first title="Медкарта и показатели" textSize={18} onPress={() => setMedical(true)} /><Row title="Команда и умные часы" textSize={18} onPress={() => setService(true)} /></Block>}
      {!data.home.access_closed && <Button kind="text" label="Договор и согласия (ИДС)" textSize={16} onPress={() => setRights(true)} />}
      <View style={styles.leave}><Leave textSize={18} parent /></View>
    </>}
    {rights && data && <Rights id={data.patient.id} kind="documents" onClose={() => setRights(false)} />}
    {service && data && <Service id={data.patient.id} onClose={() => setService(false)} />}
    {medical && data && <Medical id={data.patient.id} parent onClose={() => setMedical(false)} />}
    {who && <CallSheet who={who} onClose={() => setWho(null)} textSize={18} />}
    {asking && data && <Confirm patientId={data.patient.id} member={asking} onClose={() => setAsking(null)} onSaved={() => { setAsking(null); reload(); }} />}
  </Screen>;
}
const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingTop: 16 },
  visit: { paddingHorizontal: 20, marginTop: 16, gap: 8 }, prepare: { backgroundColor: colors.soft, borderRadius: 16, padding: 16, gap: 6 },
  call: { paddingHorizontal: 20, marginTop: 16, gap: 8 }, leave: { paddingHorizontal: 20, marginTop: 24 },
});
