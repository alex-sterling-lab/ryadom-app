import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { api } from '../api';
import { Home } from '../contract/api';
import { colors } from '../theme';
import { Avatar } from './Avatar';
import { Block } from './Block';
import { Button } from './Button';
import { CallSheet, Sheet } from './Sheet';
import { Text } from './Text';
export function Team({ home, patientId, profile = false }: { home: Home; patientId: string; profile?: boolean }) {
  const router = useRouter();
  const [picked, setPicked] = useState<'curator' | 'doctor' | null>(null);
  const [call, setCall] = useState<string | null>(null);
  const [shared, setShared] = useState(''); const [failed, setFailed] = useState(false); const [busy, setBusy] = useState(false);
  const { curator, doctor } = home.contacts;
  const people = [{ key: 'curator' as const, name: curator.name, role: 'Куратор', detail: 'На связи 9:00⁠–⁠21:00' },
    { key: 'doctor' as const, name: doctor.name, role: 'Терапевт', detail: `Личный врач · ${doctor.experience.toLowerCase()}` }];
  const share = async () => { if (busy) return; setBusy(true); setFailed(false); try { setShared(await api.shareDoctorCard(patientId)); } catch { setFailed(true); } finally { setBusy(false); } };
  const person = (p: typeof people[number]) => <View key={p.key} style={{ gap: 12, paddingVertical: 6 }}>
    <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><Avatar name={p.name} /><View style={{ flex: 1 }}><Text font="strong">{p.name}</Text><Text size={13} color={colors.muted}>{p.role} · {p.detail}</Text>
      {profile && <Text size={13} color={colors.muted}>{p.key === 'doctor' ? doctor.phone : curator.phone}</Text>}</View></View>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Button kind="plain" icon="message" label="Чат" onPress={() => router.push('/questions')} style={{ flexGrow: 1 }} />
      {profile && <Button kind="plain" icon="phone" label="Позвонить" accessibilityLabel={`Позвонить: ${p.name}`} onPress={() => setCall(p.name)} style={{ flexGrow: 1 }} />}
      <Button kind="plain" label="Визитка" accessibilityLabel={`Визитка: ${p.name}`} onPress={() => { setPicked(p.key); setShared(''); setFailed(false); }} style={{ flexGrow: 1 }} /></View>
  </View>;
  return <>{profile ? <Block title="Ваша команда" gap>{people.map(person)}</Block> : people.map((p, i) => <Block key={p.key} title={!i ? 'Команда заботы' : undefined}>{person(p)}</Block>)}
    {picked && <Sheet title={picked === 'doctor' ? doctor.name : curator.name} onClose={() => setPicked(null)}>
      <Avatar name={picked === 'doctor' ? doctor.name : curator.name} size={64} />
      <Text>{picked === 'doctor' ? `${doctor.role} · ${doctor.experience}` : 'Медицинский куратор'}</Text>
      <Text>{picked === 'doctor' ? doctor.education : 'На связи 9:00⁠–⁠21:00'}</Text><Text>{picked === 'doctor' ? doctor.hours : 'Плановые вопросы — в чате'}</Text>
      <Button kind="plain" icon="phone" label="Позвонить в рабочее время" onPress={() => setCall(picked === 'doctor' ? doctor.name : curator.name)} />
      {picked === 'doctor' && !home.access_closed && <><Text>{doctor.name} — личный врач-терапевт. Можно заранее передать вопросы через куратора. Мы рядом.</Text>
        <Button label={shared ? 'Визитка отправлена родителю' : 'Отправить визитку родителю'} disabled={!!shared || busy} onPress={share} />{failed && <Text accessibilityRole="alert">Не удалось отправить. Попробуйте ещё раз.</Text>}</>}
    </Sheet>}
    {call && <CallSheet who={call} number={call === doctor.name ? doctor.phone : curator.phone} onClose={() => setCall(null)} />}
  </>;
}
