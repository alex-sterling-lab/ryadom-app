import { useState } from 'react';
import { api } from '../../api';
import { Id, Kind, Task } from '../../contract/types';
import { staff } from '../../strings-staff';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
import { Toggle } from '../../ui/Toggle';

const kinds: [Kind, string][] = [['visit', 'Визит'], ['checkup', 'Обследование'], ['call', 'Звонок'], ['money', 'Согласование цены'], ['date', 'Выбор даты'], ['other', 'Другое']];
export function TaskEditor({ patientId, task, onSaved }: { patientId: Id; task?: Task; onSaved: () => void }) {
  const [title, setTitle] = useState(task?.title || '');
  const [result, setResult] = useState(task?.family_result || '');
  const [visible, setVisible] = useState(task?.family_visible ?? true);
  const [patientApproved, setPatientApproved] = useState(false);
  const [kind, setKind] = useState<Kind>('other');
  const [price, setPrice] = useState(''); const [options, setOptions] = useState('');
  const [due, setDue] = useState(''); const [why, setWhy] = useState('');
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const save = async () => {
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(due) ? new Date(`${due}T12:00:00Z`) : null;
    if (!title.trim() || (task && (visible || task.service_request) && !result.trim()) || (!task && (!parsed || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== due || !why.trim()))) { setError('Заполните название, срок и описание или результат для семьи.'); return; }
    const dates = options.split(',').map(x => x.trim());
    if (!task && kind === 'money' && (!/^\d+$/.test(price) || !Number.isSafeInteger(Number(price)))) { setError('Укажите цену в рублях.'); return; }
    if (!task && kind === 'date' && (dates.length < 2 || dates.length > 4 || dates.some(x => !/^\d{4}-\d{2}-\d{2}$/.test(x) || Number.isNaN(Date.parse(x)) || new Date(x).toISOString().slice(0, 10) !== x))) { setError('Укажите 2–4 даты через запятую в формате ГГГГ-ММ-ДД.'); return; }
    setBusy(true); setError('');
    try {
      const me = await api.me();
      await api.saveTask(task ? { ...task, state: 'done', family_visible: visible, family_result: visible || task.service_request ? result.trim() : null } : {
        patient_approved: kind === 'money' && patientApproved, patient_id: patientId, kind, title: title.trim(), why: why.trim(), state: kind === 'money' || kind === 'date' ? 'waiting_family' : 'new', due_at: parsed!.toISOString(), reply_by: kind === 'money' || kind === 'date' ? parsed!.toISOString() : null,
        assignee_id: me.profile.id, family_visible: visible, family_result: null, price_rub: kind === 'money' ? Number(price) : null, options: kind === 'date' ? dates.map(x => new Date(`${x}T12:00:00Z`).toISOString()) : null, answer: null, done_at: null,
      });
      onSaved();
    } catch { setError(staff.failed); } finally { setBusy(false); }
  };
  return <>
    {!task && <><Field label="Название задачи" value={title} onChangeText={v => { setTitle(v); setError(''); }} />
      <Text>Вид задачи</Text>{kinds.map(([value, label]) => <Button key={value} kind="plain" label={`${kind === value ? '✓ ' : ''}${label}`} onPress={() => setKind(value)} />)}
      <Field label="Срок (ГГГГ-ММ-ДД)" value={due} onChangeText={v => { setDue(v); setError(''); }} />
      {kind === 'money' && <Field label="Цена в рублях" value={price} onChangeText={setPrice} />}
      {kind === 'money' && <Toggle label="Программа согласована с пациентом" hint="Позволяет согласовать только цену при скрытых медданных. Не заменяет ИДС." textSize={17} minHeight={52} on={patientApproved} onPress={() => setPatientApproved(!patientApproved)} />}
      {kind === 'date' && <Field label="Даты через запятую (ГГГГ-ММ-ДД)" value={options} onChangeText={setOptions} />}
      <Field label="Зачем" value={why} onChangeText={v => { setWhy(v); setError(''); }} multiline /></>}
    {!task?.service_request && <Toggle label="Показать семье" on={visible} onPress={() => { setVisible(!visible); setError(''); }} textSize={17} minHeight={52} />}
    {task && (visible || task.service_request) && <><Field label={staff.result} value={result} onChangeText={v => { setResult(v); setError(''); }} maxLength={300} multiline /><Text>Семья увидит: {result || 'здесь появится результат'}</Text></>}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Button kind="plain" label={task ? 'Закрыть задачу' : 'Создать задачу'} disabled={busy} onPress={save} />
  </>;
}
