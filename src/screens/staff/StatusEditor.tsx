import { useState } from 'react';
import { View } from 'react-native';
import { api } from '../../api';
import { Id, Level } from '../../contract/types';
import { staff } from '../../strings-staff';
import { space } from '../../theme';
import { Button } from '../../ui/Button';
import { Choice } from '../../ui/Choice';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';

const levels: Record<Level, string> = { ok: 'Всё спокойно', question: 'Есть вопрос', urgent: 'Срочно' };

export function StatusEditor({ id, current, onSaved }: { id: Id; current: { level: Level; text: string } | null; onSaved: () => void }) {
  const [level, setLevel] = useState<Level | null>(current?.level ?? null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!level || !text.trim()) { setError('Выберите уровень и напишите статус.'); return; }
    setBusy(true); setError('');
    try { await api.setStatus(id, level, text.trim()); setText(''); onSaved(); }
    catch { setError(staff.failed); } finally { setBusy(false); }
  };
  return <>
    <View accessibilityRole="radiogroup" style={{ gap: space.s }}>{(Object.keys(levels) as Level[]).map(v => <Choice key={v} label={levels[v]} checked={level === v} onPress={() => setLevel(v)} />)}</View>
    <Text font="strong">Быстрый конструктор сводки</Text>
    <Button kind="plain" label="После визита" onPress={() => { setLevel('ok'); setText('Терапевт приходил домой, лечение оставили прежним.'); }} />
    <Button kind="plain" label="Самочувствие стабильное" onPress={() => setText(t => `${t}${t ? ' ' : ''}Самочувствие стабильное.`)} />
    <Button kind="plain" label="Ждём план врача" onPress={() => { setLevel('question'); setText('Ждём план врача. Куратор сообщит, когда он будет готов.'); }} />
    <Button kind="plain" label="Продиктовать сводку в демо" onPress={() => { setLevel('ok'); setText('Мама чувствует себя спокойно. Мы на связи, ближайший визит подтверждён.'); }} />
    <Text size={13}>Голосовой ввод имитируется, микрофон не используется.</Text>
    <Field label="Новый статус" value={text} onChangeText={setText} multiline />
    <Text>{!text && level === current?.level ? 'Семья видит' : 'Семья увидит'}: {level ? levels[level] : 'выберите уровень'} · {text || current?.text || 'текст статуса'}</Text>
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    <Button kind="plain" label="Сохранить статус" onPress={save} disabled={busy} />
  </>;
}
