import { ScenarioPicker } from './ScenarioPicker';
import { setDemoScenario } from '../api';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useOpen } from '../tour/useOpen';
import { ids } from '../fixtures/family';
import { familyIds } from '../fixtures/parents';
import { caregiverId } from '../fixtures/support';
import { Sheet } from '../ui/Sheet';
import { Role } from '../contract/types';
import { homeOf, signIn, startOver } from '../session';
import { start } from '../strings';
import { colors, space } from '../theme';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';
import { Row } from '../ui/Row';
import { Avatar } from '../ui/Avatar';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
export function StartScreen() {
  const router = useRouter(); const tour = useOpen();
  const [note, setNote] = useState<'over' | 'failed' | null>(null);
  const [picking, setPicking] = useState<Role | null>(null);
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<void>, done: () => void) => {
    if (busy) return; setBusy(true); setNote(null);
    try { await work(); done(); } catch { setNote('failed'); } finally { setBusy(false); }
  };
  const enter = (role: Role, profileId?: string) => run(() => signIn(role, profileId), () => router.push(homeOf[role]));
  const card = (title: string, meta: string, icon: 'home' | 'person' | 'calendar', onPress: () => void) =>
    <View key={title} style={styles.card}><Row first title={title} meta={meta} icon={icon} onPress={onPress} /></View>;
  const people = picking === 'child'
    ? [[ids.child, 'Катя Лаврова', 'Дочь · плательщик, полный доступ'], [familyIds.son, 'Андрей Лавров', 'Сын · доступ ограничен мамой']]
    : [[ids.parent, 'Нина Павловна Лаврова', 'Мама'], [familyIds.fatherProfile, 'Виктор Сергеевич Лавров', 'Папа']];
  return <Screen phase="ready" onRetry={() => undefined}>
    <View style={styles.head}><Brand />
      <View style={styles.title}><Text heading font="title" size={32}>{start.mark}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Экскурсия 2 мин" onPress={() => void tour.step(0)} style={styles.link}><Text font="strong" size={13} color={colors.brand}>Экскурсия 2 мин</Text></Pressable></View>
    </View>
    {card('Я дочь или сын', 'Спокойствие за родителей, план и согласования', 'home', () => { if (!busy) setPicking('child'); })}
    {card('Я мама или папа', 'Крупный экран 60+: помощь 24/7, визит и связь', 'person', () => { if (!busy) setPicking('parent'); })}
    {card('Я куратор', 'Панель Марины Ветровой · 58 пациентов под контролем', 'calendar', () => { void enter('curator'); })}
    {card('Доступ сиделки', 'Чек-лист дня, замеры и отчёт смены без лишней медтайны', 'person', () => { if (!busy) void tour.place({ role: 'child', profileId: caregiverId, path: '/caregiver' }, 'heavy'); })}
    {picking && <Sheet title={picking === 'child' ? 'Кто из детей?' : 'Кто из родителей?'} onClose={() => setPicking(null)}>
      {people.map(([id, name, meta]) => <View key={id} style={styles.person}><Avatar name={name} size={40} /><View style={{ flex: 1 }}><Row first title={name} meta={meta} onPress={() => { if (busy) return; const next = picking; void run(() => signIn(next, id), () => { setPicking(null); router.push(homeOf[next]); }); }} /></View></View>)}
      {note === 'failed' && <Text accessibilityRole="alert">{start.failed}</Text>}
    </Sheet>}
    <ScenarioPicker busy={busy} version={version} choose={value => run(() => setDemoScenario(value), () => setVersion(v => v + 1))} />
    <View style={styles.reset}><Button kind="text" textSize={14} label={start.over} disabled={busy} onPress={() => run(startOver, () => { setNote('over'); setVersion(v => v + 1); })} />
      {!!note && <Text size={13} color={colors.muted} accessibilityLiveRegion="polite">{note === 'over' ? start.overDone : start.failed}</Text>}
      <Text size={12} color={colors.faint}>Интерактивный концепт · данные вымышлены</Text></View>
  </Screen>;
}
const styles = StyleSheet.create({
  head: { paddingHorizontal: space.xl, paddingTop: 24, paddingBottom: 8, gap: 12 },
  title: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  link: { minHeight: 44, justifyContent: 'center' },
  card: { marginHorizontal: space.xl, marginTop: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.paper },
  person: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  reset: { paddingHorizontal: 20, marginTop: 'auto', paddingTop: 20, gap: 8, alignItems: 'center' },
});
