import { createMock, storageKey } from '../api/mock';
import { story } from '../fixtures/story';
import { familyIds } from '../fixtures/parents';
import { caregiverId } from '../fixtures/support';
import { code, ids, setup } from '../test-support';
const father = familyIds.father;
const seeded = () => createMock(setup().storage, story);

test.each(['pending', 'declined', undefined] as const)('медданные закрыты всем ролям при согласии %s', async consent => {
  const api = createMock(setup().storage, () => {
    const data = story(); data.patients.find(p => p.id === father)!.consent = consent;
    data.members.filter(m => m.patient_id === father).forEach(m => { m.access_open = true; });
    return data;
  });
  for (const [role, profile] of [['child', ids.child], ['child', familyIds.son], ['curator', ids.curator], ['parent', familyIds.fatherProfile]] as const) {
    await api.demoSignIn(role, profile);
    for (const read of [() => api.getMedical(father), () => api.getSupport(father), () => api.getCareSummary(father), () => api.getTask('father-visit')]) {
      await expect(read()).rejects.toEqual(code('access_closed'));
    }
    expect(await api.getHome(father)).toMatchObject({ access_closed: true, status: null, decisions: [], upcoming: null, events: [], hospital: null });
    expect((await api.getTasks(father, 'plan')).items).toEqual([]);
    await expect(api.requestService(father, 'specialist', 'Кардиолог', 'home')).rejects.toEqual(code('access_closed'));
  }
  await api.demoSignIn('child', caregiverId);
  await expect(api.getMedical(father)).rejects.toEqual(code('forbidden'));
  await expect(api.getCaregiverView(father)).rejects.toEqual(code('access_closed'));
});

test('карточка и очередь куратора не раскрывают медданные до согласия', async () => {
  const api = createMock(setup().storage, () => {
    const data = story(); data.notes.push({ ...data.notes[0], id: 'private-note', patient_id: father });
    data.audit_log.push({ id: 'private-audit', actor_id: ids.curator, patient_id: father, action: 'medical', object_id: 'father-visit', at: new Date().toISOString() });
    return data;
  }); await api.demoSignIn('curator');
  expect((await api.getQueue('all')).filter(t => t.patient_id === father)).toEqual([]);
  expect(await api.getCard(father)).toMatchObject({ tasks: [], notes: [], audit_log: [] });
  const visit = (await api.getCard(ids.patient)).tasks.find(t => t.kind === 'visit')!;
  await expect(api.saveTask({ ...visit, id: undefined, patient_id: father, kind: 'money', state: 'waiting_family', price_rub: 100 })).rejects.toEqual(code('access_closed'));
  await expect(api.saveTask({ ...visit, id: undefined, patient_id: father, state: 'waiting_family', price_rub: 100 })).rejects.toEqual(code('access_closed'));
  expect((await api.getQueue('waiting_family')).some(t => t.patient_id === father)).toBe(false);
});

test('даже сохранённый платный расход нельзя прочесть и согласовать до согласия', async () => {
  const api = createMock(setup().storage, () => {
    const data = story(); const money = data.tasks.find(t => t.kind === 'money')!;
    data.tasks.push({ ...money, id: 'closed-money', patient_id: father }); return data;
  });
  for (const [role, profile] of [['curator', ids.curator], ['child', familyIds.son], ['parent', familyIds.fatherProfile]] as const) {
    await api.demoSignIn(role, profile);
    await expect(api.getTask('closed-money')).rejects.toEqual(code('access_closed'));
    await expect(api.answerDecision('closed-money', { choice: 'agree' })).rejects.toEqual(code('access_closed'));
  }
  await api.demoSignIn('curator'); expect(await api.getQueue('waiting_family')).not.toContainEqual(expect.objectContaining({ id: 'closed-money' }));
});

test('административная заявка доступна куратору до согласия, медицинские данные — после', async () => {
  const api = seeded(); await api.demoSignIn('child', familyIds.son);
  const request = await api.requestFamilyCare(father); await api.inviteParent(father);
  await api.demoSignIn('curator');
  expect((await api.getCard(father)).tasks).toEqual([request]);
  await api.saveTask({ ...request, state: 'done', family_result: 'Условия обсудили' });
  await api.demoSignIn('parent', familyIds.fatherProfile); await api.respondInvitation(father, true);
  await api.demoSignIn('curator'); expect((await api.getMedical(father)).documents.length).toBeGreaterThan(0);
  expect((await api.getCard(father)).tasks.some(t => t.id === 'father-visit')).toBe(true);
  await api.demoSignIn('child', familyIds.son);
  const task = await api.requestService(father, 'specialist', 'Кардиолог', 'home');
  expect(task).toMatchObject({ patient_id: father, kind: 'money', state: 'waiting_family' });
  expect((await api.answerDecision(task.id, { choice: 'agree' })).state).toBe('in_progress');
});

test('новая фикстура и ключ состояния убирают старое платное согласование папы', () => {
  expect(story().tasks.some(t => t.patient_id === father && t.state === 'waiting_family' && (t.kind === 'money' || t.price_rub !== null))).toBe(false);
  expect(storageKey).toBe('ryadom.demo.v7');
});
