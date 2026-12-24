import { useCallback, useState } from 'react';
import { api } from '../../api';
import { moment, rubles } from '../../dates';
import { useLoad } from '../../useLoad';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { haptic } from '../../ui/haptic';
import { Text } from '../../ui/Text';
export function Payment({ id }: { id: string }) {
  const { data, phase, reload } = useLoad(useCallback(() => api.getPayment(id), [id]));
  const [reject, setReject] = useState(false), [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const send = async (choice: 'agree' | 'reject') => {
    if (busy) return; setBusy(true); setFailed(false);
    try { await api.answerPayment(id, choice, comment); void haptic(); setReject(false); reload(); }
    catch { setFailed(true); reload(); } finally { setBusy(false); }
  };
  return <Block title="Согласование оплаты" gap>
    {phase === 'loading' && <Text>Загрузка…</Text>}
    {phase === 'error' && <><Text>Согласование оплаты недоступно. Проверьте согласие родителя и роль плательщика.</Text><Button label="Повторить" onPress={reload} /></>}
    {phase === 'ready' && data && <>
      <Text>{data.title} · {rubles(data.amount_rub)}</Text>
      <Text>Медицинские подробности скрыты по решению родителя.</Text>
      <Text>Это согласие с ценой, а не медицинское согласие. В демо деньги не списываются.</Text>
      {data.decision ? <><Text>{data.decision.choice === 'agree' ? 'Оплата согласована' : 'Отказ записан'}</Text>
        <Text>{data.decision.actor_name} · {moment(data.decision.at, 'Europe/Samara')}</Text></> : data.state === 'waiting_family' && <>
        {reject ? <><Field label="Почему вы не согласны" value={comment} onChangeText={setComment} maxLength={2000} multiline />
          <Button label="Подтвердить отказ" disabled={busy || !comment.trim()} onPress={() => void send('reject')} />
          <Button kind="plain" label="Отмена" disabled={busy} onPress={() => setReject(false)} /></> : <>
          <Button label="Согласовать оплату" disabled={busy} onPress={() => void send('agree')} />
          <Button kind="plain" label="Отказаться" disabled={busy} onPress={() => setReject(true)} /></>}
      </>}
    </>}
    {failed && <Text accessibilityRole="alert">Не удалось сохранить решение. Проверьте статус и повторите.</Text>}
  </Block>;
}
