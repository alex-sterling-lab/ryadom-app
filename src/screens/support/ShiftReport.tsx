import { useState } from 'react';
import { View } from 'react-native';
import { ShiftReport as Report } from '../../contract/support';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
import { AttachmentPreview } from '../medical/DemoAttachment';
export function ShiftReport({ reports, busy, send }: { reports: Report[]; busy: boolean; send: (text: string, photo: 'demo-care' | null, key: string) => Promise<boolean> }) {
  const [text, setText] = useState(''); const [photo, setPhoto] = useState(false);
  const [key, setKey] = useState(() => `shift-${Date.now()}-${Math.random()}`);
  const submit = async () => { if (await send(text, photo ? 'demo-care' : null, key)) { setText(''); setPhoto(false); setKey(`shift-${Date.now()}-${Math.random()}`); } };
  return <><Text heading font="title" size={30}>Отчёт смены за 30 секунд</Text>
    <Field label="Короткий статус смены" maxLength={300} value={text} onChangeText={setText} multiline />
    <Button kind="plain" label={photo ? 'Убрать фото' : 'Прикрепить фото'} disabled={busy} onPress={() => setPhoto(!photo)} />
    {photo && <AttachmentPreview kind="photo_document" />}
    {!text.trim() && <Text size={16}>Напишите короткий статус смены, чтобы отправить отчёт.</Text>}
    <Button label="Отправить отчёт смены" minHeight={56} disabled={busy || !text.trim()} onPress={submit} />
    {reports.map(r => <View key={r.id} style={{ gap: 4 }}><Text size={18}>Отправлено: {r.text}</Text>{!!r.photo && <Text size={16}>Фото прикреплено</Text>}</View>)}
  </>;
}
