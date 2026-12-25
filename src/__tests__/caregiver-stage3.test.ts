import { createMock, storageKey } from '../api/mock';
import { story } from '../fixtures/story';
import { caregiverId } from '../fixtures/support';
import { familyIds } from '../fixtures/parents';
import { code, ids, setup } from '../test-support';
const seeded = async () => {
  const { storage } = setup(); const api = createMock(storage, story);
  await api.demoSignIn('parent'); await api.setCaregiverAccess(ids.patient, true);
  const sitter = createMock(storage, story); await sitter.demoSignIn('child', caregiverId); return { api, sitter, storage };
};
test('caregiver day: physician-schedule labels, one-tap marks, readings, shift/photo and shared queue', async () => {
  const { api, sitter, storage } = await seeded();
  expect((await sitter.getCaregiverView(ids.patient)).day.medicines.map(m => [m.time, m.dose])).toEqual([
    ['08:00', 'По схеме врача · 1 табл.'], ['14:00', 'По схеме врача · 1 капс.'], ['20:00', 'По схеме врача · 1 табл.'],
  ]);
  await sitter.setCareMedicine(ids.patient, 'morning', true);
  await sitter.addCareReading(ids.patient, 'pressure', 120, 80);
  await sitter.addCareReading(ids.patient, 'sugar', 5.2);
  await sitter.addCareReading(ids.patient, 'temperature', 36.6);
  await sitter.setSafetyItem(ids.patient, 'hygiene', true);
  const report = await sitter.sendShiftReport(ids.patient, 'Смена завершена, уход выполнен', 'demo-care', 'shift-1');
  expect(await sitter.sendShiftReport(ids.patient, 'Повтор запроса', null, 'shift-1')).toEqual(report);
  const next = createMock(storage, story); await next.demoSignIn('child', caregiverId);
  expect((await next.getCaregiverView(ids.patient)).day.reports).toEqual([report]);
  const record = await api.getSupport(ids.patient);
  expect(record.day?.medicines[0].done).toBe(true); expect(record.day?.readings).toHaveLength(3);
  expect(record.safety.find(i => i.id === 'hygiene')?.done).toBe(true);
  expect((await api.getMedical(ids.patient)).readings).toEqual(expect.arrayContaining([expect.objectContaining({ metric: 'pressure', value: 120, second: 80 })]));
  await api.demoSignIn('curator'); const tasks = await api.getQueue('all');
  expect(tasks.filter(t => t.id === report.id)).toHaveLength(1);
  expect(tasks.find(t => t.id === report.id)).toMatchObject({ care_request: 'shift_report', options: { photo: 'demo-care' }, why: expect.stringContaining('Смена завершена') });
  await api.demoSignIn('child'); expect((await api.getSupport(ids.patient)).day?.reports).toEqual([report]);
});
test('financial, legal and medical history APIs are forbidden to caregiver; scoped response is allowlisted', async () => {
  const { sitter } = await seeded(); const view = await sitter.getCaregiverView(ids.patient);
  expect(Object.keys(view).sort()).toEqual(['curator_name', 'curator_phone', 'day', 'patient_name', 'safety']);
  expect(Object.keys(view.day).sort()).toEqual(['date', 'medicines', 'readings', 'reports']);
  for (const read of [() => sitter.getFinance(ids.patient), () => sitter.getService(ids.patient), () => sitter.getRights(ids.patient), () => sitter.getMedical(ids.patient), () => sitter.getSupport(ids.patient), () => sitter.getHome(ids.patient), () => sitter.getCard(ids.patient), () => sitter.getQueue('all')]) {
    await expect(read()).rejects.toEqual(code('forbidden'));
  }
  const money = story().tasks.find(t => t.kind === 'money')!;
  for (const change of [() => sitter.getPayment(money.id), () => sitter.answerPayment(money.id, 'agree'), () => sitter.requestCopies(ids.patient), () => sitter.setSubscription(ids.patient, 'urgent'), () => sitter.setCareProfile(ids.patient, 'healthy')]) {
    await expect(change()).rejects.toEqual(code('forbidden'));
  }
  await expect(sitter.addCareReading(familyIds.father, 'temperature', 36.6)).rejects.toEqual(code('access_closed'));
});
test('invalid input, revocation and deletion block all caregiver mutations without partial writes', async () => {
  const { api, sitter } = await seeded();
  for (const [metric, value, second] of [['pressure', 80, 120], ['pressure', 120.5, 80], ['sugar', NaN], ['temperature', -1], ['sugar', 5, 3]] as const) {
    await expect(sitter.addCareReading(ids.patient, metric, value, second)).rejects.toEqual(code('invalid'));
  }
  await expect(sitter.sendShiftReport(ids.patient, ' ', null, 'x')).rejects.toEqual(code('invalid'));
  await expect(sitter.setCareMedicine(ids.patient, 'missing', true)).rejects.toEqual(code('not_found'));
  expect((await sitter.getCaregiverView(ids.patient)).day.readings).toEqual([]);
  await api.setCaregiverAccess(ids.patient, false);
  for (const work of [() => sitter.setCareMedicine(ids.patient, 'day', true), () => sitter.addCareReading(ids.patient, 'temperature', 36.6), () => sitter.sendShiftReport(ids.patient, 'Смена', null, 'x')]) await expect(work()).rejects.toEqual(code('access_closed'));
  await api.setCaregiverAccess(ids.patient, true); await api.requestDeletion();
  await expect(sitter.setCareMedicine(ids.patient, 'day', true)).rejects.toEqual(code('access_closed'));
});
test('new local day clears medication marks and readings, retains archived shift task', async () => {
  jest.useFakeTimers(); jest.setSystemTime(new Date('2026-12-26T19:59:00Z'));
  try {
    const { api, sitter } = await seeded(); await sitter.setCareMedicine(ids.patient, 'morning', true);
    const report = await sitter.sendShiftReport(ids.patient, 'Вечерняя смена', null, 'yesterday');
    jest.setSystemTime(new Date('2026-12-26T20:01:00Z'));
    const day = (await sitter.getCaregiverView(ids.patient)).day;
    expect(day.date).toBe('2026-12-27'); expect(day.medicines.some(m => m.done)).toBe(false); expect(day.reports).toEqual([]);
    await api.demoSignIn('curator'); expect((await api.getTask(report.id)).task.family_result).toBe('Вечерняя смена');
  } finally { jest.useRealTimers(); }
});
test('existing v7 care records upgrade without losing consent, answers or completed checks', async () => {
  const { storage } = setup(); const data = story();
  const support = data.support![ids.patient]; support.safety = support.safety.filter(i => !['hygiene', 'position', 'falls'].includes(i.id));
  support.safety[0].done = true; support.caregiver.access_open = true; support.caregiver.consented_by = ids.parent;
  await storage.setItem(storageKey, JSON.stringify(data));
  const api = createMock(storage, story); await api.demoSignIn('child', caregiverId);
  const view = await api.getCaregiverView(ids.patient);
  expect(view.safety).toHaveLength(7); expect(view.safety[0].done).toBe(true);
  expect((await api.me()).profile.name).toBe('Ольга Смирнова');
});
