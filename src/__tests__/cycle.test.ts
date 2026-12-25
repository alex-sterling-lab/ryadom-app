import { storageKey } from '../api/mock';
import { code, ids, opened, setup } from '../test-support';

test('ответ куратора меняет состояние вопроса и виден семье только при открытом доступе', async () => {
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  const q = await api.askQuestion(ids.patient, 'Когда визит?', 'question');
  await api.demoSignIn('curator'); await api.sendMessage(q.id, 'Завтра', 'reply');
  await api.demoSignIn('child');
  expect((await api.getTasks(ids.patient, 'questions')).items.find(t => t.id === q.id)?.state).toBe('in_progress');
  expect((await api.getTask(q.id)).messages.map(m => m.text)).toContain('Завтра');
  expect((await api.getTasks(ids.patient, 'plan')).items.some(t => t.id === q.id)).toBe(false);
  await api.sendMessage(q.id, 'Во сколько?', 'followup');
  expect((await api.getTask(q.id)).task.state).toBe('new');
  await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, false);
  await api.demoSignIn('child'); expect((await api.getTask(q.id)).messages.map(m => m.text)).not.toContain('Завтра');
});

test('отказ виден куратору и семье, но решение нельзя завершить как выполненное', async () => {
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  const decision = (await api.getHome(ids.patient)).decisions.find(t => t.kind === 'money')!;
  await api.answerDecision(decision.id, { choice: 'reject', comment: 'Не подходит', actor_name: 'Подмена' });
  const own = (await api.getTask(decision.id)).task;
  expect(own.state).toBe('cancelled'); expect(own.answer).toMatchObject({ choice: 'reject', comment: 'Не подходит', actor_name: 'Катя Лаврова' });
  await api.demoSignIn('curator'); const card = await api.getCard(ids.patient);
  expect(card.tasks.find(t => t.id === decision.id)?.answer).toEqual(own.answer);
  await expect(api.saveTask({ ...own, state: 'done', family_result: 'Выполнено' })).rejects.toEqual(code('conflict'));
  await api.demoSignIn('child'); await expect(api.answerDecision(decision.id, { choice: 'agree' })).rejects.toEqual(code('conflict'));
});

test('родитель меняет доступ только выбранному родственнику; куратору нужно основание', async () => {
  const { api, storage } = setup(); const { family } = require('../fixtures/family'); const d = family();
  const other = '00000000-0000-4000-8000-000000000099';
  d.profiles.push({ ...d.profiles[0], id: other, name: 'Демо Сын', phone: '123' });
  d.members.push({ ...d.members[0], profile_id: other });
  await storage.setItem(storageKey, JSON.stringify(d)); await api.demoSignIn('parent');
  await api.setAccess(ids.patient, ids.child, true); let members = await api.getAccess(ids.patient);
  expect(members.find(m => m.profile_id === ids.child)?.access_open).toBe(true);
  expect(members.find(m => m.profile_id === other)).toMatchObject({ access_open: false, name: 'Демо Сын', phone: '123' });
  await api.demoSignIn('curator'); await expect(api.setAccess(ids.patient, other, true, ' ')).rejects.toEqual(code('invalid'));
  await api.setAccess(ids.patient, other, true, 'Просьба родителя'); members = await api.getAccess(ids.patient);
  expect(members.find(m => m.profile_id === other)?.access_basis).toBe('Просьба родителя');
});
