import { createMock, storageKey } from '../api/mock';
import { story } from '../fixtures/story';
import { caregiverId } from '../fixtures/support';
import { familyIds } from '../fixtures/parents';
import { ids, code, setup } from '../test-support';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
const hospital = { active: true, location: 'Демо-стационар · палата 3', update: 'Ожидает беседы с врачом', companion: 'Марина Ветрова' };
test('подготовка: шаги со сроками, изменения куратора видны родителю и семье', async () => {
  const { api } = seeded(); await api.demoSignIn('curator');
  const record = await api.getSupport(ids.patient); const step = record.surgery.steps[0];
  expect(Date.parse(step.due_at)).toBeLessThan(Date.parse(record.surgery.at));
  await api.setSurgeryStep(ids.patient, step.id, true);
  for (const role of ['parent', 'child'] as const) {
    await api.demoSignIn(role); expect((await api.getSupport(ids.patient)).surgery.steps[0].done).toBe(true);
    await expect(api.setSurgeryStep(ids.patient, step.id, false)).rejects.toEqual(code('forbidden'));
  }
});
test('куратор включает, обновляет и выключает госпитализацию, семья видит на главной', async () => {
  const { api } = seeded(); await api.demoSignIn('curator');
  await api.setHospital(ids.patient, hospital);
  for (const role of ['parent', 'child'] as const) {
    await api.demoSignIn(role); expect((await api.getHome(ids.patient)).hospital).toMatchObject(hospital);
    await expect(api.setHospital(ids.patient, { ...hospital, active: false })).rejects.toEqual(code('forbidden'));
  }
  await api.demoSignIn('curator'); const result = await api.setHospital(ids.patient, { ...hospital, update: 'Беседа завершена' });
  expect(result.hospital.updated_at).toBeTruthy();
  await api.setHospital(ids.patient, { ...hospital, active: false });
  await api.demoSignIn('child'); expect((await api.getHome(ids.patient)).hospital).toBeNull();
});
test('реабилитация: измеримая цель, ввод родителем, чтение ребёнком', async () => {
  const { api } = seeded(); await api.demoSignIn('parent');
  const goal = (await api.getSupport(ids.patient)).rehabilitation[0];
  for (const value of [-1, 0.5, NaN, Infinity, goal.target + 1]) await expect(api.setRehabProgress(ids.patient, goal.id, value)).rejects.toEqual(code('invalid'));
  await api.setRehabProgress(ids.patient, goal.id, goal.target);
  await api.demoSignIn('child'); expect((await api.getSupport(ids.patient)).rehabilitation[0].current).toBe(goal.target);
  await expect(api.setRehabProgress(ids.patient, goal.id, 0)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('curator'); await api.setRehabProgress(ids.patient, goal.id, 1);
});
test('сроки и обновления сохраняются, родители независимы, сброс убирает изменения', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('curator');
  const before = await api.getSupport(ids.patient);
  await api.setHospital(ids.patient, hospital); await api.setSafetyItem(ids.patient, 'phone', true);
  const next = createMock(storage, story); await next.demoSignIn('curator');
  const saved = await next.getSupport(ids.patient);
  expect(saved.surgery).toEqual(before.surgery); expect(saved.safety.find(i => i.id === 'phone')?.done).toBe(true);
  await api.demoSignIn('child'); await api.inviteParent(familyIds.father);
  await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(familyIds.father, true);
  expect((await next.getSupport(familyIds.father)).hospital.active).toBe(false);
  expect((await next.getSupport(familyIds.father)).safety.some(i => i.done)).toBe(false);
  expect((await next.getCard(ids.patient)).audit_log.map(a => a.action)).toEqual(expect.arrayContaining(['hospital_update', 'safety_item']));
  await next.resetDemo(); await next.demoSignIn('curator'); expect((await next.getSupport(ids.patient)).hospital.active).toBe(false);
  await next.demoSignIn('child', caregiverId); expect((await next.me()).parents).toHaveLength(0);
  expect(storageKey).toBe('ryadom.demo.v7');
});
test('валидация госпитализации и чек-листов без частичных изменений', async () => {
  const { api } = seeded(); await api.demoSignIn('curator');
  for (const input of [{ ...hospital, location: ' ' }, { ...hospital, update: '' }, { ...hospital, companion: 'x'.repeat(301) }]) {
    await expect(api.setHospital(ids.patient, input)).rejects.toEqual(code('invalid'));
  }
  expect((await api.getSupport(ids.patient)).hospital.active).toBe(false);
  await expect(api.setSurgeryStep(ids.patient, 'missing', true)).rejects.toEqual(code('not_found'));
  await expect(api.setSafetyItem(ids.patient, 'missing', true)).rejects.toEqual(code('not_found'));
  await expect(api.setRehabProgress(ids.patient, 'missing', 0)).rejects.toEqual(code('not_found'));
  await expect(api.setSafetyItem(ids.patient, 'phone', 'yes' as unknown as boolean)).rejects.toEqual(code('invalid'));
});
