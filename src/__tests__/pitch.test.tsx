import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Linking, Pressable } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { callPhone } from '../ui/phone';
import { CallSheet } from '../ui/Sheet';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
import { story } from '../fixtures/story';
import { upgradeCaseload } from '../fixtures/caseload';
import { activeTask, queueMatches } from '../queue';
import { launchSeed } from '../api/onboarding';
import { launchDone } from '../contract/onboarding';
import { CareReadings } from '../screens/support/CareReadings';
import { Segments } from '../ui/Segments';
import { Field } from '../ui/Field';
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
beforeAll(() => jest.useRealTimers());
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });
test('only exact emergency numbers may open the system dialer', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
  for (const n of ['+7 (999) 412-08-01', '+7 (926) 412-08-01', 'tel:103', '1 03', '+103', '']) await callPhone(n);
  expect(open).not.toHaveBeenCalled();
  await callPhone('103'); await callPhone('112');
  expect(open.mock.calls).toEqual([['tel:103'], ['tel:112']]);
});
test('fictional call stays in app; emergency call requires explicit confirmation', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(true), close = jest.fn(); let tree!: ReactTestRenderer;
  const render = (who: string) => <SafeAreaProvider><CallSheet who={who} onClose={close} /></SafeAreaProvider>;
  await act(async () => { tree = create(render('Марина Ветрова')); });
  await act(async () => { tree.root.findAllByType(Button).find(b => b.props.label === 'Позвонить')!.props.onPress(); });
  expect(tree.root.findAllByType(Text).some(t => String(t.props.children).includes('Соединяем'))).toBe(true);
  expect(open).not.toHaveBeenCalled(); expect(close).not.toHaveBeenCalled();
  await act(async () => { tree.unmount(); tree = create(render('Скорая, 103')); });
  expect(open).not.toHaveBeenCalled();
  await act(async () => { tree.root.findAllByType(Button).find(b => b.props.label === 'Подтвердить звонок 103')!.props.onPress(); });
  expect(open).toHaveBeenCalledWith('tel:103'); expect(close).toHaveBeenCalledTimes(1);
  await act(async () => tree.unmount());
});
test('58 named patients with twelve active tasks and realistic computed filter counts', () => {
  const now = Date.parse('2026-12-24T08:00:00Z'), data = story(now), tasks = data.tasks.filter(t => activeTask(t) && data.patients.find(p => p.id === t.patient_id)?.consent === 'accepted');
  expect(data.patients).toHaveLength(58); expect(new Set(data.patients.map(p => p.name)).size).toBe(58);
  for (const [filter, count] of [['all', 12], ['overdue', 1], ['soon', 2], ['waiting_family', 3], ['today', 6]] as const) {
    expect(tasks.filter(t => queueMatches(t, filter, data.patients, now))).toHaveLength(count);
  }
  expect(new Set(data.patients.map(p => p.city)).size).toBe(7);
});
test('legacy caseload migration is idempotent and preserves resolved and user-created work', () => {
  const now = Date.parse('2026-12-24T08:00:00Z'), data = story(now); delete data.pitch_revision;
  const old = data.tasks.find(t => t.id === 'caseload-1-task')!; old.state = 'done'; old.family_result = 'Семья получила результат';
  const custom = { ...old, id: 'user-created', state: 'new' as const }; data.tasks.push(custom);
  upgradeCaseload(data, now); const once = JSON.stringify(data); upgradeCaseload(data, now + 60000);
  expect(JSON.stringify(data)).toBe(once); expect(old.family_result).toBe('Семья получила результат'); expect(custom.state).toBe('new');
});
test('first launch step is complete, second is active, exam cannot skip earlier steps', () => {
  expect(launchDone(launchSeed())).toEqual([true, false, false, false, false]);
});
test('care measurements use horizontal segments, paired pressure fields and reset on metric switch', async () => {
  let tree!: ReactTestRenderer; const save = jest.fn().mockResolvedValue(true);
  await act(async () => { tree = create(<CareReadings items={[]} busy={false} save={save} tz="UTC" />); });
  expect(tree.root.findByType(Segments).props.items.map((v: string[]) => v[1])).toEqual(['Давление', 'Сахар', 'Температура']);
  await act(async () => { const fields = tree.root.findAllByType(Field); fields[0].props.onChangeText('125'); fields[1].props.onChangeText('80'); });
  await act(async () => tree.root.findByType(Button).props.onPress()); expect(save).toHaveBeenCalledWith('pressure', 125, 80);
  await act(async () => tree.root.findByType(Segments).props.choose('sugar'));
  expect(tree.root.findAllByType(Field)).toHaveLength(1); expect(tree.root.findByType(Field).props.value).toBe('');
  await act(async () => tree.unmount());
});
