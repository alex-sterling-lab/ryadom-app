import { colors } from '../theme';
import { Payment } from './service/Payment';
import { useCallback, useState } from 'react';
import { api } from '../api';
import { Id, Task } from '../contract/types';
import { ApiError } from '../contract/api';
import { capital, date, moment, rubles, time } from '../dates';
import { f } from '../strings-family';
import { useLoad } from '../useLoad';
import { Block } from '../ui/Block';
import { Button } from '../ui/Button';
import { Choice } from '../ui/Choice';
import { Field } from '../ui/Field';
import { Screen } from '../ui/Screen';
import { Sheet } from '../ui/Sheet';
import { Text } from '../ui/Text';
import { TopBar } from '../ui/TopBar';
import { taskData } from './family/data';
import { haptic } from '../ui/haptic';
import { answerDetails, makeAnswer } from './family/decision';

const massage = '11000000-0000-4000-8000-000000000008';
/** ТЗ §9.5: api.getTask, api.answerDecision, api.getAccess. */
export function DecisionScreen({ id }: { id: Id }) {
  const load = useCallback(async () => { const data = await taskData(id).catch(error => { if (error instanceof ApiError && error.code === 'access_closed') return null; throw error; }); if (!data) return null; const members = data.patient ? await api.getAccess(data.patient.id) : []; return { ...data, members }; }, [id]);
  const { data, phase, offline, reload } = useLoad(load);
  const [mode, setMode] = useState<'agree' | 'reject' | null>(null); const [comment, setComment] = useState('');
  const [selected, setSelected] = useState<string | null>(null); const [failed, setFailed] = useState(false); const [busy, setBusy] = useState(false); const [saved, setSaved] = useState<Task | null>(null);
  const task = saved || data?.task; const tz = data?.patient?.tz || 'UTC';
  const canPay = data?.me.role === 'child' && data.members.some(m => m.profile_id === data.me.profile.id && m.is_payer);
  const submit = async (choice = mode) => {
    if (!data || !task || !choice || busy || (choice === 'reject' && !comment.trim())) return;
    setBusy(true); setFailed(false);
    try { setSaved(await api.answerDecision(id, makeAnswer(choice, comment, data.me.profile, selected))); if (choice === 'agree') void haptic(); setMode(null); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  const details = task && answerDetails(task);
  const top = <TopBar title={data?.patient ? `${f.decision} · ${data.patient.name}` : f.decision} back="/home" />;
  return <Screen phase={phase} offline={offline} onRetry={reload} top={top}>
    {top}
    {phase === 'ready' && !data && <Payment id={id} />}
    {data && task && (data.home?.access_closed ? <Payment id={id} /> : <>
      <Block title={task.title} gap><Text>{task.why || f.unknown}</Text>{!!task.cost_detail && <Text>{task.cost_detail}</Text>}
        {task.kind === 'money' && <Text font="strong" size={26}>{task.price_rub === null ? f.noPrice : rubles(task.price_rub)}</Text>}
        {task.id === massage && <Text size={14} color={colors.ok}>Партнёрская скидка −15% уже учтена в цене.</Text>}
        {!!task.reply_by && <Text font="strong" size={20}>{`Ответить до ${date(task.reply_by, tz)}`}</Text>}
      </Block>
      {task.answer !== null ? <Block fill="soft" title={f.answered} gap>{details ? <>
        <Text>{`${details.name} · ${moment(details.at, tz)}`}</Text>
        <Text>{details.choice === 'agree' ? 'Согласие записано' : 'Отказ записан'}</Text>
        {typeof details.comment === 'string' && !!details.comment && <Text>{details.comment}</Text>}
        {typeof details.selected === 'string' && <Text>{capital(moment(details.selected, tz))}</Text>}
      </> : <Text>{f.unknownAnswer}</Text>}</Block> : task.state === 'waiting_family' && <Block fill="soft" gap>
        {task.kind === 'date' && Array.isArray(task.options) && task.options.filter((x): x is string => typeof x === 'string' && !Number.isNaN(Date.parse(x))).map(option => <Choice key={option} label={capital(moment(option, tz))} checked={selected === option} onPress={() => setSelected(option)} />)}
        {(task.kind !== 'money' || canPay) && <>{task.kind === 'money' && <Text>{f.consent}</Text>}{failed && <Text accessibilityRole="alert">{f.saveFailed}</Text>}<Button label={task.kind !== 'date' ? f.agree : selected ? `${f.book} ${date(selected, tz)}, ${time(selected, tz)}` : f.pickDate} disabled={busy || (task.kind === 'money' ? task.price_rub === null : !selected)} onPress={() => void submit('agree')} /><Button kind="plain" label={f.reject} onPress={() => { setFailed(false); setMode('reject'); }} /></>}
        {task.kind === 'money' && !canPay && <Text>Решение доступно плательщику.</Text>}
      </Block>}
      {mode && <Sheet title={mode === 'agree' ? f.agree : f.reject} onClose={() => setMode(null)}>
        {mode === 'agree' && task.kind === 'money' && <><Text>{task.price_rub !== null ? rubles(task.price_rub) : f.noPrice}</Text><Text>{f.consent}</Text></>}
        {mode === 'agree' && task.kind === 'date' && selected && <Text>{capital(moment(selected, tz))}</Text>}
        {mode === 'reject' && <Field label={f.comment} help={comment.trim() ? undefined : f.commentRequired} value={comment} onChangeText={setComment} maxLength={2000} multiline />}
        {failed && <Text accessibilityRole="alert">{f.saveFailed}</Text>}
        <Button label={f.confirm} onPress={() => void submit()} disabled={busy || (mode === 'reject' && !comment.trim())} />
        <Button kind="plain" label={f.cancel} onPress={() => setMode(null)} />
      </Sheet>}
    </>)}
  </Screen>;
}
