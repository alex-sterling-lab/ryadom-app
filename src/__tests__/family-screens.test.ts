import { family } from '../fixtures/family';
import { answerDetails, makeAnswer } from '../screens/family/decision';
import { ids, opened, setup } from '../test-support';

const initial = family();
const money = initial.tasks.find(t => t.kind === 'money')!;
const child = initial.profiles.find(p => p.id === ids.child)!;
const at = '2026-12-23T12:00:00.000Z';

test('вопрос и повтор отправки не создают дубликат', async () => {
  const { api } = setup(); await api.demoSignIn('child');
  const first = await api.askQuestion(ids.patient, 'Как дела?', 'key');
  expect((await api.askQuestion(ids.patient, 'Как дела?', 'key')).id).toBe(first.id);
  await api.sendMessage(first.id, 'Уточните, пожалуйста', 'message');
  expect((await api.getTask(first.id)).messages[0].text).toBe('Уточните, пожалуйста');
});
test('согласие сохраняет автора и время для показа', async () => {
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  const saved = await api.answerDecision(money.id, makeAnswer('agree', '', child, null, at));
  expect(answerDetails(saved)).toMatchObject({ name: child.name, choice: 'agree' });
});
test('отказ требует комментария и сохраняет его', async () => {
  expect(() => makeAnswer('reject', '  ', child, null, at)).toThrow('comment');
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  const saved = await api.answerDecision(money.id, makeAnswer('reject', ' Дорого ', child, null, at));
  expect(answerDetails(saved)).toMatchObject({ name: child.name, choice: 'reject', comment: 'Дорого' });
});
test('закрытый доступ скрывает план и ответы, но свои вопросы доступны', async () => {
  const { api } = setup(); await api.demoSignIn('child');
  expect((await api.getHome(ids.patient)).access_closed).toBe(true);
  expect((await api.getTasks(ids.patient, 'plan')).items).toHaveLength(0);
  const question = initial.tasks.find(t => t.kind === 'question')!;
  expect((await api.getTask(question.id)).messages).toHaveLength(0);
  await expect(api.answerDecision(money.id, makeAnswer('agree', '', child, null, at))).rejects.toMatchObject({ code: 'access_closed' });
});
test('запрос на удаление закрывает доступ и записывает время', async () => {
  const { api } = setup(); await opened(api); await api.demoSignIn('child');
  await api.requestDeletion();
  expect((await api.me()).profile.deletion_requested_at).toBeTruthy();
  expect((await api.getHome(ids.patient)).access_closed).toBe(true);
});
