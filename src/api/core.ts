import { ApiError } from '../contract/api';
import { Data, Id, Profile, Task } from '../contract/types';
export const fail = (code: ApiError['code']): never => { throw new ApiError(code); };
export const now = () => new Date().toISOString();
export const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
export function actor(data: Data, id: Id | null): Profile { return data.profiles.find(p => p.id === id) || fail('unauthorized'); }
export function patient(data: Data, id: Id, user: Profile) {
  if (user.access_scope === 'caregiver') fail('forbidden');
  const p = data.patients.find(x => x.id === id) || fail('not_found');
  if (user.role === 'parent' && p.profile_id !== user.id) fail('forbidden');
  if (user.role === 'curator' ? p.curator_id !== user.id : !data.members.some(m => m.patient_id === id && m.profile_id === user.id)) fail('forbidden');
  return p;
}
export function closed(data: Data, patientId: Id, user: Profile) {
  const consent = data.patients.find(p => p.id === patientId)?.consent;
  const member = data.members.find(m => m.patient_id === patientId && m.profile_id === user.id);
  return consent !== 'accepted' || (user.role === 'child' && !member?.access_open);
}
export const administrative = (t: Task) => t.service_request === 'family_care' && t.kind === 'other' && t.price_rub === null;
export function requireCurator(user: Profile) { if (user.role !== 'curator') fail('forbidden'); }
export function getTask(data: Data, id: Id, user: Profile) {
  const t = data.tasks.find(x => x.id === id) || fail('not_found');
  patient(data, t.patient_id, user);
  if (user.role !== 'curator' && !t.family_visible && !(t.kind === 'question' && t.author_id === user.id)) fail('forbidden');
  if (closed(data, t.patient_id, user) && !(t.kind === 'question' && t.author_id === user.id) && !(user.role === 'curator' && administrative(t))) fail('access_closed');
  return t;
}
export function visible(data: Data, p: Id, user: Profile): Task[] {
  const tasks = data.tasks.filter(t => t.patient_id === p);
  if (user.role === 'curator') return closed(data, p, user) ? tasks.filter(administrative) : tasks;
  if (closed(data, p, user)) return tasks.filter(t => t.kind === 'question' && t.author_id === user.id);
  return tasks.filter(t => t.family_visible || (t.kind === 'question' && t.author_id === user.id));
}
export function audit(data: Data, user: Profile, patientId: Id, action: string, objectId: Id) {
  data.audit_log.push({ id: uuid(), actor_id: user.id, patient_id: patientId, action, object_id: objectId, at: now() });
}
export function clean<T>(obj: T): T { return JSON.parse(JSON.stringify(obj)) as T; }
