import { createMock } from '../api/mock';
import { dayDiff, dayName, isStale, moment, plural, rubles } from '../dates';
import { previewHome, readPreview } from '../demo/preview';
import { ids } from '../fixtures/family';
import { story } from '../fixtures/story';
import { setup } from '../test-support';
import { colors, tones } from '../theme';
import { buildDays, describeStatus } from '../screens/home/days';

const rgb = (color: string): number[] => color.startsWith('#') ? [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) : color.match(/[\d.]+/g)!.slice(0, 3).map((c, i) => Number(c) * Number(color.match(/[\d.]+/g)![3]) + rgb(colors.canvas)[i] * (1 - Number(color.match(/[\d.]+/g)![3])));
const lum = (hex: string) => rgb(hex).map(c => c / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const now = Date.parse('2026-12-23T08:00:00Z');
const tz = 'Europe/Samara';

test.each([
  ...[colors.paper, colors.soft, colors.line, colors.accent].flatMap(bg => [[colors.text, bg], [colors.muted, bg]]),
  ...[colors.okBg, colors.questionBg, colors.urgentBg].flatMap(bg => [[colors.text, bg], [colors.muted, bg]]),
  [colors.paper, colors.text], [colors.paper, colors.urgent], [colors.urgent, colors.soft], [colors.ok, colors.okBg], ...Object.values(tones).map(x => [x.ink, x.bg]),
])('contrast %s on %s is at least 4.5', (ink, bg) => { expect(contrast(ink, bg)).toBeGreaterThanOrEqual(4.5); });

test('dates follow the parent time zone, not the phone', () => {
  expect(dayDiff('2026-12-22T21:00:00Z', tz, now)).toBe(0); // в Самаре уже 23-е, 1:00
  expect(dayName('2026-12-22T10:00:00Z', tz, now)).toBe('вчера');
  expect(moment('2026-12-25T06:00:00Z', tz, now)).toBe('в пятницу, 25\u00A0декабря, в\u00A010:00');
  expect([1, 2, 5, 11, 21].map(n => plural(n, 'день', 'дня', 'дней'))).toEqual(['1\u00A0день', '2\u00A0дня', '5\u00A0дней', '11\u00A0дней', '21\u00A0день']);
  expect(rubles(12500)).toBe('12\u00A0500\u00A0₽');
});
test('status turns grey only after 14 days, urgent never does', () => {
  const at = (days: number) => new Date(now - days * 86_400_000).toISOString();
  expect(isStale(at(14), tz, now)).toBe(false); expect(isStale(at(15), tz, now)).toBe(true);
  const status = { ...story().statuses[0], created_at: new Date(Date.now() - 20 * 86_400_000).toISOString() };
  expect(describeStatus(status, 'x', tz)).toMatchObject({ tone: 'stale', mark: 'Обнов\u00adлено 20\u00A0дней назад.' });
  expect(describeStatus({ ...status, level: 'urgent' }, 'x', tz).tone).toBe('urgent');
});
test('story fills the home screen through the api and respects limits', async () => {
  const api = createMock(setup().storage, story); await api.demoSignIn('child');
  const home = await api.getHome(ids.patient);
  expect(home.events).toHaveLength(8); expect(home.decisions).toHaveLength(2); expect(home.upcoming?.kind).toBe('visit'); expect(home.status?.level).toBe('ok');
  expect(home.events.map(e => e.done_at)).toEqual(home.events.map(e => e.done_at).sort().reverse());
  expect(story().tasks.every(t => (t.family_result?.length || 0) <= 300)).toBe(true);
  expect(previewHome(home, 'closed')).toMatchObject({ access_closed: true, status: null, events: [], decisions: [] });
  expect(previewHome(home, 'urgent').status?.level).toBe('urgent');
});
test('unknown preview state falls back to normal', () => {
  expect([readPreview(), readPreview('closed'), readPreview('zzz')]).toEqual(['normal', 'closed', 'normal']);
});
test('day rail goes past, today, next and keeps same-day records together', async () => {
  const api = createMock(setup().storage, story); await api.demoSignIn('child');
  const home = await api.getHome(ids.patient);
  const days = buildDays(home, tz);
  expect(days.map(d => d.when)).toEqual([...Array(6).fill('past'), 'today', 'next']);
  expect(days[6]).toMatchObject({ mark: 'Всё спокойно.', more: expect.any(Array) });
  expect(days[7]).toMatchObject({ label: 'завтра', mark: 'Завтра в\u00A010:00.' });
  const soon = (ms: number) => ({ ...home, upcoming: { ...home.upcoming!, due_at: new Date(Date.now() + ms).toISOString() } });
  expect(buildDays(soon(-3 * 86_400_000), tz)[6].more).toEqual(expect.arrayContaining([expect.objectContaining({ text: 'Переносим, куратор уточняет.' })]));
  const past = home.events.find(t => t.done_at && dayDiff(t.done_at, tz) < 0)!;
  const twice = buildDays({ ...home, events: [past, { ...past, id: 'another' }], upcoming: null }, tz);
  expect(twice).toHaveLength(2); expect(twice[0].more).toHaveLength(1);
});
test('start over restores the seed and signs out', async () => {
  const api = createMock(setup().storage, story); await api.demoSignIn('parent');
  await api.setAccess(ids.patient, ids.child, false); await api.resetDemo();
  await expect(api.me()).rejects.toMatchObject({ code: 'unauthorized' });
  await api.demoSignIn('child'); expect((await api.getHome(ids.patient)).access_closed).toBe(false);
});

test('emergency contrast is at least 7:1 and CTA has sufficient contrast', () => { expect(contrast(colors.paper, colors.urgent)).toBeGreaterThanOrEqual(7); expect(contrast(colors.paper, colors.brand)).toBeGreaterThanOrEqual(4.5); });
