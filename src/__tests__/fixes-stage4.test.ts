import { createMock, storageKey } from '../api/mock';
import { familyIds } from '../fixtures/parents';
import { caregiverId } from '../fixtures/support';
import { story } from '../fixtures/story';
import { dayName } from '../dates';
import { activeTask, queueMatches } from '../queue';
import { code, ids, setup } from '../test-support';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };

test('notification preferences persist per child and event/channel; reset clears them', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child');
  expect((await api.getNotifications()).visit.telegram).toBe(false);
  await Promise.all([api.setNotification('visit', 'telegram', true), api.setNotification('approval', 'whatsapp', true)]);
  const next = createMock(storage, story); await next.demoSignIn('child');
  expect(await next.getNotifications()).toMatchObject({ visit: { telegram: true, push: false }, approval: { whatsapp: true }, report: { telegram: false } });
  await next.demoSignIn('child', familyIds.son); expect((await next.getNotifications()).visit.telegram).toBe(false);
  for (const [role, id] of [['parent', ids.parent], ['curator', ids.curator], ['child', caregiverId]] as const) {
    await next.demoSignIn(role, id); await expect(next.getNotifications()).rejects.toEqual(code('forbidden'));
    await expect(next.setNotification('visit', 'push', true)).rejects.toEqual(code('forbidden'));
  }
  await next.resetDemo(); await next.demoSignIn('child'); expect((await next.getNotifications()).visit.telegram).toBe(false);
  await expect(next.setNotification('visit', 'push', 'yes' as unknown as boolean)).rejects.toEqual(code('invalid'));
  await expect(next.setNotification('invalid' as 'visit', 'push', true)).rejects.toEqual(code('invalid'));
  await expect(next.setNotification('report', 'sms' as 'push', true)).rejects.toEqual(code('invalid'));
});

test('rescheduling is shared across roles/reload, rejects stale, foreign and private updates', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child');
  const visit = (await api.getHome(ids.patient)).upcoming!;
  const slots = await api.getVisitSlots(visit.id); expect(slots).toHaveLength(2);
  await expect(api.rescheduleVisit(visit.id, '2099-01-01T10:00:00Z', visit.due_at!)).rejects.toEqual(code('invalid'));
  await api.rescheduleVisit(visit.id, slots[0], visit.due_at!);
  await expect(api.rescheduleVisit(visit.id, slots[1], visit.due_at!)).rejects.toEqual(code('conflict'));
  const next = createMock(storage, story);
  for (const role of ['child', 'parent', 'curator'] as const) {
    await next.demoSignIn(role); expect((await next.getHome(ids.patient)).upcoming?.due_at).toBe(slots[0]);
  }
  await next.demoSignIn('parent'); await next.setAccess(ids.patient, ids.child, false);
  await next.demoSignIn('child'); await expect(next.getVisitSlots(visit.id)).rejects.toEqual(code('access_closed'));
  await expect(next.rescheduleVisit(visit.id, slots[1], slots[0])).rejects.toEqual(code('access_closed'));
  await next.demoSignIn('parent', familyIds.fatherProfile); await expect(next.getVisitSlots(visit.id)).rejects.toEqual(code('forbidden'));
  await next.resetDemo(); await next.demoSignIn('child'); expect((await next.getHome(ids.patient)).upcoming?.due_at).toBe(visit.due_at);
});

test('rescheduling never bypasses pending approval, completion or caregiver permissions', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  const home = await api.getHome(ids.patient);
  for (const task of [...home.decisions, home.events[0]]) {
    await expect(api.getVisitSlots(task.id)).rejects.toEqual(code('invalid'));
  }
  await api.setDemoScenario('heavy'); await api.demoSignIn('child', caregiverId);
  await expect(api.getVisitSlots(home.upcoming!.id)).rejects.toEqual(code('forbidden'));
});

test('legacy v7 future fixture time becomes yesterday without changing saved answers', async () => {
  const now = Date.parse('2026-12-25T00:59:00+04:00');
  jest.spyOn(Date, 'now').mockReturnValue(now);
  try {
    const { api, storage } = seeded(); await api.demoSignIn('child');
    const visit = (await api.getHome(ids.patient)).upcoming!;
    const data = JSON.parse((await storage.getItem(storageKey))!);
    data.statuses[0].created_at = '2026-12-25T09:55:00+04:00';
    data.tasks.find((t: { id: string }) => t.id === visit.id).answer = { choice: 'agree' };
    await storage.setItem(storageKey, JSON.stringify(data));
    expect((await api.getHome(ids.patient)).status?.created_at).toBe('2026-12-24T05:55:00.000Z');
    expect((await api.getHome(ids.patient)).upcoming?.answer).toEqual({ choice: 'agree' });
  } finally { jest.restoreAllMocks(); }
});

test('demo status at 00:59 and 09:54 is yesterday, at 09:55 and later is today', () => {
  for (const hour of ['00:59', '09:54', '09:55', '18:00']) {
    const now = Date.parse(`2026-12-25T${hour}:00+04:00`);
    const status = story(now).statuses[0];
    expect(Date.parse(status.created_at)).toBeLessThanOrEqual(now);
    expect(dayName(status.created_at, 'Europe/Samara', now)).toBe(hour < '09:55' ? 'вчера' : 'сегодня');
  }
});

test('actual demo shows 58 assigned patients and populated deadline filters, isolated from family', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('curator');
  const patients = (await api.me()).parents; expect(patients).toHaveLength(58);
  const tasks = (await api.getQueue('all')).filter(activeTask);
  for (const filter of ['overdue', 'today', 'waiting_family'] as const) {
    expect(tasks.filter(t => queueMatches(t, filter, patients)).length).toBeGreaterThan(0);
  }
  const extra = patients.find(p => p.name === 'Учебный пациент 52')!;
  const card = await api.getCard(extra.id); expect(card.tasks.length).toBeGreaterThan(0);
  await api.demoSignIn('child'); expect((await api.me()).parents).toHaveLength(2);
  await expect(api.getHome(extra.id)).rejects.toEqual(code('forbidden'));
  const saved = JSON.parse((await storage.getItem(storageKey))!);
  saved.patients = saved.patients.filter((p: { id: string }) => !p.id.startsWith('caseload-'));
  saved.tasks = saved.tasks.filter((t: { id: string }) => !t.id.startsWith('caseload-'));
  await storage.setItem(storageKey, JSON.stringify(saved));
  await api.demoSignIn('curator'); expect((await api.me()).parents).toHaveLength(58);
  expect((await api.me()).parents).toHaveLength(58);
});
