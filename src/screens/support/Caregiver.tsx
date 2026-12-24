import { View } from 'react-native';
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
import { Toggle } from '../../ui/Toggle';
import { CareReadings } from './CareReadings';
import { ShiftReport } from './ShiftReport';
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
  const save = async (work: () => Promise<unknown>) => {
    if (!data?.id || busy) return false; setBusy(true); setNote('');
    try { await work(); setNote('Сохранено'); return true; }
    catch { setNote('Не удалось сохранить. Возможно, доступ отозван.'); return false; } finally { setBusy(false); reload(); }
  };
  return <Screen phase={phase} onRetry={reload} textSize={18}>
    <Block gap><Brand /><Text heading font="title" size={30}>Доступ сиделки</Text><Text size={18}>Демо: Ольга Смирнова. Люди, назначения и фото вымышлены. Только уход по согласию родителя.</Text></Block>
    {phase === 'ready' && <>
      {!!data?.parents.length && <View style={{ paddingHorizontal: 20, marginTop: 24, gap: 12 }}>{data.parents.map(p => <Button key={p.id} kind="plain" label={`Уход: ${p.name}`} minHeight={56} onPress={() => { setPicked(p.id); setNote(''); }} />)}</View>}
      {data?.view ? <>
        <Block title="Чек-лист дня по времени" gap><Text>{data.view.day.date} · {data.view.patient_name}</Text><Text>Вымышленные препараты и дозировки для демо. Не являются назначениями.</Text>
          {data.view.day.medicines.map(m => <Toggle key={m.id} label={`${m.time} · ${m.name}`} hint={m.dose} on={m.done} disabled={busy} minHeight={56} textSize={18} onPress={() => save(() => api.setCareMedicine(data.id, m.id, !m.done))} />)}
        </Block>
        <Block gap><CareReadings items={data.view.day.readings} busy={busy} tz={data.parents.find(p => p.id === data.id)?.tz || 'Europe/Samara'} save={(metric, value, second) => save(() => api.addCareReading(data.id, metric, value, second))} /></Block>
        <Block title={data.view.patient_name} gap><Safety items={data.view.safety} editable busy={busy} save={(item, done) => save(() => api.setSafetyItem(data.id, item, done))} /></Block>
        <Block gap><ShiftReport key={data.id} reports={data.view.day.reports} busy={busy} send={(text, photo, key) => save(() => api.sendShiftReport(data.id, text, photo, key))} /></Block>
        <View style={{ paddingHorizontal: 20, marginTop: 24, gap: 12 }}><Text size={18}>Куратор: {data.view.curator_name}</Text><Button label="Связаться с куратором" minHeight={56} onPress={() => setCall(true)} /></View>
      </> : <Block><Text size={18}>Нет открытых доступов. Родитель может дать согласие в разделе «Уход за тяжёлым пациентом».</Text></Block>}
    </>}
    {!!note && <Block><Text size={18} accessibilityLiveRegion="polite">{note}</Text></Block>}
    <View style={{ paddingHorizontal: 20, marginTop: 24, gap: 12 }}><Button label="Проверить доступ" kind="plain" minHeight={56} onPress={reload} /><Leave parent textSize={18} /></View>
    {call && data?.view && <CallSheet who={data.view.curator_name} number={data.view.curator_phone} onClose={() => setCall(false)} textSize={18} />}
  </Screen>;
}
