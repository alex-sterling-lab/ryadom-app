import { useState } from 'react';
import { api } from '../../api';
import { Id, Note } from '../../contract/types';
import { staff } from '../../strings-staff';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';

export function Notes({ id, notes, onSaved }: { id: Id; notes: Note[]; onSaved: () => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!text.trim()) { setError('Напишите заметку.'); return; }
    setBusy(true); setError('');
    try { await api.addNote(id, text.trim()); setText(''); onSaved(); }
    catch { setError(staff.failed); } finally { setBusy(false); }
  };
  return <>{notes.length ? notes.map(n => <Text key={n.id}>{n.text}</Text>) : <Text>Заметок пока нет.</Text>}
    <Field label="Новая заметка" value={text} onChangeText={setText} multiline />
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Button kind="plain" label="Сохранить заметку" onPress={save} disabled={busy} />
  </>;
}
