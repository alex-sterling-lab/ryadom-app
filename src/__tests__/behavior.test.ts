import { storageKey } from '../api/mock';
import { createMock } from '../api/mock';
import { family } from '../fixtures/family';
import { code, ids, opened, setup } from '../test-support';

test('idempotency keys do not duplicate questions or messages', async () => {
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  const a = await api.askQuestion(ids.patient, 'Демо вопрос', 'q'); const b = await api.askQuestion(ids.patient, 'Демо вопрос', 'q'); expect(a.id).toBe(b.id);
  const m = await api.sendMessage(a.id, 'Демо сообщение', 'm'); expect((await api.sendMessage(a.id, 'Демо сообщение', 'm')).id).toBe(m.id);
  expect((await api.getTask(a.id)).messages).toHaveLength(1);
});
test('completed visible task requires result and appears in feed; validates length and price', async () => {
  const { api } = setup(); await api.demoSignIn('curator'); const t = family().tasks[0];
  await expect(api.saveTask({ ...t, state: 'done' })).rejects.toEqual(code('invalid'));
  await expect(api.saveTask({ ...t, family_result: 'x'.repeat(301) })).rejects.toEqual(code('invalid'));
  await expect(api.saveTask({ ...t, price_rub: 1.5 })).rejects.toEqual(code('invalid'));
  await api.saveTask({ ...t, state: 'done', family_result: 'Демо результат' }); await opened(api); await api.demoSignIn('child'); expect((await api.getTasks(ids.patient, 'feed')).items.some(x => x.id === t.id)).toBe(true);
});
test('data persist between instances and deletion closes access and creates task', async () => {
  const { api, storage } = setup(); await opened(api); await api.demoSignIn('child'); await api.askQuestion(ids.patient, 'Демо новый вопрос', 'q');
  const next = createMock(storage); await next.demoSignIn('child'); expect((await next.getTasks(ids.patient, 'questions')).items).toHaveLength(2); await next.requestDeletion();
  expect((await next.me()).profile.deletion_requested_at).not.toBeNull(); expect((await next.getHome(ids.patient)).access_closed).toBe(true);
  await next.demoSignIn('curator'); expect((await next.getQueue('all')).some(t => t.title === 'Запрос на удаление данных')).toBe(true); expect((await next.getAccess(ids.patient)).every(m => !m.access_open)).toBe(true);
});
test('audit only grows and getCard records access', async () => {
  const { api } = setup(); await api.demoSignIn('curator'); const before = (await api.getCard(ids.patient)).audit_log; await api.setStatus(ids.patient, 'ok', 'Демо'); const after = (await api.getCard(ids.patient)).audit_log;
  expect(after.slice(0, before.length)).toEqual(before); expect(after.length).toBe(before.length + 2);
});
test('curator cannot access a different curator family', async () => {
  const { api, storage } = setup(); const data = family(); const other = '00000000-0000-4000-8000-000000000099'; data.patients.push({ ...data.patients[0], id: other, curator_id: '00000000-0000-4000-8000-000000000098' }); data.tasks.push({ ...data.tasks[0], id: '00000000-0000-4000-8000-000000000097', patient_id: other }); await storage.setItem(storageKey, JSON.stringify(data)); await api.demoSignIn('curator');
  await expect(api.getHome(other)).rejects.toEqual(code('forbidden')); await expect(api.getCard(other)).rejects.toEqual(code('forbidden')); expect((await api.getQueue('all')).every(t => t.patient_id !== other)).toBe(true);
});
test('queue filters overdue, today and waiting for family', async () => {
  const { api, storage } = setup(); const data = family(); const today = new Date().toISOString().slice(0, 10); data.tasks[0].due_at = '2020-01-01T00:00:00.000Z'; data.tasks[1].due_at = `${today}T23:59:59.999Z`; await storage.setItem(storageKey, JSON.stringify(data)); await api.demoSignIn('curator');
  expect((await api.getQueue('overdue')).some(t => t.id === data.tasks[0].id)).toBe(true); expect((await api.getQueue('today')).some(t => t.id === data.tasks[1].id)).toBe(true); expect((await api.getQueue('waiting_family')).every(t => t.state === 'waiting_family')).toBe(true);
  await api.demoSignIn('child'); await expect(api.getQueue('all')).rejects.toEqual(code('forbidden'));
});
test('task lists paginate by twenty', async () => {
  const { api, storage } = setup(); const data = family(); for (let i = 0; i < 25; i++) data.tasks.push({ ...data.tasks[0], id: `90000000-0000-4000-8000-${String(i).padStart(12, '0')}` }); await storage.setItem(storageKey, JSON.stringify(data)); await api.demoSignIn('parent');
  const first = await api.getTasks(ids.patient, 'plan'); expect(first.items).toHaveLength(20); expect(first.nextCursor).toBe('20'); expect((await api.getTasks(ids.patient, 'plan', first.nextCursor!)).items.length).toBeGreaterThan(0);
});
