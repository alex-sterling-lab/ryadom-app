import { ServiceLinks } from './service/ServiceLinks';
import { usePatientSelection } from '../family-selection';
import { useCallback, useState } from 'react';
import { selectedPatient } from '../family-selection';
import { ParentPicker } from '../ui/ParentPicker';
import { api } from '../api';
import { f } from '../strings-family';
import { colors } from '../theme';
import { View } from 'react-native';
import { useLoad } from '../useLoad';
import { Avatar } from '../ui/Avatar';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Leave } from '../ui/Leave';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { phone } from '../ui/phone';
import { CallSheet, Sheet } from '../ui/Sheet';
import { Team } from '../ui/Team';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { AccessList } from './family/AccessList';
import { FamilyCare } from './family/FamilyCare';
import { Invitation } from './family/Invitation';
import { TourAnchor } from '../tour/Anchor';
import { Notifications } from './family/Notifications';
export function ProfileScreen() {
  const selected = usePatientSelection(); return <ProfileBody key={selected} />;
}
function ProfileBody() {
  const { data, phase, offline, reload } = useLoad(useCallback(async () => {
    const me = await api.me(); const patient = selectedPatient(me.parents);
    return { me, patient, home: patient ? await api.getHome(patient.id) : null, members: patient ? await api.getAccess(patient.id) : [] };
  }, []));
  const [call, setCall] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [step, setStep] = useState(0); const [done, setDone] = useState(false); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const remove = async () => {
    if (busy) return; setBusy(true); setFailed(false);
    try { await api.requestDeletion(); setDone(true); setStep(0); reload(); } catch { setFailed(true); } finally { setBusy(false); }
  };
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}><TopBar title="Профиль" />
    {data && <>
      <View style={{ paddingHorizontal: 20, marginTop: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Avatar name={data.me.profile.name} size={44} /><View style={{ flex: 1 }}><Text heading font="title" size={22}>{data.me.profile.name}</Text><Text size={13} color={colors.muted}>{phone(data.me.profile.phone)} · {data.members.some(m => m.profile_id === data.me.profile.id && m.is_payer) ? 'Плательщик' : 'Близкий человек'}</Text></View></View>
      <ParentPicker parents={data.me.parents} />
      {data.home && <><Team home={data.home} patientId={data.patient.id} profile /><Block><Row first title="Диспетчерская 24/7" meta="Круглосуточно · обычно отвечаем за 30 сек" icon="phone" onPress={() => setCall(true)} /></Block>
        <AccessList members={data.members} home={data.home} parentId={data.patient?.profile_id} /></>}
      {data.patient && <><Invitation patient={data.patient} onSaved={reload} />{(data.patient.consent !== 'accepted' || !data.members.some(m => m.profile_id === data.me.profile.id && m.is_payer)) && <FamilyCare patientId={data.patient.id} request={data.home?.family_request} onSaved={reload} />}</>}
      {data.patient && <TourAnchor step={2}><ServiceLinks id={data.patient.id} payer={data.members.some(m => m.profile_id === data.me.profile.id && m.is_payer)} open={!data.home?.access_closed} accepted={data.patient.consent === 'accepted'} /></TourAnchor>}
      <Block><Row first title="Уведомления" meta="Telegram · WhatsApp · Push" onPress={() => setNotifications(true)} /></Block>
      <View style={{ paddingHorizontal: 20, marginTop: 24, gap: 12 }}><Leave />{done || data.me.profile.deletion_requested_at ? <Text>{f.deleteDone}</Text> : <Button kind="destructive" textSize={14} label={f.delete} onPress={() => { setFailed(false); setStep(1); }} />}</View>
    </>}
    {call && <CallSheet who="Диспетчерская 24/7" onClose={() => setCall(false)} />}
    {notifications && <Notifications close={() => setNotifications(false)} />}
    {step > 0 && <Sheet title={step === 1 ? f.deleteFirst : f.deleteFinal} onClose={() => setStep(0)}>
      <Text>{f.deleteHint}</Text>{failed && <Text accessibilityRole="alert">{f.saveFailed}</Text>}
      <Button label={step === 1 ? 'Продолжить' : 'Отправить запрос'} disabled={busy} onPress={() => step === 1 ? setStep(2) : void remove()} />
      <Button kind="plain" label={f.cancel} onPress={() => setStep(0)} />
    </Sheet>}
  </Screen>;
}
