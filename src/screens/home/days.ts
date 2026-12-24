import { Home } from '../../contract/api';
import { Status, Task } from '../../contract/types';
import { capital, dayDiff, dayName, daysAgo, fullDay, isStale, moment, railDay } from '../../dates';
import { levels, t } from '../../strings';
import { Tone } from '../../theme';

/** День на ленте и письмо, которое он открывает. */
export interface Day {
  key: string; day: string; label: string; name: string; when: 'past' | 'today' | 'next';
  mark: string | null; text: string; /** Подпись: жирное начало и продолжение. */ sign: [string, string];
  /** Дополнительные записи этого же дня под письмом. */ more: { title: string; text: string }[];
  visit?: Task;
}

/** Тон, вывод и подпись статуса. Старше 14 дней — «Обновлено N дней назад», но срочное не стареет. */
export function describeStatus(status: Status | null, author: string, tz: string): { tone: Tone; mark: string | null; text: string; sign: [string, string] } {
  if (!status) return { tone: 'ok', mark: null, text: t.noStatus, sign: ['', ''] };
  if (isStale(status.created_at, tz) && status.level !== 'urgent') {
    return { tone: 'stale', mark: `${t.updated} ${daysAgo(-dayDiff(status.created_at, tz))}.`, text: status.text, sign: ['', t.staleHint] };
  }
  return { tone: status.level, mark: `${levels[status.level]}.`, text: status.text, sign: [author, `, ${t.curator.toLowerCase()}, ${moment(status.created_at, tz)}`] };
}

/** Прошлые события, сегодня и ближайшее будущее — слева направо. */
export function buildDays(home: Home, tz: string, now = Date.now()): Day[] {
  const today = new Date(now).toISOString();
  const { mark, text, sign } = describeStatus(home.status, home.contacts.curator.name, tz);
  const cell = (iso: string) => { const d = railDay(iso, tz); return { key: String(d.index), day: d.day, label: d.week, name: capital(fullDay(iso, tz)) }; };
  const current: Day = { ...cell(today), when: 'today', name: `Сегодня, ${fullDay(today, tz)}`, mark, text, sign, more: [] };

  const past = new Map<string, Day>();
  for (const task of [...home.events].reverse()) {
    const at = task.done_at || today, result = task.family_result || '';
    if (dayDiff(at, tz, now) >= 0) { current.more.push({ title: task.title, text: result }); continue; }
    const same = past.get(cell(at).key);
    if (same) same.more.push({ title: task.title, text: result });
    else past.set(cell(at).key, { ...cell(at), when: 'past', mark: null, text: result, sign: [task.title, `, ${dayName(at, tz, now)}`], more: [] });
  }
  return [...past.values(), current, ...upcoming(home.upcoming, current)];

  function upcoming(task: Task | null, into: Day): Day[] {
    if (!task?.due_at) return [];
    const diff = dayDiff(task.due_at, tz, now), when = capital(moment(task.due_at, tz, now));
    if (task.due_at < today) { into.more.push({ title: task.title, text: t.overdue }); into.visit = task; }
    else if (diff === 0) { into.more.push({ title: when, text: task.title }); into.visit = task; }
    else return [{ ...cell(task.due_at), ...(diff === 1 && { label: 'завтра' }), when: 'next', mark: `${when}.`, text: task.title, sign: ['', capital(fullDay(task.due_at, tz))], more: [], visit: task }];
    return [];
  }
}
