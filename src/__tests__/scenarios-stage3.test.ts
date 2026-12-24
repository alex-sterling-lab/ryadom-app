import { createMock } from '../api/mock';
import { DemoScenario } from '../contract/operations';
import { story } from '../fixtures/story';
import { caregiverId } from '../fixtures/support';
import { familyIds } from '../fixtures/parents';
import { code, ids, setup } from '../test-support';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
test('three demo presets persist across roles and reload, preserve answers; reset restores regular dates', async () => {
  const { api, storage } = seeded();
  expect(await api.getDemoScenario()).toBe('regular');
  await api.demoSignIn('child'); const q = await api.askQuestion(ids.patient, 'Проверка сценария', 'scenario-q');
  await api.setDemoScenario('hospital');
  for (const role of ['child', 'parent', 'curator'] as const) {
    await api.demoSignIn(role); expect((await api.getHome(ids.patient)).hospital).toMatchObject({ active: true, location: expect.stringContaining('Самара') });
  }
  await api.setDemoScenario('heavy'); await api.demoSignIn('parent');
  expect((await api.getHome(ids.patient)).care_profile).toBe('heavy');
  expect((await api.getHome(ids.patient)).hospital).toBeNull();
  await api.demoSignIn('child', caregiverId); expect((await api.getCaregiverView(ids.patient)).day.medicines).toHaveLength(3);
  const next = createMock(storage, story); expect(await next.getDemoScenario()).toBe('heavy');
  await next.demoSignIn('child'); expect((await next.getTask(q.id)).task.title).toBe('Проверка сценария');
  await next.resetDemo(); expect(await next.getDemoScenario()).toBe('regular'); await next.demoSignIn('child');
  expect((await next.getHome(ids.patient)).care_profile).toBe('chronic');
  expect((await next.getHome(ids.patient)).hospital).toBeNull();
  expect((await next.getTasks(ids.patient, 'questions')).items).toHaveLength(1);
  await next.demoSignIn('child', caregiverId); expect((await next.me()).parents).toEqual([]);
  await expect(next.setDemoScenario('unknown' as DemoScenario)).rejects.toEqual(code('invalid'));
});
test('demo presets do not open family privacy, pending consent or previously revoked caregiver permission', async () => {
  const { api } = seeded(); await api.setDemoScenario('heavy'); await api.demoSignIn('parent');
  await api.setCaregiverAccess(ids.patient, false); await api.setAccess(ids.patient, ids.child, false);
  await api.setDemoScenario('regular'); await api.setDemoScenario('heavy');
  await api.demoSignIn('child', caregiverId); await expect(api.getCaregiverView(ids.patient)).rejects.toEqual(code('access_closed'));
  expect((await api.me()).parents).toEqual([]);
  await api.demoSignIn('child'); expect((await api.getHome(ids.patient)).access_closed).toBe(true);
  expect((await api.getHome(ids.patient)).care_profile).toBeUndefined();
  expect((await api.me()).parents.find(p => p.id === ids.patient)).not.toHaveProperty('care_profile');
  await api.demoSignIn('parent', familyIds.fatherProfile);
  expect((await api.getHome(familyIds.father)).hospital).toBeNull();
});
test('care profiles are per patient, curator-only and do not grant caregiver permission', async () => {
  const { api } = seeded(); await api.demoSignIn('curator');
  await api.setCareProfile(ids.patient, 'healthy');
  await api.demoSignIn('child'); expect((await api.getHome(ids.patient)).care_profile).toBe('healthy');
  const home = await api.getHome(ids.patient);
  expect(home.contacts.doctor).toMatchObject({ name: 'Илья Орлов', role: 'Ведущий врач · Москва' });
  expect(home.contacts.local_doctor).toMatchObject({ name: 'Елена Павловна Соколова', role: 'Местный терапевт · Самара' });
  for (const role of ['child', 'parent'] as const) {
    await api.demoSignIn(role); await expect(api.setCareProfile(ids.patient, 'heavy')).rejects.toEqual(code('forbidden'));
  }
  await api.demoSignIn('curator'); await api.setCareProfile(ids.patient, 'heavy');
  await expect(api.setCareProfile(familyIds.father, 'healthy')).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('child', caregiverId); expect((await api.me()).parents).toEqual([]);
});
