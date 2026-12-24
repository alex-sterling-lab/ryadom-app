import { family } from '../fixtures/family';
import { ids, opened, setup } from '../test-support';

test('результат закрытой задачи виден дочери в событиях', async () => {
  const { api } = setup();
  await api.demoSignIn('curator');
  const task = family().tasks[0];
  await api.saveTask({ ...task, state: 'done', family_visible: true, family_result: 'Врач осмотрел маму' });
  await opened(api); await api.demoSignIn('child');
  expect((await api.getHome(ids.patient)).events).toEqual(expect.arrayContaining([expect.objectContaining({ id: task.id, family_result: 'Врач осмотрел маму' })]));
});
test('внутренняя заметка недоступна дочери', async () => {
  const { api } = setup(); await api.demoSignIn('curator');
  await api.addNote(ids.patient, 'Внутренняя заметка');
  await opened(api); await api.demoSignIn('child');
  await expect(api.getCard(ids.patient)).rejects.toMatchObject({ code: 'forbidden' });
  expect(JSON.stringify(await api.getHome(ids.patient))).not.toContain('Внутренняя заметка');
});
