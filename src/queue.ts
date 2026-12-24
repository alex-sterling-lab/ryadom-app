import { QueueFilter } from './contract/api';
import { Patient, Task } from './contract/types';
export const deadline = (task: Task) => task.reply_by || task.due_at;
export const activeTask = (task: Task) => !['done', 'cancelled'].includes(task.state) && task.question?.status !== 'answered';
export function queueMatches(task: Task, filter: QueueFilter, patients: Patient[], now = Date.now()) {
  if (!activeTask(task)) return false;
  if (filter === 'all') return true;
  if (filter === 'waiting_family') return task.state === 'waiting_family';
  const at = deadline(task); if (!at) return false;
  if (filter === 'soon') return Date.parse(at) >= now && Date.parse(at) - now < 900000;
  if (filter === 'overdue') return Date.parse(at) < now;
  const tz = patients.find(p => p.id === task.patient_id)?.tz || 'UTC';
  const day = (date: Date) => new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
  return day(new Date(at)) === day(new Date(now));
}
export function sla(task: Task, now = Date.now()) {
  const at = deadline(task); if (!at) return 'Срок не задан';
  const delta = Date.parse(at) - now;
  const absolute = Math.ceil(Math.abs(delta) / 60000);
  const duration = absolute < 60 ? `${absolute} мин` : absolute < 1440 ? `${Math.floor(absolute / 60)} ч ${absolute % 60} мин` : `${Math.floor(absolute / 1440)} дн ${Math.floor(absolute % 1440 / 60)} ч`;
  return delta < 0 ? `SLA: просрочено на ${duration}` : delta === 0 ? 'SLA: срок сейчас' : `SLA: осталось ${duration}`;
}
export function queueGroup(task: Task) {
  if (task.state === 'waiting_family') return 'Ждут ответа семьи';
  if (task.kind === 'question') return 'Вопросы от близких';
  if (task.care_request) return 'Отчёты сиделки';
  if (task.service_request) return 'Сервисные заявки';
  if (task.medical_request) return 'Медицинские заявки';
  return 'События и задачи';
}
