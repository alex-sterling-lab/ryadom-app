import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { api } from '../api';
import { Id } from '../contract/types';
import { moment } from '../dates';
import { colors } from '../theme';
import { f } from '../strings-family';
import { useLoad } from '../useLoad';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Screen } from '../ui/Screen';
import { CallSheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { Urgent } from '../ui/Urgent';
import { messageLine, questionView } from './family/question';
import { Badge } from '../ui/Badge';
import { newKey, taskData } from './family/data';

/** ТЗ §9.4: api.getTask, api.sendMessage. */
export function QuestionScreen({ id }: { id: Id }) {
  const { data, phase, offline, reload } = useLoad(useCallback(() => taskData(id), [id]));
  const [text, setText] = useState(''); const [failed, setFailed] = useState(false); const [busy, setBusy] = useState(false); const [call, setCall] = useState(false);
  const key = useRef(newKey());
  const send = async () => {
    if (!text.trim() || busy) return; setBusy(true);
    try { await api.sendMessage(id, text.trim(), key.current); setText(''); setFailed(false); key.current = newKey(); reload(); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  const top = <TopBar title={f.question} back="/home" />;
  return <Screen phase={phase} offline={offline} onRetry={reload} top={top}>
    {top}
    {data && <>
      {data.home?.access_closed && <Block><Text>{f.closed}</Text></Block>}
      <Block title={data.task.title} gap>{!data.home?.access_closed && <><Badge pending={!questionView(data.task, data.patient?.tz || 'UTC').answered}>{questionView(data.task, data.patient?.tz || 'UTC').badge}</Badge><Text>{questionView(data.task, data.patient?.tz || 'UTC').meta}</Text></>}{data.messages.length ? data.messages.map(m => { const line = messageLine(m.text, m.author_id === data.me.profile.id, data.patient?.doctor_name, data.task); return <View key={m.id} style={{ paddingVertical: 12, marginVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.line }}><Text>{`${line.who} · ${moment(m.created_at, data.patient?.tz || 'UTC')}\n${line.text}`}</Text></View>; }) : <Text>Ответов пока нет.</Text>}</Block>
      <Urgent /><Block gap>
        <Field label={f.reply} value={text} onChangeText={setText} maxLength={2000} multiline error={failed ? f.failed : undefined} />
        <Button label={failed ? f.retry : f.send} onPress={send} disabled={!text.trim() || busy} /></Block>
      {call && <CallSheet who={'Диспетчерская 24/7'} onClose={() => setCall(false)} />}
    </>}
  </Screen>;
}
