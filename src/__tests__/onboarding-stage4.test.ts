import { createMock, storageKey } from '../api/mock';
import { story } from '../fixtures/story';
import { caregiverId } from '../fixtures/support';
import { familyIds } from '../fixtures/parents';
import { code, ids, setup } from '../test-support';
import { launchDone } from '../contract/onboarding';
import { queueMatches } from '../queue';
const seeded = () => { const { storage } = setup(); return { api: createMock(storage, story), storage }; };
test('five launch steps are shared, persist across sessions and finish in regular care', async () => {
  const { api, storage } = seeded(); await api.setDemoScenario('onboarding'); await api.demoSignIn('child');
  const v = (await api.getLaunch(ids.patient))!;
  await expect(api.updateLaunch(ids.patient, { type: 'approve' })).rejects.toEqual(code('conflict'));
  await api.updateLaunch(ids.patient, { type: 'slot', value: v.slots[0] });
  await api.updateLaunch(ids.patient, { type: 'card', value: 'telegram' });
  await Promise.all([api.updateLaunch(ids.patient, { type: 'photos' }), api.updateLaunch(ids.patient, { type: 'archives' })]);
  await expect(api.updateLaunch(ids.patient, { type: 'exam', value: v.exam_slots[0] })).rejects.toEqual(code('conflict'));
  await expect(api.updateLaunch(ids.patient, { type: 'consent' })).rejects.toEqual(code('forbidden'));
  const next = createMock(storage, story); await next.demoSignIn('parent');
  expect((await next.getHome(ids.patient)).shared_doctor_card).toContain('Илья Орлов');
  await next.updateLaunch(ids.patient, { type: 'consent' });
  await next.updateLaunch(ids.patient, { type: 'exam', value: v.exam_slots[0] });
  expect((await next.getRights(ids.patient)).documents.some(d => d.id === 'launch-consent')).toBe(true);
  await next.demoSignIn('curator'); expect(launchDone((await next.getLaunch(ids.patient))!)).toEqual([true, true, true, true, false]);
  await next.demoSignIn('child'); await next.updateLaunch(ids.patient, { type: 'approve' });
  expect(await next.getDemoScenario()).toBe('regular'); expect((await next.getHome(ids.patient)).status?.text).toContain('План заботы согласован');
  await expect(next.updateLaunch(ids.patient, { type: 'approve' })).rejects.toEqual(code('conflict'));
  await next.resetDemo(); await next.demoSignIn('child'); expect(await next.getLaunch(ids.patient)).toBeNull();
  await next.setDemoScenario('onboarding'); expect(launchDone((await next.getLaunch(ids.patient))!)).toEqual([true, false, false, false, false]);
});
test('launch validates slots, patient permissions, consent revocation and isolates other parents', async () => {
  const { api, storage } = seeded(); await api.setDemoScenario('onboarding'); await api.demoSignIn('child');
  const before = await storage.getItem(storageKey);
  await expect(api.updateLaunch(ids.patient, { type: 'slot', value: '2099-01-01' })).rejects.toEqual(code('invalid'));
  expect(await storage.getItem(storageKey)).toBe(before);
  await api.demoSignIn('child', familyIds.son); await expect(api.getLaunch(ids.patient)).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); await expect(api.getLaunch(ids.patient)).rejects.toEqual(code('access_closed'));
  await expect(api.updateLaunch(ids.patient, { type: 'photos' })).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('parent', familyIds.fatherProfile); await expect(api.getLaunch(ids.patient)).rejects.toEqual(code('forbidden'));
  await api.setDemoScenario('heavy'); await api.demoSignIn('child', caregiverId);
  await expect(api.getLaunch(ids.patient)).rejects.toEqual(code('forbidden'));
  await expect(api.updateLaunch(ids.patient, { type: 'approve' })).rejects.toEqual(code('forbidden'));
});
test('near SLA filter excludes overdue, completed and exact 15 minute boundary', async () => {
  const { api } = seeded(); await api.demoSignIn('curator'); const p = (await api.me()).parents;
  const t = (await api.getQueue('all'))[0]; const now = Date.now();
  for (const [seconds, match] of [[-1, false], [0, true], [899, true], [900, false]] as const) {
    expect(queueMatches({ ...t, state: 'new', question: undefined, reply_by: new Date(now + seconds * 1000).toISOString() }, 'soon', p, now)).toBe(match);
  }
  expect((await api.getQueue('soon')).length).toBeGreaterThan(0);
});
test('legacy v7 grows to 58 before applying launch; visits are shared without duplication', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child'); await api.getHome(ids.patient);
  const raw = JSON.parse((await storage.getItem(storageKey))!);
  raw.patients = raw.patients.filter((p: { id: string }) => !['caseload-55', 'caseload-56'].includes(p.id));
  raw.tasks = raw.tasks.filter((t: { patient_id: string }) => !['caseload-55', 'caseload-56'].includes(t.patient_id));
  await storage.setItem(storageKey, JSON.stringify(raw)); await api.setDemoScenario('onboarding');
  const v = (await api.getLaunch(ids.patient))!;
  await api.updateLaunch(ids.patient, { type: 'slot', value: v.slots[0] });
  await api.updateLaunch(ids.patient, { type: 'slot', value: v.slots[1] });
  const tasks = (await api.getTasks(ids.patient, 'plan')).items.filter(t => t.id.startsWith('launch-slot-'));
  expect(tasks).toHaveLength(1); expect(tasks[0].due_at).toBe(v.slots[1]);
  await api.demoSignIn('curator'); expect(await api.getLaunch('caseload-56')).not.toBeNull();
  expect((await api.getCard(ids.patient)).tasks.find(t => t.id === tasks[0].id)?.due_at).toBe(v.slots[1]);
});
test('hospital stages persist and invalid stages cannot partially modify the episode', async () => {
  const { api } = seeded(); await api.setDemoScenario('hospital'); await api.demoSignIn('curator');
  const h = (await api.getSupport(ids.patient)).hospital;
  await expect(api.setHospital(ids.patient, { ...h, stage: 4 })).rejects.toEqual(code('invalid'));
  await api.setHospital(ids.patient, { ...h, stage: 3 }); await api.demoSignIn('child');
  expect((await api.getHome(ids.patient)).hospital?.stage).toBe(3);
});
