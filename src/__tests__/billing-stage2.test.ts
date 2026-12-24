import { createMock } from '../api/mock';
import { story } from '../fixtures/story';
import { familyIds } from '../fixtures/parents';
import { caregiverId } from '../fixtures/support';
import { ids, code, setup } from '../test-support';
const seeded = () => {
  const { storage } = setup();
  const api = createMock(storage, () => {
    const data = story(); const money = data.tasks.find(t => t.kind === 'money')!;
    Object.assign(money, { title: 'СЕКРЕТ процедура', why: 'СЕКРЕТ диагноз', preparation: 'СЕКРЕТ назначения',
      cost_detail: 'СЕКРЕТ клиника', family_result: 'СЕКРЕТ сводка', options: ['СЕКРЕТ слот'] });
    data.messages.push({ ...data.messages[0], id: 'secret-message', task_id: money.id, text: 'СЕКРЕТ переписка' });
    return data;
  });
  return { api, storage };
};
test('отзыв доступа даёт плательщику только обезличенный API, медицинские пути закрыты', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  const money = (await api.getHome(ids.patient)).decisions.find(t => t.kind === 'money')!;
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); const home = await api.getHome(ids.patient);
  expect(home).toMatchObject({ access_closed: true, status: null, decisions: [], events: [], upcoming: null });
  expect(home.payments).toHaveLength(1);
  const payment = await api.getPayment(money.id);
  expect(Object.keys(payment).sort()).toEqual(['amount_rub', 'decision', 'id', 'patient_id', 'state', 'title']);
  expect(payment).toMatchObject({ amount_rub: 12500, title: 'Оплата согласованной с пациентом программы' });
  for (const payload of [home, payment, await api.getFinance(ids.patient), await api.getAccess(ids.patient)]) {
    expect(JSON.stringify(payload)).not.toContain('СЕКРЕТ');
  }
  for (const read of [() => api.getMedical(ids.patient), () => api.getTask(money.id), () => api.getService(ids.patient),
    () => api.getCareSummary(ids.patient), () => api.getRights(ids.patient)]) await expect(read()).rejects.toEqual(code('access_closed'));
  expect((await api.getTasks(ids.patient, 'plan')).items).toEqual([]);
  expect((await api.getTasks(ids.patient, 'feed')).items).toEqual([]);
  expect((await api.getAccess(ids.patient)).find(m => m.profile_id === ids.child)?.access_open).toBe(false);
});
test('согласование без меддоступа сохраняет общую задачу, не создавая платёж или ИДС', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); const before = await api.getFinance(ids.patient);
  const money = before.payments[0]; const saved = await api.answerPayment(money.id, 'agree');
  expect(saved).toMatchObject({ state: 'in_progress', decision: { choice: 'agree', actor_name: 'Катя Лаврова' } });
  expect(JSON.stringify(saved)).not.toContain('СЕКРЕТ');
  await expect(api.answerPayment(money.id, 'agree')).rejects.toEqual(code('conflict'));
  expect((await api.getFinance(ids.patient)).expenses).toEqual(before.expenses);
  expect((await api.getFinance(ids.patient)).approved_extra_rub).toBe(12500);
  const next = createMock(storage, story); await next.demoSignIn('curator');
  const task = (await next.getTask(money.id)).task;
  expect(task).toMatchObject({ title: 'СЕКРЕТ процедура', state: 'in_progress', answer: { actor_id: ids.child } });
  await next.demoSignIn('parent'); await next.setAccess(ids.patient, ids.child, true);
  await next.demoSignIn('child'); expect((await next.getTask(money.id)).task.title).toBe('СЕКРЕТ процедура');
  await next.resetDemo(); await next.demoSignIn('child'); expect((await next.getFinance(ids.patient)).approved_extra_rub).toBe(0);
});
test('обезличенный отказ скрывает комментарии и старые ответы, повтор запрещён', async () => {
  const { api } = seeded(); await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); const payment = (await api.getFinance(ids.patient)).payments[0];
  await expect(api.answerPayment(payment.id, 'reject', ' ')).rejects.toEqual(code('invalid'));
  const result = await api.answerPayment(payment.id, 'reject', 'СЕКРЕТ комментарий');
  expect(result).toMatchObject({ state: 'cancelled', decision: { choice: 'reject' } });
  expect(JSON.stringify(result)).not.toContain('СЕКРЕТ');
  expect((await api.getHome(ids.patient)).payments).toEqual([]);
});
test('биллинг не обходит согласие, удаление, плательщика, сиделку и согласование пациента', async () => {
  const { api } = seeded(); await api.demoSignIn('child'); const payment = (await api.getFinance(ids.patient)).payments[0];
  for (const [role, profile] of [['child', familyIds.son], ['parent', ids.parent], ['curator', ids.curator], ['child', caregiverId]] as const) {
    await api.demoSignIn(role, profile);
    await expect(api.getPayment(payment.id)).rejects.toEqual(code('forbidden'));
    await expect(api.answerPayment(payment.id, 'agree')).rejects.toEqual(code('forbidden'));
  }
  await api.demoSignIn('child', familyIds.son);
  await expect(api.getFinance(familyIds.father)).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('child', ids.child);
  const unapproved = await api.requestService(ids.patient, 'specialist', 'Невролог', 'home');
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); await expect(api.getPayment(unapproved.id)).rejects.toEqual(code('access_closed'));
  await api.requestDeletion(); await expect(api.getPayment(payment.id)).rejects.toEqual(code('access_closed'));
  expect((await api.getHome(ids.patient)).payments).toEqual([]);
});
test('старые ответы выдаются по белому списку без медицинских комментариев', async () => {
  const { storage } = setup(); const data = story(), task = data.tasks.find(t => t.kind === 'money')!;
  task.state = 'in_progress'; task.answer = { choice: 'agree', actor_id: ids.child, actor_name: 'СЕКРЕТ ФИО', at: '2026-12-25T10:00:00Z', comment: 'СЕКРЕТ лечение', selected: 'СЕКРЕТ дата' };
  const api = createMock(storage, () => data); await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); const result = await api.getPayment(task.id);
  expect(result.decision?.actor_name).toBe('Катя Лаврова');
  expect(JSON.stringify(result)).not.toContain('СЕКРЕТ');
});
test('конкурентное согласование из двух сессий записывает ровно одно решение', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); const task = (await api.getFinance(ids.patient)).payments[0];
  const next = createMock(storage, story); await next.demoSignIn('child');
  const results = await Promise.allSettled([api.answerPayment(task.id, 'agree'), next.answerPayment(task.id, 'agree')]);
  expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1);
  expect(results.find(r => r.status === 'rejected')).toMatchObject({ reason: { code: 'conflict' } });
});
test.each(['pending', 'declined', 'deleted', 'invisible', 'no_patient_approval'] as const)('%s не даёт финансового обхода', async mode => {
  const { storage } = setup(); const data = story();
  const task = data.tasks.find(t => t.kind === 'money')!;
  data.members.find(m => m.profile_id === ids.child)!.access_open = false;
  if (mode === 'pending' || mode === 'declined') data.patients[0].consent = mode;
  if (mode === 'deleted') data.profiles.find(p => p.id === ids.parent)!.deletion_requested_at = '2026-12-25T10:00:00Z';
  if (mode === 'invisible') task.family_visible = false;
  if (mode === 'no_patient_approval') delete task.patient_approved;
  const api = createMock(storage, () => data); await api.demoSignIn('child');
  expect((await api.getHome(ids.patient)).payments).toEqual([]);
  await expect(api.getPayment(task.id)).rejects.toEqual(code('access_closed'));
  await expect(api.answerPayment(task.id, 'agree')).rejects.toEqual(code('access_closed'));
});
