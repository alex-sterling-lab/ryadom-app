import { act, create, ReactTestRenderer } from 'react-test-renderer';
import { api } from '../api';
import { AccessMember } from '../contract/api';
import { Confirm } from '../screens/parent/Confirm';
import { Button } from '../ui/Button';
import { Text } from '../ui/Text';
jest.mock('../api', () => ({ api: { setAccess: jest.fn() } }));
jest.mock('../ui/haptic', () => ({ haptic: jest.fn() }));
jest.mock('../ui/Sheet', () => ({ Sheet: ({ children }: { children: React.ReactNode }) => children }));
afterEach(() => jest.clearAllMocks());
const member = { name: 'Катя Лаврова', profile_id: 'katya', gender: 'female', access_open: true } as AccessMember;
async function mount(open: boolean) {
  const onClose = jest.fn(), onSaved = jest.fn(); let tree!: ReactTestRenderer;
  await act(async () => { tree = create(<Confirm patientId="mother" member={{ ...member, access_open: open }} onClose={onClose} onSaved={onSaved} />); });
  const tap = async (label: string) => { await act(async () => tree.root.findAllByType(Button).find(b => b.props.label === label)!.props.onPress()); };
  return { tree, onClose, onSaved, tap };
}
test('keeping access open and cancelling opening never mutate shared access', async () => {
  const close = await mount(true); await close.tap('Оставить открытым');
  expect(close.onClose).toHaveBeenCalledTimes(1); expect(api.setAccess).not.toHaveBeenCalled();
  const open = await mount(false); await open.tap('Отмена');
  expect(open.onClose).toHaveBeenCalledTimes(1); expect(api.setAccess).not.toHaveBeenCalled();
  await act(async () => { close.tree.unmount(); open.tree.unmount(); });
});
test('only explicit confirmation saves privacy, errors allow retry', async () => {
  const c = await mount(true); expect(api.setAccess).not.toHaveBeenCalled();
  jest.mocked(api.setAccess).mockRejectedValueOnce(new Error('offline'));
  await c.tap('Да, скрыть'); expect(c.onSaved).not.toHaveBeenCalled();
  expect(c.tree.root.findAllByType(Text).some(t => t.props.accessibilityRole === 'alert')).toBe(true);
  jest.mocked(api.setAccess).mockResolvedValueOnce({ ...member, access_open: false });
  await c.tap('Да, скрыть'); expect(api.setAccess).toHaveBeenLastCalledWith('mother', 'katya', false);
  expect(c.onSaved).toHaveBeenCalledTimes(1);
  const open = await mount(false);
  jest.mocked(api.setAccess).mockResolvedValueOnce({ ...member, access_open: true });
  await open.tap('Открыть доступ'); expect(api.setAccess).toHaveBeenLastCalledWith('mother', 'katya', true);
  expect(open.onSaved).toHaveBeenCalledTimes(1);
  await act(async () => { c.tree.unmount(); open.tree.unmount(); });
});
