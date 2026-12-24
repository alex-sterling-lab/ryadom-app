import { useCallback, useState } from 'react';
import { api } from '../../api';
import { MedicalApi } from '../../contract/medical';
import { Task } from '../../contract/types';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { Diary } from './Diary';
import { DemoAttachment } from './DemoAttachment';
import { Support, supportSections } from '../support/Support';
const requests = [['council', 'Запросить консилиум'], ['second_opinion', 'Запросить второе мнение']] as const;
export function Medical({ id, parent = false, onClose, initialSection = '' }: { initialSection?: string; id: string; parent?: boolean; onClose: () => void }) {
  const { data, phase, reload } = useLoad(useCallback(async () => ({ record: await api.getMedical(id), tasks: (await api.getTasks(id, 'plan')).items, done: (await api.getTasks(id, 'feed')).items, tz: (await api.me()).parents.find(p => p.id === id)?.tz || 'Europe/Samara' }), [id]));
  const [section, setSection] = useState(initialSection); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const request = async (kind: Parameters<MedicalApi['requestMedical']>[1]) => { setBusy(true); setError(''); try { await api.requestMedical(id, kind); reload(); } catch { setError('Не удалось отправить. Проверьте доступ и повторите.'); } finally { setBusy(false); } };
  const groups = [{ title: 'Карта', sections: ['Дневник', 'Документы', 'Отправить фото врачу', 'Лекарства', 'Прививки и обследования', 'Консилиум и второе мнение'] }, { title: 'Лечение и уход', sections: supportSections }];
  return <Sheet title="Медкарта" onClose={onClose}>
    <Text size={18}>Все данные — вымышленные примеры. Не являются назначениями.</Text>
    {phase === 'loading' && <Text>Загрузка…</Text>}
    {phase === 'error' && <Button label="Повторить загрузку" onPress={reload} />}
    {data && phase === 'ready' && <>
      {section ? <Button kind="plain" label="Разделы медкарты" minHeight={56} onPress={() => setSection('')} /> : groups.map(g => <Section key={g.title} title={g.title} sections={g.sections} pick={setSection} />)}
      {section === 'Дневник' && <Diary id={id} parent={parent} readings={data.record.readings} saved={reload} tz={data.tz} />}
      {section === 'Документы' && data.record.documents.map(d => <Document key={d.id} document={d} />)}
      {section === 'Отправить фото врачу' && <DemoAttachment busy={busy} send={request} />}
      {section === 'Лекарства' && <><Text heading size={24}>Лист лекарств</Text>{data.record.medicines.map(m => <Text key={m.name} size={18}>{m.name} · {m.schedule} · Назначил: {m.prescribed_by}</Text>)}<Text>Демо-лист. Приём лекарств согласуйте с врачом.</Text></>}
      {section === 'Прививки и обследования' && data.record.prevention.map((p, i) => <Text key={i} size={18}>{p.year} · {p.title} · {p.status}</Text>)}
      {section === 'Консилиум и второе мнение' && <><Text>Куратор уточнит вопрос, сроки и условия. Стоимость не определена.</Text>{requests.map(([kind, label]) => <Button key={kind} label={label} minHeight={56} disabled={busy} onPress={() => request(kind)} />)}</>}
      {supportSections.includes(section) && <Support key={section} id={id} section={section} />}
      {section && !supportSections.includes(section) && [...data.tasks, ...data.done].filter(t => t.medical_request).map(t => <Request key={t.id} task={t} />)}
    </>}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
  </Sheet>;
}
function Section({ title, sections, pick }: { title: string; sections: string[]; pick: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  return <><Button kind="plain" label={title} minHeight={56} onPress={() => setOpen(!open)} />
    {open && sections.map(s => <Button key={s} kind="plain" label={s} minHeight={56} onPress={() => pick(s)} />)}</>;
}
function Document({ document: d }: { document: import('../../contract/medical').MedicalDocument }) {
  const [open, setOpen] = useState(false);
  return <><Button kind="plain" label={`${d.category} · ${d.title} · ${d.digitization}`} minHeight={56} onPress={() => setOpen(!open)} />{open && <Text size={18}>{d.text}</Text>}</>;
}
function Request({ task }: { task: Task }) { return <Text size={18}>{task.title} · {task.state === 'done' ? 'Обработано' : task.state === 'cancelled' ? 'Отменено' : task.state === 'new' ? 'Отправлено куратору' : 'В работе у куратора'}{task.family_result ? ` · ${task.family_result}` : ''}</Text>; }
