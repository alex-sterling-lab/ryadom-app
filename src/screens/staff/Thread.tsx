import { useRef, useState } from 'react';
import { api } from '../../api';
import { Message, Task } from '../../contract/types';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
import { newKey } from '../family/data';

export function Thread({ thread, curator, onSaved }: { thread: { task: Task; messages: Message[] }; curator: string; onSaved: () => void }) {
  const [text, setText] = useState(''); const [error, setError] = useState(false); const [busy, setBusy] = useState(false); const key = useRef(newKey());
  const send = async () => { if (!text.trim() || busy) return; setBusy(true); try { await api.sendMessage(thread.task.id, text.trim(), key.current); key.current = newKey(); setText(''); setError(false); onSaved(); } catch { setError(true); } finally { setBusy(false); } };
  return <><Text font="strong">{thread.task.title}</Text>{thread.messages.map(m => <Text key={m.id}>{/^[А-ЯЁ][а-яё]+ [А-ЯЁ][а-яё]+: /.test(m.text) ? m.text : `${m.author_id === curator ? 'Куратор' : 'Семья'}: ${m.text}`}</Text>)}
    <Field label={`Ответ: ${thread.task.title}`} value={text} onChangeText={setText} maxLength={2000} multiline error={error ? 'Не удалось отправить.' : undefined} />
    <Button kind="plain" label="Ответить семье" disabled={!text.trim() || busy} onPress={send} /></>;
}
