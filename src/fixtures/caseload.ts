import { Data, Task } from '../contract/types';
import { ids } from './family';
const first = ['Анна Петровна', 'Павел Николаевич', 'Ирина Львовна', 'Борис Петрович', 'Вера Ивановна', 'Лев Андреевич', 'Ольга Семёновна', 'Сергей Львович'];
const last = ['Соловьёва', 'Серов', 'Мирная', 'Лесной', 'Тихая', 'Кедров', 'Речная', 'Озеров'];
const female = ['Соловьёва', 'Мирная', 'Тихая', 'Речная', 'Липова', 'Белова', 'Громова'];
const male = ['Серов', 'Лесной', 'Кедров', 'Озеров', 'Полевой', 'Белов', 'Громов'];
const cities = ['Самара', 'Москва', 'Казань', 'Екатеринбург', 'Санкт-Петербург', 'Краснодар', 'Новосибирск'];
const titles = ['Передать анализы ведущему врачу', 'Контроль дневника давления', 'Координация местного терапевта', 'Перенести осмотр офтальмолога', 'Ответить на вопрос о перелёте', 'Плановый звонок семье', 'Проверить результаты обследования', 'Обновить план наблюдения'];
const visitId = '11000000-0000-4000-8000-000000000007';
/** Только исходная история показа. Сохранённые решения и новые задачи не сбрасываются. */
export function upgradeCaseload(data: Data, now = Date.now()) {
  const mother = data.patients.find(p => p.id === ids.patient);
  const template = data.tasks.find(t => t.id === visitId);
  if (!mother || !template) return;
  const migrate = !data.pitch_revision;
  for (const status of data.statuses) {
    if (['11000000-0000-4000-8000-000000000090', 'father-status'].includes(status.id) && Date.parse(status.created_at) > now) {
      status.created_at = new Date(Date.parse(status.created_at) - 86_400_000).toISOString();
    }
  }
  for (let i = 1; i <= 56; i++) {
    const id = `caseload-${i}`, n = (i - 1) % first.length, group = Math.floor((i - 1) / first.length);
    const name = `${first[n]} ${group === 0 ? last[n] : (n % 2 === 0 ? female : male)[(Math.floor(n / 2) + group) % 7]}`;
    const city = cities[(i - 1) % cities.length];
    const existing = data.patients.find(p => p.id === id);
    if (existing) { existing.name = name; existing.city = city; }
    else data.patients.push({ ...mother, id, profile_id: null, name, city, relation_label: 'Пациент', consent: 'accepted', care_profile: i % 3 === 0 ? 'healthy' : 'chronic' });
    const old = data.tasks.find(t => t.id === `${id}-task`);
    if (old && !migrate) continue;
    // Восемь дел + четыре задачи основной семьи. Остальные пациенты под наблюдением.
    if (i > 8) { if (old && !['done', 'cancelled'].includes(old.state) && !old.answer) { old.state = 'cancelled'; old.done_at = null; old.family_visible = false; } continue; }
    if (old && (old.answer || ['done', 'cancelled'].includes(old.state))) continue;
    const end = new Date(now + 4 * 3600000); end.setUTCHours(19, 0, 0, 0);
    const due = new Date(i === 1 ? now - 12 * 60000 : i <= 3 ? now + (i === 2 ? 10 : 14) * 60000 : i === 4 ? now + 2 * 86400000 : i === 8 ? now + 86400000 : end.getTime()).toISOString();
    const task: Task = { ...template, id: `${id}-task`, patient_id: id, title: titles[i - 1], kind: i === 4 ? 'date' : 'call', state: i === 4 ? 'waiting_family' : 'new',
      due_at: due, reply_by: due, family_visible: false, preparation: undefined, why: 'Куратор организует следующий шаг и сообщит семье результат.',
      options: i === 4 ? [due, new Date(Date.parse(due) + 86400000).toISOString()] : null };
    if (old) Object.assign(old, task); else data.tasks.push(task);
  }
  data.pitch_revision = 1;
}
export function withCaseload(data: Data, now: number): Data { upgradeCaseload(data, now); return data; }
