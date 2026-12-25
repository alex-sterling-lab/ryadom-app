import { usePatientSelection } from '../family-selection';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ParentPicker } from '../ui/ParentPicker';
import { api } from '../api';
import { f } from '../strings-family';
import { colors } from '../theme';
import { useLoad } from '../useLoad';
import { Badge } from '../ui/Badge';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { Urgent } from '../ui/Urgent';
import { familyData, newKey } from './family/data';
import { questionView } from './family/question';
export function QuestionsScreen() {
  const selected = usePatientSelection(); return <QuestionsBody key={selected} />;
}
function QuestionsBody() {
  const router = useRouter();
  const { data, phase, offline, reload } = useLoad(useCallback(() => familyData('questions'), []));
  const [text, setText] = useState(''); const [failed, setFailed] = useState(false); const [busy, setBusy] = useState(false);
  const key = useRef(newKey());
  const send = async () => {
    if (!text.trim() || !data?.patient || busy) return; setBusy(true);
    try { await api.askQuestion(data.patient.id, text.trim(), key.current); setText(''); setFailed(false); key.current = newKey(); reload(); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}><TopBar title="Вопросы" />
    {data && <ParentPicker parents={data.me.parents} />}
    {data && (!data.patient ? <Block><Text>{f.noParent}</Text></Block> : <>
      {data.home?.access_closed && <Block><Text>{f.closed}</Text></Block>}
      <Block title="Задать плановый вопрос" gap><Text size={14} color={colors.muted}>Куратор ответит в течение часа (9:00⁠–⁠21:00), медицинский вопрос передаст личному врачу</Text>
        <Field label={f.question} placeholder="Напишите вопрос о самочувствии, анализах или логистике…" value={text} onChangeText={setText} maxLength={2000} multiline style={{ minHeight: 72 }} error={failed ? f.failed : undefined} />
        {!text.trim() && <Text size={14} color={colors.muted}>Напишите вопрос, чтобы отправить его куратору.</Text>}
        <Button label={failed ? f.retry : f.send} disabled={!text.trim() || busy} onPress={send} /></Block>
      {data.tasks.map(task => { const q = questionView(task, data.patient!.tz); return <Block key={task.id} gap>
        {!data.home?.access_closed && <Badge pending={!q.answered}>{q.badge}</Badge>}
        <Row first title={task.title} meta={data.home?.access_closed ? 'Ответы скрыты по решению родителя' : q.meta} onPress={() => router.push(`/question?id=${task.id}`)} />
        {!!q.preview && !data.home?.access_closed && <Text numberOfLines={2} size={14} color={colors.muted}>{q.preview}</Text>}
      </Block>; })}
      {!data.tasks.length && <Block><Text>{f.emptyQuestions}</Text></Block>}

      <Urgent />
    </>)}
  </Screen>;
}
