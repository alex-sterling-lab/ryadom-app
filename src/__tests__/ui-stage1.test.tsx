import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { Image, Platform } from 'react-native';
import { impactAsync } from 'expo-haptics';
import { Avatar } from '../ui/Avatar';
import { haptic } from '../ui/haptic';
import { numberText } from '../ui/numberText';
import { Text } from '../ui/Text';
import { Button } from '../ui/Button';
import { Report } from '../screens/family/Report';
import { story } from '../fixtures/story';
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('../ui/Sheet', () => ({ Sheet: ({ children }: { children: React.ReactNode }) => children }));
beforeAll(() => jest.useRealTimers());
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); });

test('portrait load failure falls back to initials; another source can load again', async () => {
  let tree!: ReactTestRenderer;
  await act(async () => { tree = create(<Avatar name="Марина Ветрова" image={{ uri: 'portrait-a' }} />); });
  expect(tree.root.findByType(Image).props.accessibilityLabel).toBe('Марина Ветрова');
  await act(async () => { tree.root.findByType(Image).props.onError(); });
  expect(tree.root.findAllByType(Image)).toHaveLength(0);
  expect(tree.root.findByType(Text).props.children).toBe('МВ');
  await act(async () => { tree.update(<Avatar name="Илья Орлов" image={{ uri: 'portrait-b' }} />); });
  expect(tree.root.findByType(Image).props.source).toEqual({ uri: 'portrait-b' });
  await act(async () => { tree.update(<Avatar name="Елена Павловна" image={0} />); });
  expect(tree.root.findByType(Text).props.children).toBe('ЕП');
  await act(async () => tree.unmount());
});

test('numbers stay with units, amounts and dates without changing wording', () => {
  expect(numberText('5 сеансов · 12 500 ₽ · 50\u202f000 ₽ · 25 декабря · 68 уд/мин')).toBe('5\u00a0сеансов\u00a0· 12\u00a0500\u00a0₽\u00a0· 50\u00a0000\u00a0₽\u00a0· 25\u00a0декабря\u00a0· 68\u00a0уд/мин');
  expect(numberText('Завтра в 10:00 · 9:00–21:00')).toBe('Завтра в 10:00\u00a0· 9:00–21:00');
});

test('haptic skips web, works on native and absorbs unsupported-device errors', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  await expect(haptic()).resolves.toBeUndefined(); expect(impactAsync).not.toHaveBeenCalled();
  jest.replaceProperty(Platform, 'OS', 'ios');
  jest.mocked(impactAsync).mockResolvedValueOnce(undefined);
  await haptic(); expect(impactAsync).toHaveBeenCalledWith('light');
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(impactAsync).mockRejectedValueOnce(new Error('unsupported'));
  await expect(haptic()).resolves.toBeUndefined();
});

test('monthly report shows all three cards, actual results and upcoming work; close works', async () => {
  const tasks = story().tasks; const onClose = jest.fn(); let tree!: ReactTestRenderer;
  const completed = tasks.filter(t => t.state === 'done');
  const cancelled = { ...tasks[0], title: 'Отменённое дело', state: 'cancelled' as const };
  await act(async () => { tree = create(<Report completed={completed} upcoming={[cancelled]} tz="Europe/Samara" onClose={onClose} />); });
  const words = () => tree.root.findAllByType(Text).map(t => t.props.children);
  expect(words()).toEqual(expect.arrayContaining(['Сделано командой', 'Динамика простыми словами', expect.stringMatching(/^План на /), 'Ближайших дел пока нет.']));
  expect(words()).toContain(completed.find(t => t.family_result)!.family_result);
  expect(JSON.stringify(tree.toJSON())).not.toContain('Отменённое дело');
  await act(async () => tree.root.findAllByType(Button).find(b => b.props.label === 'Закрыть отчёт')!.props.onPress()); expect(onClose).toHaveBeenCalledTimes(1);
  await act(async () => { tree.update(<Report completed={[]} upcoming={[]} tz="UTC" onClose={onClose} />); });
  expect(words()).toEqual(expect.arrayContaining(['За этот месяц пока нет завершённых дел.', 'Результатов за этот месяц пока нет.']));
  await act(async () => tree.unmount());
});
