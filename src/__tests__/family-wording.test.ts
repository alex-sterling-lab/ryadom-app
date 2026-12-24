import { relation, t } from '../strings';
import { questionView } from '../screens/family/question';
import { story } from '../fixtures/story';
import { familyIds } from '../fixtures/parents';
import { ids } from '../test-support';
test('родство для обоих полов и поколений', () => {
  for (const [label, ins] of [['Мама', 'мамой'], ['Папа', 'папой'], ['Бабушка', 'бабушкой'], ['Дедушка', 'дедушкой']]) {
    expect(t.how(label)).toBe(`Как ${label.toLowerCase()}`);
    expect(t.near(label)).toBe(`Кто рядом с ${ins}`);
  }
  expect(relation('Папа').pastOpen).toBe('не открыл');
});
test('у папы нет текстов о маме, у сына собственные пол и родство', () => {
  const data = story();
  const father = data.patients.find(p => p.id === familyIds.father)!;
  expect(father.gender).toBe('male');
  const texts = [data.statuses.filter(t => t.patient_id === father.id), data.tasks.filter(t => t.patient_id === father.id), data.service?.[father.id]];
  expect(JSON.stringify(texts).toLowerCase()).not.toMatch(/мама|маму|маме|мамой|дочь|дочери|\bона\b/);
  expect(data.profiles.find(p => p.id === familyIds.son)).toMatchObject({ gender: 'male', relation_label: 'сын' });
  expect(data.profiles.find(p => p.id === ids.child)).toMatchObject({ gender: 'female', relation_label: 'дочь' });
});
test('ответ подписан по полу автора, при неизвестном поле — нейтрально', () => {
  const task = story().tasks.find(t => t.question?.status === 'answered')!;
  for (const [gender, prefix] of [['male', 'Ответил'], ['female', 'Ответила'], [undefined, 'Ответ от']] as const) {
    const view = questionView({ ...task, question: { status: 'answered', author_name: 'Демо', author_gender: gender, answered_at: new Date().toISOString(), preview: 'Ответ' } }, 'UTC');
    expect(view.meta).toMatch(new RegExp(`^${prefix} Демо`));
  }
});
