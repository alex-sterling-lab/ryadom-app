import { ScenarioPicker } from './ScenarioPicker';
import { setDemoScenario } from '../api';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ids } from '../fixtures/family';
import { familyIds } from '../fixtures/parents';
import { caregiverId } from '../fixtures/support';
import { Sheet } from '../ui/Sheet';
import { Role } from '../contract/types';
import { homeOf, signIn, startOver } from '../session';
import { start } from '../strings';
import { colors, space } from '../theme';
import { Block } from '../ui/Block';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';
import { Row } from '../ui/Row';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
export function StartScreen() {
  const router = useRouter();
  const [note, setNote] = useState<'over' | 'failed' | null>(null);
  const [picking, setPicking] = useState<Role | null>(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<void>, done: () => void) => {
    if (busy) return; setBusy(true); setNote(null);
    try { await work(); done(); } catch { setNote('failed'); } finally { setBusy(false); }
  };
  const enter = (role: Role, profileId?: string) => run(() => signIn(role, profileId), () => router.push(homeOf[role]));
  return <Screen phase="ready" onRetry={() => undefined}>
    <View style={styles.head}><Brand /><Text heading font="title" size={32}>{start.mark}</Text><Text color={colors.muted}>{start.text}</Text><Text size={14} color={colors.muted}>Демо-режим · выберите, чей день вы хотите увидеть</Text></View>
    <ScenarioPicker busy={busy} version={version} choose={value => run(() => setDemoScenario(value), () => setVersion(v => v + 1))} />
    {start.roles.map((item, i) => <Block key={item.role}><Row first title={item.title} icon={['home', 'person', 'calendar'][i] as 'home' | 'person' | 'calendar'} meta={item.meta} onPress={() => item.role === 'curator' ? enter(item.role) : !busy && setPicking(item.role)} /></Block>)}
    <Block><Row first title="Доступ сиделки" meta="Ольга Смирнова · режим ухода" icon="person" onPress={() => { if (!busy) void run(() => signIn('child', caregiverId), () => router.push('/caregiver')); }} /></Block>
    {picking && <Sheet title={picking === 'child' ? 'Кто из детей?' : 'Кто из родителей?'} onClose={() => setPicking(null)}>
      {(picking === 'child' ? [[ids.child, 'Катя Лаврова · дочь · плательщик'], [familyIds.son, 'Андрей Лавров · сын · ограниченный доступ']] : [[ids.parent, 'Нина Павловна Лаврова · мама'], [familyIds.fatherProfile, 'Виктор Сергеевич Лавров · папа']]).map(([id, name]) => <Button key={id} minHeight={56} label={name} disabled={busy} onPress={() => { const next = picking; void run(() => signIn(next, id), () => { setPicking(null); router.push(homeOf[next]); }); }} />)}
      {note === 'failed' && <Text accessibilityRole="alert">{start.failed}</Text>}
    </Sheet>}
    <View style={styles.reset}><Button kind="plain" label={start.over} disabled={busy} onPress={() => run(startOver, () => { setNote('over'); setVersion(v => v + 1); })} />
      <Text size={14} color={colors.muted} accessibilityLiveRegion="polite">{note === 'over' ? start.overDone : note === 'failed' ? start.failed : start.overHint}</Text></View>
  </Screen>;
}
const styles = StyleSheet.create({ reset: { paddingHorizontal: 20, marginTop: 24, gap: 12 }, head: { paddingHorizontal: space.xl, paddingTop: 32, gap: 18 } });
