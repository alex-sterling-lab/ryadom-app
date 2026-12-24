import { createMock, storageKey } from '../api/mock';
import { story } from '../fixtures/story';
import { family } from '../fixtures/family';
import { code, ids, setup } from '../test-support';
import { questionView } from '../screens/family/question';
import { planGroups, taskBadge } from '../screens/family/plan';
import { date, dayDiff, railDay, time } from '../dates';
const now = Date.parse('2026-12-24T08:00:00Z');
const tz = 'Europe/Samara';
const seeded = () => { const { storage } = setup(); return { storage, api: createMock(storage, () => story(now)) }; };

test('answered and pending are exclusive through curator reply and child follow-up', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  const initial = (await api.getTasks(ids.patient, 'questions')).items[0];
  expect(initial.question).toMatchObject({ status: 'answered', author_name: 'Илья Орлов' });
  const shown = questionView(initial, tz, now);
  expect(shown.badge).toBe('Есть ответ'); expect(shown.meta).toBe('Ответил Илья Орлов · вчера'); expect(shown.meta).not.toContain('Ответим');
  expect(initial.question).not.toHaveProperty('reply_by'); expect(initial.reply_by).toBeNull();
  const q = await api.askQuestion(ids.patient, 'Когда ждать медсестру?', 'new');
  expect(q.question).toMatchObject({ status: 'pending' }); expect(q.question).not.toHaveProperty('preview');
  expect(questionView(q, tz).badge).toBe('В работе');
  expect((await api.getTasks(ids.patient, 'questions')).items[0].id).toBe(q.id);
  await api.demoSignIn('curator'); await api.sendMessage(q.id, 'В 10:00', 'answer');
  await api.demoSignIn('child'); const answered = (await api.getTask(q.id)).task;
  expect(answered.question).toMatchObject({ status: 'answered', preview: 'В 10:00' }); expect(answered.reply_by).toBeNull();
  await api.sendMessage(q.id, 'А подготовка?', 'followup');
  const pending = (await api.getTask(q.id)).task;
  expect(pending.question).toMatchObject({ status: 'pending' }); expect(pending.question).not.toHaveProperty('answered_at');
  expect(questionView(pending, tz).meta).toBe('Ответим в течение часа');
});

test('agreement leaves waiting list and updates plan, selected date survives reload', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('child');
  const home = await api.getHome(ids.patient); const massage = home.decisions.find(t => t.kind === 'money')!;
  const saved = await api.answerDecision(massage.id, { choice: 'agree' });
  expect(taskBadge(saved)).toBe('Согласовано');
  expect((await api.getHome(ids.patient)).decisions.some(t => t.id === massage.id)).toBe(false);
  expect((await api.getTasks(ids.patient, 'plan')).items.find(t => t.id === massage.id)?.state).toBe('in_progress');
  const eye = home.decisions.find(t => t.kind === 'date')!; const selected = (eye.options as string[])[1];
  await expect(api.answerDecision(eye.id, { choice: 'agree', selected: '2030-01-01' })).rejects.toEqual(code('invalid'));
  expect((await api.getTask(eye.id)).task.due_at).toBeNull();
  await api.answerDecision(eye.id, { choice: 'agree', selected });
  const next = createMock(storage, story); await next.demoSignIn('child');
  expect((await next.getTasks(ids.patient, 'plan')).items.find(t => t.id === eye.id)).toMatchObject({ due_at: selected, state: 'in_progress' });
});

test('mother access changes reach profile and home; report and answers blocked by API', async () => {
  const { api, storage } = seeded(); await api.demoSignIn('parent');
  const son = (await api.getAccess(ids.patient)).find(m => m.name === 'Андрей Лавров')!;
  expect(son.access_open).toBe(false); await api.setAccess(ids.patient, son.profile_id, true);
  await api.setAccess(ids.patient, ids.child, false);
  const next = createMock(storage, story); await next.demoSignIn('child');
  const home = await next.getHome(ids.patient); expect(home).toMatchObject({ access_closed: true, status: null, decisions: [], events: [], upcoming: null });
  expect(home.contacts.curator.name).toBe('Марина Ветрова');
  const access = await next.getAccess(ids.patient);
  expect(access.find(m => m.profile_id === ids.child)?.access_open).toBe(false);
  expect(access.find(m => m.profile_id === son.profile_id)?.access_open).toBe(true);
  await expect(next.getCareSummary(ids.patient)).rejects.toEqual(code('access_closed'));
  await expect(next.shareDoctorCard(ids.patient)).rejects.toEqual(code('access_closed'));
  const q = (await next.getTasks(ids.patient, 'questions')).items[0];
  expect(q.question).toBeUndefined(); expect((await next.getTask(q.id)).messages).toEqual([]);
  await expect(next.answerDecision(story(now).tasks.find(t => t.kind === 'money')!.id, { choice: 'agree' })).rejects.toEqual(code('access_closed'));
  await api.setAccess(ids.patient, ids.child, true);
  expect((await next.getHome(ids.patient)).status).not.toBeNull();
});

