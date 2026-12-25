import { code, ids, opened, setup } from '../test-support';

test('closed access hides status, plan, feed, decisions and answers, but keeps own question and contacts', async () => {
  const { api } = setup(); await api.demoSignIn('child');
  const home = await api.getHome(ids.patient); expect(home.access_closed).toBe(true); expect(home.status).toBeNull(); expect(home.decisions).toEqual([]); expect(home.contacts.doctor_name).toBe('Илья Орлов');
  expect((await api.getTasks(ids.patient, 'plan')).items).toEqual([]); expect((await api.getTasks(ids.patient, 'feed')).items).toEqual([]);
  const questions = (await api.getTasks(ids.patient, 'questions')).items; expect(questions).toHaveLength(1);
  expect((await api.getTask(questions[0].id)).messages).toEqual([]);
  await expect(api.getTask('10000000-0000-4000-8000-000000000005')).rejects.toEqual(code('access_closed'));
});
test('open access permits child and parent; parent sees own data even when closed', async () => {
  const { api } = setup(); await api.demoSignIn('parent'); expect((await api.getHome(ids.patient)).status).not.toBeNull();
  await opened(api); await api.demoSignIn('child'); const home = await api.getHome(ids.patient);
  expect(home.status).not.toBeNull(); expect(home.decisions).toHaveLength(2); expect((await api.getTasks(ids.patient, 'plan')).items.length).toBeGreaterThan(0); expect((await api.getTasks(ids.patient, 'feed')).items).toHaveLength(1);
  const q = (await api.getTasks(ids.patient, 'questions')).items[0]; expect((await api.getTask(q.id)).messages).toHaveLength(1);
});
test.each(['child', 'parent', 'curator'] as const)('%s may ask a question in their family', async role => {
  const { api } = setup(); await api.demoSignIn(role); const q = await api.askQuestion(ids.patient, 'Демо вопрос', 'q'); expect(q.author_id).toBe(ids[role]);
});
test('child and parent cannot see or add internal notes', async () => {
  const { api } = setup(); await opened(api);
  for (const role of ['child', 'parent'] as const) { await api.demoSignIn(role); await expect(api.getCard(ids.patient)).rejects.toEqual(code('forbidden')); await expect(api.addNote(ids.patient, 'x')).rejects.toEqual(code('forbidden'));
    expect(JSON.stringify(await api.getHome(ids.patient))).not.toContain('Демо заметка'); expect(JSON.stringify(await api.getTasks(ids.patient, 'plan'))).not.toContain('Демо заметка');
    const task = (await api.getTasks(ids.patient, 'questions')).items[0]; expect(JSON.stringify(await api.getTask(task.id))).not.toContain('Демо заметка'); }
  await api.demoSignIn('curator'); expect((await api.getCard(ids.patient)).notes).toHaveLength(1); await api.addNote(ids.patient, 'Демо заметка 2');
});
test('access management requires parent or curator with basis', async () => {
  const { api } = setup(); await api.demoSignIn('child'); await expect(api.setAccess(ids.patient, ids.child, true)).rejects.toEqual(code('forbidden'));
  await api.demoSignIn('curator'); await expect(api.setAccess(ids.patient, ids.child, true)).rejects.toEqual(code('invalid')); await api.setAccess(ids.patient, ids.child, true, 'Демо основание');
  await api.demoSignIn('parent'); await expect(api.setAccess(ids.patient, ids.parent, false)).rejects.toEqual(code('forbidden')); await api.setAccess(ids.patient, ids.child, false); expect((await api.getAccess(ids.patient)).every(m => !m.access_open && m.access_basis === null)).toBe(true);
});
