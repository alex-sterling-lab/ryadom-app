import { useCallback, useState } from 'react';
import { api } from '../../api';
import { date } from '../../dates';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
import { Toggle } from '../../ui/Toggle';
import { CareOverview } from './CareOverview';
import { CaregiverAccess } from './CaregiverAccess';
import { Hospital } from './Hospital';
import { Rehabilitation } from './Rehabilitation';
import { Safety } from './Safety';
export const supportSections = ['Подготовка к операции', 'Госпитализация', 'Реабилитация', 'Уход за тяжёлым пациентом'];
export function Support({ id, section }: { id: string; section: string }) {
  const { data, phase, reload } = useLoad(useCallback(async () => ({ record: await api.getSupport(id), me: await api.me() }), [id]));
  const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
  const save = async (work: () => Promise<unknown>) => {
    if (busy) return; setBusy(true); setNote('');
    try { await work(); setNote('Изменения сохранены'); reload(); }
    catch { setNote('Не удалось сохранить. Проверьте доступ и повторите.'); } finally { setBusy(false); }
  };
  const record = data?.record; const role = data?.me.role;
  const tz = data?.me.parents.find(p => p.id === id)?.tz || 'Europe/Samara';
  return <>
    <Text heading font="title" size={28}>{section}</Text>
    <Text size={18}>Демо-сценарий: сроки и цели вымышлены, не являются медицинскими назначениями.</Text>
    {phase === 'loading' && <Text size={18}>Загрузка…</Text>}
    {phase === 'error' && <><Text size={18}>Раздел недоступен. Проверьте согласие и доступ.</Text><Button label="Повторить загрузку раздела" minHeight={56} onPress={reload} /></>}
    {phase === 'ready' && record && <>
      {section === supportSections[0] && <>
        <Text size={18}>{record.surgery.title} · {date(record.surgery.at, tz)}</Text>
        <Text size={18}>Шаги отмечает куратор. Инструкции по лекарствам и подготовке уточняйте у врача.</Text>
        {record.surgery.steps.map(s => role === 'curator' ? <Toggle key={s.id} label={s.title} hint={`До ${date(s.due_at, tz)}`} on={s.done} textSize={18} minHeight={56} disabled={busy} onPress={() => save(() => api.setSurgeryStep(id, s.id, !s.done))} /> : <Text key={s.id} size={18}>{s.title} · до {date(s.due_at, tz)} · {s.done ? 'Готово' : 'В плане'}</Text>)}
      </>}
      {section === supportSections[1] && <Hospital value={record.hospital} curator={role === 'curator'} busy={busy} tz={tz} save={value => save(() => api.setHospital(id, value))} />}
      {section === supportSections[2] && <Rehabilitation goals={record.rehabilitation} editable={role !== 'child'} busy={busy} tz={tz} save={(goal, value) => save(() => api.setRehabProgress(id, goal, value))} />}
      {section === supportSections[3] && <>
        <CareOverview day={record.day} />
        <CaregiverAccess value={record.caregiver} parent={role === 'parent'} busy={busy} save={open => save(() => api.setCaregiverAccess(id, open))} />
        <Safety items={record.safety} editable={role !== 'child'} busy={busy} save={(item, done) => save(() => api.setSafetyItem(id, item, done))} />
      </>}
    </>}
    {!!note && <Text size={18} accessibilityLiveRegion="polite">{note}</Text>}
  </>;
}