test('report, risks, fresh status and shared doctor card use shared state and respect family boundary', async () => {
  const { api } = seeded(); await api.demoSignIn('child');
  const summary = await api.getCareSummary(ids.patient); expect(summary.risks).toHaveLength(3); expect(summary.completed).toHaveLength(8);
  await expect(api.getCareSummary('unknown')).rejects.toEqual(code('not_found'));
  await api.shareDoctorCard(ids.patient); await api.demoSignIn('parent');
  expect((await api.getHome(ids.patient)).shared_doctor_card).toContain('Илья Орлов');
  await expect(api.shareDoctorCard(ids.patient)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('curator'); await api.setStatus(ids.patient, 'ok', 'Новый статус куратора');
  await api.demoSignIn('child'); expect((await api.getHome(ids.patient)).status?.text).toBe('Новый статус куратора');
});

test('reference dates and local time move with today including year boundary', () => {
  const base = story(now); const shifted = story(now + 3 * 86400000);
  expect(railDay(base.statuses[0].created_at, tz)).toMatchObject({ day: '24', week: 'чт' });
  expect(time(base.statuses[0].created_at, tz)).toBe('9:55');
  const visit = base.tasks.find(t => t.id.endsWith('007'))!;
  expect(date(visit.due_at!, tz)).toBe('25\u00a0декабря');
  const eye = base.tasks.find(t => t.kind === 'date')!;
  expect(date(eye.target_at!, tz)).toBe('12\u00a0января');
  expect(date(base.tasks.find(t => t.id.endsWith('010'))!.due_at!, tz)).toBe('17\u00a0января');
  for (const t of base.tasks) {
    const next = shifted.tasks.find(n => n.id === t.id)!;
    for (const key of ['due_at', 'reply_by', 'done_at', 'target_at'] as const) if (t[key]) expect(Date.parse(next[key]!) - Date.parse(t[key]!)).toBe(3 * 86400000);
  }
  const groups = planGroups(base.tasks.filter(t => t.state !== 'done' && t.kind !== 'question'), tz, now);
  expect(groups[0].some(t => t.kind === 'money')).toBe(true); expect(groups[1].some(t => t.kind === 'date')).toBe(true);
  expect(dayDiff(visit.due_at!, tz, now)).toBe(1);
});

test('old storage key cannot load obsolete state; reset restores consent and clears questions', async () => {
  const { storage } = setup(); await storage.setItem('ryadom.demo.v1', JSON.stringify({ broken: true })); await storage.setItem('ryadom.demo.v2', JSON.stringify({ broken: true }));
  await storage.setItem('ryadom.demo.v3', JSON.stringify({ broken: true }));
  await storage.setItem('ryadom.demo.v4', JSON.stringify({ broken: true }));
  expect(storageKey).toBe('ryadom.demo.v7');
  const api = createMock(storage, () => story(now)); await api.demoSignIn('child');
  expect((await api.me()).profile.name).toBe('Катя Лаврова');
  await api.askQuestion(ids.patient, 'Новый вопрос', 'q'); await api.resetDemo(); await api.demoSignIn('child');
  expect((await api.getTasks(ids.patient, 'questions')).items).toHaveLength(1);
});


test('latest curator edit wins even over future demo timestamp; awaiting approval is not upcoming visit', async () => {
  const { storage } = setup(); const seed = story(Date.now() + 86400000);
  const decision = seed.tasks.find(t => t.kind === 'date')!; decision.due_at = new Date(Date.now() + 1000).toISOString();
  const api = createMock(storage, () => seed); await api.demoSignIn('curator');
  await api.setStatus(ids.patient, 'ok', 'Только что обновили');
  await api.demoSignIn('child'); const home = await api.getHome(ids.patient);
  expect(home.status?.text).toBe('Только что обновили'); expect(home.upcoming?.kind).toBe('visit');
});
