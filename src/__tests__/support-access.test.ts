import { createMock } from '../api/mock';
import { story } from '../fixtures/story';
import { caregiverId } from '../fixtures/support';
import { familyIds } from '../fixtures/parents';
import { ids, code, setup } from '../test-support';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
test('этап 3 закрыт без входа, до согласия и после отзыва доступа ребёнка', async () => {
  const { api } = seeded(); await expect(api.getSupport(ids.patient)).rejects.toEqual(code('unauthorized'));
  await api.demoSignIn('child'); await expect(api.getSupport(familyIds.father)).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('curator'); await api.setHospital(ids.patient, { active: true, location: 'Демо', update: 'В палате', companion: 'Куратор' });
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  expect((await api.getSupport(ids.patient)).hospital.active).toBe(true);
  await expect(api.getSupport(familyIds.father)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('child'); await expect(api.getSupport(ids.patient)).rejects.toEqual(code('access_closed'));
  expect((await api.getHome(ids.patient)).hospital).toBeNull();
  await expect(api.setSafetyItem(ids.patient, 'phone', true)).rejects.toEqual(code('access_closed'));
});
test('согласие сиделке выдаёт только владелец, до согласия на подключение нельзя', async () => {
  const { api } = seeded();
  for (const role of ['child', 'curator'] as const) {
    await api.demoSignIn(role); await expect(api.setCaregiverAccess(ids.patient, true)).rejects.toEqual(code('forbidden'));
  }
  await api.demoSignIn('parent', familyIds.fatherProfile);
  await expect(api.setCaregiverAccess(ids.patient, true)).rejects.toEqual(code('forbidden'));
  await expect(api.setCaregiverAccess(familyIds.father, true)).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('child', caregiverId); expect((await api.me()).parents).toEqual([]);
  await expect(api.getCaregiverView(ids.patient)).rejects.toEqual(code('access_closed'));
});
test('доступ сиделки ограничен уходом, отзыв действует на существующую сессию', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('parent');
  const grant = await api.setCaregiverAccess(ids.patient, true);
  expect(grant.caregiver.consented_by).toBe(ids.parent); expect(grant.caregiver.changed_at).toBeTruthy();
  const sitter = createMock(storage, story); await sitter.demoSignIn('child', caregiverId);
  expect((await sitter.me()).parents).toHaveLength(1);
  expect((await sitter.me()).parents[0]).not.toHaveProperty('subscription_rub');
  expect(Object.keys(await sitter.getCaregiverView(ids.patient)).sort()).toEqual(['curator_name', 'curator_phone', 'day', 'patient_name', 'safety']);
  await sitter.setSafetyItem(ids.patient, 'phone', true);
  expect((await api.getSupport(ids.patient)).safety.find(i => i.id === 'phone')?.done).toBe(true);
  for (const read of [() => sitter.getSupport(ids.patient), () => sitter.getMedical(ids.patient), () => sitter.getHome(ids.patient), () => sitter.getTasks(ids.patient, 'plan'), () => sitter.getAccess(ids.patient), () => sitter.getCareSummary(ids.patient), () => sitter.getCard(ids.patient)]) {
    await expect(read()).rejects.toEqual(code('forbidden'));
  }
  await expect(sitter.askQuestion(ids.patient, 'Доступ к переписке', 'test')).rejects.toEqual(code('forbidden'));
  await expect(sitter.setCaregiverAccess(ids.patient, true)).rejects.toEqual(code('forbidden'));
  await expect(sitter.setRehabProgress(ids.patient, 'sessions', 1)).rejects.toEqual(code('forbidden'));
  await expect(sitter.getCaregiverView(familyIds.father)).rejects.toEqual(code('access_closed'));
  await api.setCaregiverAccess(ids.patient, false);
  await expect(sitter.getCaregiverView(ids.patient)).rejects.toEqual(code('access_closed'));
  await expect(sitter.setSafetyItem(ids.patient, 'phone', false)).rejects.toEqual(code('access_closed'));
  expect((await sitter.me()).parents).toHaveLength(0);
  expect((await api.getSupport(ids.patient)).safety.find(i => i.id === 'phone')?.done).toBe(true);
});
test('чужой куратор не меняет режимы, а запрос удаления родителя закрывает сиделку', async () => {
  const { storage } = setup();
  const api = createMock(storage, () => { const data = story(); data.profiles.push({ ...data.profiles.find(p => p.id === ids.curator)!, id: 'other-curator' }); return data; });
  await api.demoSignIn('curator', 'other-curator'); await expect(api.getSupport(ids.patient)).rejects.toEqual(code('forbidden'));
  await expect(api.setSafetyItem(ids.patient, 'phone', true)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('parent'); await api.setCaregiverAccess(ids.patient, true); await api.requestDeletion();
  await api.demoSignIn('child', caregiverId); await expect(api.getCaregiverView(ids.patient)).rejects.toEqual(code('access_closed'));
  expect((await api.me()).parents).toEqual([]);
});
