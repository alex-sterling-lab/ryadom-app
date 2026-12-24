import { Notifications, PreferencesApi } from '../contract/preferences';
import { Data, Profile, Task } from '../contract/types';
import { audit, closed, fail, getTask } from './core';
export const defaultNotifications = (): Notifications => ({
  visit: { telegram: false, whatsapp: false, push: false },
  approval: { telegram: false, whatsapp: false, push: false },
  report: { telegram: false, whatsapp: false, push: false },
});
const slotsFor = (task: Task) => {
  const day = 86_400_000, at = Date.parse(task.due_at!);
  const offset = Math.max(1, Math.floor((Date.now() - at) / day) + 1);
  return [offset, offset + 1].map(n => new Date(at + n * day).toISOString());
};
export function preferences(data: Data, user: Profile): PreferencesApi {
  const child = () => { if (user.role !== 'child' || user.access_scope || user.deletion_requested_at) fail('forbidden'); };
  const visit = (id: string) => {
    const task = getTask(data, id, user);
    if (closed(data, task.patient_id, user)) fail('access_closed');
    if (!['visit', 'checkup', 'date'].includes(task.kind) || !task.due_at || !Number.isFinite(Date.parse(task.due_at)) ||
      !['new', 'in_progress'].includes(task.state) || (task.price_rub !== null && task.price_rub > 0 && !task.answer)) fail('invalid');
    return task;
  };
  return {
    async getNotifications() { child(); return data.notifications?.[user.id] || defaultNotifications(); },
    async setNotification(event, channel, enabled) {
      child();
      if (!['visit', 'approval', 'report'].includes(event) || !['telegram', 'whatsapp', 'push'].includes(channel) || typeof enabled !== 'boolean') fail('invalid');
      data.notifications ||= {}; const value = data.notifications[user.id] ||= defaultNotifications();
      value[event][channel] = enabled; return value;
    },
    async getVisitSlots(id) { return slotsFor(visit(id)); },
    async rescheduleVisit(id, slot, previous) {
      const task = visit(id); if (task.due_at !== previous) fail('conflict');
      if (!slotsFor(task).includes(slot)) fail('invalid');
      task.due_at = slot; audit(data, user, task.patient_id, 'reschedule_visit', id); return task;
    },
  };
}
