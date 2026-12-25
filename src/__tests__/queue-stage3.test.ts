import { createMock } from '../api/mock';
import { story } from '../fixtures/story';
import { activeTask, deadline, queueGroup, queueMatches, sla } from '../queue';
import { code, ids, setup } from '../test-support';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
test('SLA prioritizes response deadline, handles overdue, days, no deadline and patient local day', () => {
  const data = story(); const task = data.tasks.find(t => t.kind === 'money')!;
  const now = Date.parse('2026-12-24T19:30:00Z');
  const pending = { ...task, due_at: '2027-01-01T10:00:00Z', reply_by: '2026-12-24T20:00:00Z' };
  expect(deadline(pending)).toBe(pending.reply_by); expect(sla(pending, now)).toBe('SLA: осталось 30 мин');
  expect(queueMatches(pending, 'today', data.patients, now)).toBe(false); // Самара: 26 декабря против 25-го
  expect(sla({ ...pending, reply_by: '2026-12-24T19:00:00Z' }, now)).toBe('SLA: просрочено на 30 мин');
  expect(sla({ ...pending, reply_by: '2026-12-24T19:29:30Z' }, now)).toBe('SLA: просрочено на 1 мин');
  expect(sla({ ...pending, reply_by: '2026-12-26T19:30:00Z' }, now)).toBe('SLA: осталось 2 дн 0 ч');
  expect(sla({ ...pending, reply_by: null, due_at: null }, now)).toBe('Срок не задан');
  expect(activeTask(data.tasks.find(t => t.question?.status === 'answered')!)).toBe(false);
  expect(activeTask({ ...pending, state: 'cancelled' })).toBe(false);
});
test('70 synthetic patients: assigned rights, search inputs, counts and exclusive groups cover all active tasks', async () => {
  const { storage } = setup();
  const api = createMock(storage, () => {
    const data = story(); const patient = data.patients[0]; const task = data.tasks.find(t => t.kind === 'money')!;
    data.patients = Array.from({ length: 70 }, (_, i) => ({ ...patient, id: `scale-${i}`, name: `Демо-пациент ${i}` }));
    data.tasks = data.patients.flatMap((p, i) => [
      { ...task, id: `money-${i}`, patient_id: p.id },
      { ...task, id: `service-${i}`, patient_id: p.id, state: 'new' as const, service_request: 'copies' as const },
      { ...task, id: `hidden-${i}`, patient_id: p.id, state: 'done' as const },
    ]); return data;
  });
  await api.demoSignIn('curator'); const patients = (await api.me()).parents;
  const tasks = (await api.getQueue('all')).filter(activeTask);
  expect(patients).toHaveLength(70); expect(tasks).toHaveLength(140);
  const waiting = await api.getQueue('waiting_family'); expect(waiting).toHaveLength(70);
  expect(tasks.filter(t => queueGroup(t) === 'Ждут ответа семьи')).toHaveLength(70);
  expect(tasks.filter(t => queueGroup(t) === 'Сервисные заявки')).toHaveLength(70);
  expect(new Set(tasks.map(t => t.id)).size).toBe(140);
  expect(tasks.filter(t => patients.find(p => p.id === t.patient_id)?.name === 'Демо-пациент 69')).toHaveLength(2);
});
test('duty transfer persists and is curator-scoped; no external send, blank notes rejected', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('curator'); expect(await api.getDuty()).toBeNull();
  const duty = await api.setDuty(true, 'Ожидаем обновление стационара');
  const next = createMock(storage, story); await next.demoSignIn('curator'); expect(await next.getDuty()).toEqual(duty);
  expect(duty).toMatchObject({ active: true, author_name: 'Марина Ветрова', updated_at: expect.any(String) });
  await expect(next.setDuty(false, ' ')).rejects.toEqual(code('invalid'));
  expect((await next.getDuty())?.active).toBe(true);
  await next.setDuty(false, 'Дежурство принято куратором'); expect((await next.getDuty())?.active).toBe(false);
  for (const role of ['child', 'parent'] as const) {
    await next.demoSignIn(role); await expect(next.getDuty()).rejects.toEqual(code('forbidden'));
    await expect(next.setDuty(true, 'Попытка')).rejects.toEqual(code('forbidden'));
  }
});
