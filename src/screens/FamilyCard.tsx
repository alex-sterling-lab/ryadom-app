import { LaunchTracker } from './onboarding/LaunchTracker';
import { CareProfile } from './staff/CareProfile';
import { Service } from './service/Service';
import { AttachmentPreview } from './medical/DemoAttachment';
import { Medical } from './medical/Medical';
import { useCallback, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { api } from '../api';
import { Id } from '../contract/types';
import { ApiError } from '../contract/api';
import { staff } from '../strings-staff';
import { f } from '../strings-family';
import { space } from '../theme';
import { useLoad } from '../useLoad';
import { Row } from '../ui/Row';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { Notes } from './staff/Notes';
import { TaskEditor } from './staff/TaskEditor';
import { Access } from './staff/Access';
import { Thread } from './staff/Thread';
import { answerDetails } from './family/decision';
import { moment, date } from '../dates';
import { phone } from '../ui/phone';
import { StatusEditor } from './staff/StatusEditor';

/** ТЗ §9.9: api.getCard, getHome, getAccess, getTask, saveTask, addNote. */
export function FamilyCardScreen({ id, create }: { id: Id; create?: boolean }) {
  const [service, setService] = useState(false);
  const [medical, setMedical] = useState(false);
  const { width } = useWindowDimensions();
  const [denied, setDenied] = useState(false);
  const [creating, setCreating] = useState(!!create);
  const [editing, setEditing] = useState<Id | null>(null);
  const load = useCallback(async () => {
    try {
    const [card, home, access] = await Promise.all([api.getCard(id), api.getHome(id), api.getAccess(id)]);
    const threads = await Promise.all(card.tasks.filter(t => t.kind === 'question').map(t => api.getTask(t.id)));
    setDenied(false); return { card, home, access, threads };
    } catch (error) {
      if (error instanceof ApiError && ['forbidden', 'access_closed', 'unauthorized'].includes(error.code)) { setDenied(true); return null; }
      throw error;
    }
  }, [id]);
  const { data, phase, offline, reload } = useLoad(load);
  const wide = width >= 900;
  const contentWidth = Math.min(width, 1400);
  const top = <TopBar staff title={staff.card} back="/queue" />;
  return <Screen tabs contentWidth={1400} phase={phase} offline={offline} onRetry={reload} top={top}>
    <View style={wide ? { width: contentWidth, alignSelf: 'center' } : undefined}>
      {top}
      {denied && <Block><Text>{staff.closed}</Text></Block>}
      {data && <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: 'flex-start' }}>
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%' }}>
          <Block title={data.card.patient.name} gap><Text>Согласие на подключение: {data.card.patient.consent === 'pending' ? 'ожидается' : data.card.patient.consent === 'declined' ? 'отказ' : 'получено'}</Text><Text>{data.home.status?.text || 'Статус пока не указан'}</Text>
            <Text>Ведущий врач · Москва: {data.card.patient.doctor_name} · {phone(data.card.patient.doctor_phone)}</Text>
            <Text>WhatsApp / Telegram: демо-синхронизация карточки и общего состояния. Внешние сообщения не отправляются.</Text>
            <Text>Куратор: {data.home.contacts.curator.name} · {phone(data.home.contacts.curator.phone)}</Text>
            {!data.home.access_closed && <CareProfile id={id} profile={data.home.care_profile} saved={reload} />}
            {!!data.home.contacts.local_doctor && <Text>{data.home.contacts.local_doctor.name} · {data.home.contacts.local_doctor.role}</Text>}
            {!data.home.access_closed && <StatusEditor id={id} current={data.home.status} onSaved={reload} />}
          </Block>
          <Block>{data.home.access_closed ? <Text>До согласия родителя медицинские данные закрыты для всех, включая куратора. Платные согласования недоступны.</Text> : <><Row first title="Открыть медкарту" onPress={() => setMedical(true)} /><Row title="Сервис и деньги" onPress={() => setService(true)} /></>}</Block>
          {!data.home.access_closed && <LaunchTracker id={id} tz={data.card.patient.tz} saved={reload} />}
          <Block title="Доступы"><Access id={id} members={data.access.filter(m => m.profile_id !== data.card.patient.profile_id)} onSaved={reload} /></Block>
        </View>
        <View style={{ flex: wide ? 1.5 : undefined, width: wide ? undefined : '100%' }}>
          <Block title="Задачи" gap>{!data.home.access_closed && <Button label={staff.newTask} onPress={() => setCreating(true)} />}
            {!data.card.tasks.length && <Text>{staff.empty}</Text>}
            {data.card.tasks.slice().sort((a, b) => Number(['done', 'cancelled'].includes(a.state)) - Number(['done', 'cancelled'].includes(b.state))).map(t => {
              const answer = answerDetails(t);
              return <View key={t.id} style={{ gap: space.s, marginTop: space.s }}><Text font="strong">{t.title}</Text><Text>{t.state === 'cancelled' && answer?.choice === 'reject' ? 'Отказано' : t.state === 'done' ? staff.done : f.states[t.state]} · Срок: {t.due_at || t.reply_by ? date((t.due_at || t.reply_by)!, data.card.patient.tz) : 'не указан'}</Text>
                {t.care_request === 'shift_report' && <><Text>{t.why}</Text>{(t.options as { photo?: string })?.photo && <AttachmentPreview kind="photo_document" />}</>}
                {t.medical_request?.startsWith('photo') && <><Text>{t.why}</Text><AttachmentPreview kind={t.medical_request} /></>}
                {answer && <Text>{`${answer.choice === 'agree' ? 'Согласие' : 'Отказ'} · ${answer.name} · ${moment(answer.at, data.card.patient.tz)}${answer.comment ? ` · ${answer.comment}` : ''}${typeof answer.selected === 'string' ? ` · Дата: ${moment(answer.selected, data.card.patient.tz)}` : ''}`}</Text>}
                {!['done', 'cancelled', 'waiting_family'].includes(t.state) && <Button kind="plain" label="Завершить" onPress={() => setEditing(editing === t.id ? null : t.id)} />}
                {editing === t.id && <TaskEditor task={t} patientId={id} onSaved={() => { setEditing(null); reload(); }} />}
              </View>;
            })}
          </Block>
          <Block title="Переписка" gap>{data.threads.length ? data.threads.map(thread => <Thread key={thread.task.id} thread={thread} curator={data.card.patient.curator_id} onSaved={reload} />) : <Text>Сообщений пока нет.</Text>}</Block>
        </View>
        <View style={{ flex: wide ? 1 : undefined, width: wide ? undefined : '100%' }}>{!data.home.access_closed && <Block title={staff.note} fill="soft" gap><Notes id={id} notes={data.card.notes} onSaved={reload} /></Block>}</View>
      </View>}
    </View>
    {service && data && <Service id={id} onClose={() => setService(false)} />}
    {medical && data && <Medical id={id} onClose={() => setMedical(false)} />}
    {creating && data && !data.home.access_closed && <Sheet title={staff.newTask} onClose={() => setCreating(false)}><TaskEditor patientId={id} onSaved={() => { setCreating(false); reload(); }} /></Sheet>}
  </Screen>;
}
