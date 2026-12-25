import { useState } from 'react';
import { api } from '../../api';
import { Duty as DutyData } from '../../contract/operations';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Duty({ value, saved, close }: { value: DutyData | null; saved: () => void; close: () => void }) {
  const [note, setNote] = useState(value?.note || 'Плановые вопросы — куратору с 9:00 до 21:00. Срочные — диспетчерской 24/7.');
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const save = async () => {
    setBusy(true); setError('');
    try { await api.setDuty(!value?.active, note); saved(); close(); } catch { setError('Не удалось сохранить передачу дежурства.'); } finally { setBusy(false); }
  };
  return <Sheet title="Передача дежурства 24/7" onClose={close}>
    <Text>Заметка и карточки пациентов будут доступны следующей смене.</Text>
    <Text>{value?.active ? 'Дежурство передано диспетчерской 24/7' : 'Плановые обращения ведёт Марина Ветрова'}</Text>
    {value && <Text>Обновлено: {new Date(value.updated_at).toLocaleString('ru-RU')} · {value.author_name}</Text>}
    {value?.active && <Text>Передано смене: {value.synced_patients?.length || 0} карточек анамнеза доступны диспетчерской и CRM / WhatsApp / Telegram в журнале дежурства.</Text>}
    <Field label="Заметка дежурному" value={note} onChangeText={setNote} maxLength={300} multiline />
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Button label={value?.active ? 'Вернуть дежурство куратору' : 'Передать дежурство диспетчерской'} disabled={busy || !note.trim()} onPress={save} />
  </Sheet>;
}
