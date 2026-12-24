import { createMock, storageKey } from '../api/mock';
import { ids, code, setup } from '../test-support';
import { story } from '../fixtures/story';
import { familyIds } from '../fixtures/parents';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
test('медкарта закрыта до согласия и после отзыва, родитель видит собственную', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  await expect(api.getMedical(familyIds.father)).rejects.toEqual(code('access_closed'));
  await expect(api.requestMedical(familyIds.father, 'council')).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  expect((await api.getMedical(ids.patient)).documents).toHaveLength(3);
  await expect(api.getMedical(familyIds.father)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('child'); await expect(api.getMedical(ids.patient)).rejects.toEqual(code('access_closed'));
});
test('показатели вводит только родитель, валидация и сохранение между ролями', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child');
  await expect(api.addReading(ids.patient, 'weight', 72)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('parent');
  for (const value of [0, -1, NaN, Infinity]) await expect(api.addReading(ids.patient, 'weight', value)).rejects.toEqual(code('invalid'));
  await expect(api.addReading(ids.patient, 'pressure', 120)).rejects.toEqual(code('invalid'));
  await expect(api.addReading(ids.patient, 'pressure', 120.5, 80)).rejects.toEqual(code('invalid'));
  const reading = await api.addReading(ids.patient, 'pressure', 123, 81);
  await api.addReading(ids.patient, 'sugar', 5.2); await api.addReading(ids.patient, 'weight', 72.3);
  const next = createMock(storage, story); await next.demoSignIn('child');
  expect((await next.getMedical(ids.patient)).readings).toContainEqual(reading);
  await next.demoSignIn('curator'); await expect(next.addReading(ids.patient, 'weight', 72)).rejects.toEqual(code('forbidden'));
  expect(storageKey).toBe('ryadom.demo.v7');
});
test('четыре заявки, дедупликация, обработка куратором, результат семье', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  for (const kind of ['photo_document', 'photo_symptom', 'council', 'second_opinion'] as const) {
    const task = await api.requestMedical(ids.patient, kind);
    expect((await api.requestMedical(ids.patient, kind)).id).toBe(task.id);
    expect(task.price_rub).toBeNull();
    await api.demoSignIn('curator'); expect(await api.getQueue('all')).toContainEqual(task);
    await api.saveTask({ ...task, state: 'done', family_result: 'Передано врачу. Обсуждение организовано.' });
    await api.demoSignIn('child'); expect((await api.getTask(task.id)).task.family_result).toContain('Передано врачу');
  }
  await api.demoSignIn('curator'); await expect(api.requestMedical(ids.patient, 'council')).rejects.toEqual(code('forbidden'));
});
test('карты родителей независимы, сброс удаляет введённые данные', async () => {
  const { api } = seeded(); await api.demoSignIn('parent');
  const r = await api.addReading(ids.patient, 'weight', 73);
  await api.demoSignIn('child'); await api.inviteParent(familyIds.father);
  await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(familyIds.father, true);
  expect((await api.getMedical(familyIds.father)).readings.some(x => x.id === r.id)).toBe(false);
  await api.resetDemo(); await api.demoSignIn('parent');
  expect((await api.getMedical(ids.patient)).readings.some(x => x.id === r.id)).toBe(false);
});
