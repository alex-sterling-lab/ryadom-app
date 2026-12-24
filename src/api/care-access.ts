import { CareDay } from '../contract/support';
import { Data, Profile } from '../contract/types';
import { fail } from './core';

export function caregiverAccess(data: Data, user: Profile, id: string) {
  const p = data.patients.find(p => p.id === id) || fail('not_found');
  const record = data.support?.[id];
  if (user.access_scope !== 'caregiver' || record?.caregiver.profile_id !== user.id) return fail('forbidden');
  if (!p.profile_id || !record.caregiver.access_open || record.caregiver.consented_by !== p.profile_id || p.consent !== 'accepted' || user.deletion_requested_at || data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at) return fail('access_closed');
  return { p, record };
}
export function careDay(date: string): CareDay {
  return { date, medicines: [
    { id: 'morning', time: '08:00 · утро', name: 'Демо-препарат А', dose: '5 мг · 1 таблетка', done: false },
    { id: 'day', time: '14:00 · день', name: 'Демо-препарат Б', dose: '10 мг · 1 таблетка', done: false },
    { id: 'evening', time: '20:00 · вечер', name: 'Демо-препарат А', dose: '5 мг · 1 таблетка', done: false },
  ], readings: [], reports: [] };
}
export function ensureCareDay(data: Data, id: string) {
  const p = data.patients.find(p => p.id === id) || fail('not_found');
  const record = data.support?.[id] || fail('not_found');
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: p.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (record.day?.date !== date) record.day = careDay(date);
  return record.day!;
}
