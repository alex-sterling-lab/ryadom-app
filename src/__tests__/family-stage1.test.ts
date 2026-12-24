import { createMock, storageKey } from '../api/mock';
import { ids, code, setup } from '../test-support';
import { familyIds } from '../fixtures/parents';
import { story } from '../fixtures/story';
import { selectedPatient, selectPatient } from '../family-selection';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, story) }; };
const father = familyIds.father;

test('два родителя, разные врачи, планы, статусы и плательщики', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  const { parents } = await api.me(); expect(parents).toHaveLength(2);
  expect(parents.map(p => p.subscription_rub)).toEqual([50000, 50000]);
  selectPatient(father); expect(selectedPatient(parents).id).toBe(father); selectPatient(null);
  await api.inviteParent(father); await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(father, true);
  await api.demoSignIn('child');
  const mom = await api.getHome(ids.patient); const dad = await api.getHome(father);
  expect(mom.contacts.doctor_name).not.toBe(dad.contacts.doctor_name);
  expect(mom.status?.patient_id).toBe(ids.patient); expect(dad.status?.patient_id).toBe(father);
  expect((await api.getTasks(father, 'plan')).items.every(t => t.patient_id === father)).toBe(true);
  expect((await api.getAccess(father)).find(m => m.is_payer)?.name).toBe('Андрей Лавров');
  expect((await api.getAccess(ids.patient)).find(m => m.is_payer)?.name).toBe('Катя Лаврова');
});

test('до согласия API закрывает медицинские данные, в том числе по прямым ID', async () => {
  const { api } = seeded(); await api.demoSignIn('child'); await api.inviteParent(father);
  const home = await api.getHome(father);
  expect(home).toMatchObject({ access_closed: true, status: null, decisions: [], upcoming: null, events: [] });
  expect((await api.getTasks(father, 'plan')).items).toEqual([]);
  await expect(api.getTask('father-visit')).rejects.toEqual(code('access_closed'));
  await expect(api.getCareSummary(father)).rejects.toEqual(code('access_closed'));
  await expect(api.shareDoctorCard(father)).rejects.toEqual(code('access_closed'));
  await api.demoSignIn('curator');
  await expect(api.setAccess(father, ids.child, true, 'Демо согласие')).rejects.toEqual(code('access_closed'));
});

test('согласие даёт доступ только пригласившему; отец управляет только своей карточкой', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child', familyIds.son); await api.inviteParent(father);
  await api.demoSignIn('parent'); await expect(api.respondInvitation(father, true)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('parent', familyIds.fatherProfile);
  expect((await api.me()).parents.map(p => p.id)).toEqual([father]);
  await expect(api.setAccess(ids.patient, ids.child, false)).rejects.toEqual(code('forbidden'));
  await api.respondInvitation(father, true);
  await expect(api.respondInvitation(father, true)).rejects.toEqual(code('conflict'));
  const next = createMock(storage, story); await next.demoSignIn('child'); expect((await next.getHome(father)).access_closed).toBe(true);
  await next.demoSignIn('child', familyIds.son); expect((await next.getHome(father)).access_closed).toBe(false);
  expect((await next.getHome(ids.patient)).access_closed).toBe(true);
  await api.setAccess(father, ids.child, true); await next.demoSignIn('child'); expect((await next.getHome(father)).access_closed).toBe(false);
});

test('плательщик определяется для каждого родителя; сын с доступом не платит за маму', async () => {
  const { api } = seeded(); await api.demoSignIn('parent'); await api.setAccess(ids.patient, familyIds.son, true);
  await api.demoSignIn('child', familyIds.son);
  const money = (await api.getHome(ids.patient)).decisions.find(t => t.kind === 'money')!;
  await expect(api.answerDecision(money.id, { choice: 'agree' })).rejects.toEqual(code('forbidden'));
  await expect(api.answerDecision(money.id, { choice: 'reject', comment: 'Нет' })).rejects.toEqual(code('forbidden'));
  await api.inviteParent(father); await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(father, true);
  await api.setAccess(father, ids.child, true); await api.demoSignIn('child');
  const fatherMoney = await api.requestService(father, 'specialist', 'Невролог', 'online');
  await expect(api.answerDecision(fatherMoney.id, { choice: 'agree' })).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('child', familyIds.son); expect((await api.answerDecision(fatherMoney.id, { choice: 'agree' })).state).toBe('in_progress');
  await api.demoSignIn('child'); expect((await api.answerDecision(money.id, { choice: 'agree' })).state).toBe('in_progress');
});

test('отказ, повторное приглашение и отзыв доступа не затрагивают другого родителя', async () => {
  const { api } = seeded(); await api.demoSignIn('child'); await api.inviteParent(father);
  await expect(api.respondInvitation(father, true)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(father, false);
  await api.demoSignIn('child'); expect((await api.getHome(father)).access_closed).toBe(true);
  expect((await api.getHome(ids.patient)).access_closed).toBe(false);
  await api.inviteParent(father); await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(father, true);
  await api.setAccess(father, ids.child, false); await api.demoSignIn('child');
  expect((await api.getHome(father)).access_closed).toBe(true); expect((await api.getHome(ids.patient)).access_closed).toBe(false);
});

test('заявка без цены доходит куратору; повтор не создаёт дубликат; ответ возвращается заявителю', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child');
  const request = await api.requestFamilyCare(ids.patient); expect(request.price_rub).toBeNull();
  expect((await api.requestFamilyCare(ids.patient)).id).toBe(request.id);
  await expect(api.requestFamilyCare('unknown')).rejects.toEqual(code('not_found'));
  await api.demoSignIn('parent'); await expect(api.requestFamilyCare(ids.patient)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('curator'); expect((await api.getQueue('all')).some(t => t.id === request.id)).toBe(true);
  await api.saveTask({ ...request, state: 'done', family_result: 'Обсудили условия подключения' });
  const next = createMock(storage, story); await next.demoSignIn('child');
  expect((await next.getHome(ids.patient)).family_request).toMatchObject({ state: 'done', family_result: 'Обсудили условия подключения', price_rub: null });
  await next.demoSignIn('child', familyIds.son); expect((await next.getHome(ids.patient)).family_request).toBeNull();
  await next.resetDemo(); await next.demoSignIn('child'); expect((await next.getHome(ids.patient)).family_request).toBeNull();
  expect(storageKey).toBe('ryadom.demo.v7');
});
