import { useCallback, useState } from 'react';
import { api } from '../../api';
import { CaregiverView } from '../../contract/support';
import { useLoad } from '../../useLoad';
import { Block } from '../../ui/Block';
import { Brand } from '../../ui/Brand';
import { Button } from '../../ui/Button';
import { Leave } from '../../ui/Leave';
import { Screen } from '../../ui/Screen';
import { CallSheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { Safety } from './Safety';
export function CaregiverScreen() {
  const [picked, setPicked] = useState(''); const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(''); const [call, setCall] = useState(false);
  const { data, phase, reload } = useLoad(useCallback(async () => {
    const me = await api.me();
    if (me.profile.access_scope !== 'caregiver') return { parents: [], id: '', view: null as CaregiverView | null };
    const id = me.parents.find(p => p.id === picked)?.id || me.parents[0]?.id || '';
    return { parents: me.parents, id, view: id ? await api.getCaregiverView(id) : null };
  }, [picked]));
  const save = async (item: string, done: boolean) => {
    if (!data?.id || busy) return; setBusy(true); setNote('');
    try { await api.setSafetyItem(data.id, item, done); setNote('Проверка сохранена'); }
    catch { setNote('Не удалось сохранить. Возможно, доступ отозван.'); } finally { setBusy(false); reload(); }
  };
  return <Screen phase={phase} onRetry={reload} textSize={18}>
    <Block gap><Brand /><Text heading font="title" size={30}>Доступ сиделки</Text><Text size={18}>Демо: Ольга Соколова. Только уход по согласию родителя.</Text></Block>
    {phase === 'ready' && <>
      {!!data?.parents.length && <Block gap>{data.parents.map(p => <Button key={p.id} kind="plain" label={`Уход: ${p.name}`} minHeight={56} onPress={() => { setPicked(p.id); setNote(''); }} />)}</Block>}
      {data?.view ? <>
        <Block title={data.view.patient_name} gap><Safety items={data.view.safety} editable busy={busy} save={save} /></Block>
        <Block gap><Text size={18}>Куратор: {data.view.curator_name}</Text><Button label="Связаться с куратором" minHeight={56} onPress={() => setCall(true)} /></Block>
      </> : <Block><Text size={18}>Нет открытых доступов. Родитель может дать согласие в разделе «Уход за тяжёлым пациентом».</Text></Block>}
    </>}
    {!!note && <Block><Text size={18} accessibilityLiveRegion="polite">{note}</Text></Block>}
    <Block gap><Button label="Проверить доступ" kind="plain" minHeight={56} onPress={reload} /><Leave parent textSize={18} /></Block>
    {call && data?.view && <CallSheet who={data.view.curator_name} number={data.view.curator_phone} onClose={() => setCall(false)} textSize={18} />}
  </Screen>;
}
