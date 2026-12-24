import { Data, Task } from '../contract/types';
import { ids } from './family';
const sampleNames = ['Анна Сергеевна Белова', 'Павел Николаевич Серов', 'Ирина Львовна Мирная', 'Борис Петрович Лесной', 'Вера Ивановна Тихая', 'Лев Андреевич Кедров', 'Ольга Семёновна Речная', 'Сергей Львович Озеров', 'Тамара Ильинична Липова', 'Юрий Павлович Полевой'];
const visitId = '11000000-0000-4000-8000-000000000007';
/** Добавляем учебные семьи только к истории показа, включая сохранённый v7. */
export function upgradeCaseload(data: Data, now = Date.now()) {
  const mother = data.patients.find(p => p.id === ids.patient);
  const template = data.tasks.find(t => t.id === visitId);
  if (!mother || !template) return;
  for (const status of data.statuses) {
    if (['11000000-0000-4000-8000-000000000090', 'father-status'].includes(status.id) && Date.parse(status.created_at) > now) {
      status.created_at = new Date(Date.parse(status.created_at) - 86_400_000).toISOString();
    }
  }
  for (let i = 1; i <= 56; i++) {
    const id = `caseload-${i}`;
    const existing = data.patients.find(p => p.id === id);
    if (existing) { if (i <= 10 && existing.name.startsWith('Учебный пациент')) { existing.name = sampleNames[i - 1]; existing.city = ['Самара', 'Казань', 'Тула'][i % 3]; } continue; }
    data.patients.push({ ...mother, id, profile_id: null, name: i <= 10 ? sampleNames[i - 1] : `Учебный пациент ${String(i).padStart(2, '0')}`, city: ['Самара', 'Казань', 'Тула'][i % 3],
      relation_label: 'Пациент', consent: 'accepted', care_profile: i % 3 === 0 ? 'healthy' : 'chronic' });
    const due = new Date(now + (i % 3 === 0 ? -3_600_000 : i % 3 === 1 ? 600_000 : 172_800_000)).toISOString();
    const task: Task = { ...template, id: `${id}-task`, patient_id: id, title: i % 3 === 0 ? 'Уточнить результат визита' : i % 3 === 1 ? 'Плановый звонок семье' : 'Согласовать окно визита',
      kind: i % 3 === 2 ? 'date' : 'call', state: i % 3 === 2 ? 'waiting_family' : 'new',
      due_at: due, reply_by: due, preparation: undefined, why: 'Учебная семья · все данные вымышлены',
      options: i % 3 === 2 ? [due, new Date(Date.parse(due) + 86_400_000).toISOString()] : null };
    if (i === 56) { task.state = 'done'; task.done_at = new Date(now).toISOString(); task.family_result = 'Результат визита передан семье.'; }
    data.tasks.push(task);
  }
}
export function withCaseload(data: Data, now: number): Data { upgradeCaseload(data, now); return data; }
