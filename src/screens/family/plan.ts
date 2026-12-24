import { Task } from '../../contract/types';
const monthKey = (iso: string, tz: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit' }).format(new Date(iso)).slice(0, 7);
export function planGroups(tasks: Task[], tz: string, now = Date.now()) {
  const active = tasks.filter(t => t.state !== 'cancelled');
  const key = monthKey(new Date(now).toISOString(), tz);
  return [active.filter(t => monthKey(t.target_at || t.due_at || t.reply_by || new Date(now).toISOString(), tz) === key), active.filter(t => monthKey(t.target_at || t.due_at || t.reply_by || new Date(now).toISOString(), tz) !== key)];
}
export function monthIn(iso = new Date().toISOString(), tz = 'Europe/Samara') {
  const n = Number(new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'numeric' }).format(new Date(iso)));
  return ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'][n - 1];
}
export const inCurrentMonth = (task: Task, tz: string) => !!task.done_at && monthKey(task.done_at, tz) === monthKey(new Date().toISOString(), tz);
export const taskBadge = (task: Task) => task.state === 'waiting_family' ? task.kind === 'date' ? 'Выбрать дату' : 'Ожидает согласования' : task.answer ? 'Согласовано' : 'Подтверждено';
