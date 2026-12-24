import { Payment } from '../contract/finance';
import { Data, Id, Profile, Task } from '../contract/types';
import { fail, patient } from './core';
export const isPayer = (data: Data, id: Id, user: Profile) => user.role === 'child' && !user.access_scope &&
  data.members.some(m => m.patient_id === id && m.profile_id === user.id && m.is_payer);
export function financePatient(data: Data, id: Id, user: Profile) {
  const p = patient(data, id, user);
  if (p.consent !== 'accepted' || user.deletion_requested_at ||
    data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at) fail('access_closed');
  return p;
}
export function billingEligible(data: Data, task: Task, user: Profile) {
  const p = data.patients.find(p => p.id === task.patient_id);
  return isPayer(data, task.patient_id, user) && p?.consent === 'accepted' && !user.deletion_requested_at &&
    !data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at && task.family_visible &&
    task.kind === 'money' && task.patient_approved === true && Number.isInteger(task.price_rub) && task.price_rub! >= 0;
}
export function paymentView(data: Data, task: Task): Payment {
  const answer = task.answer && typeof task.answer === 'object' && !Array.isArray(task.answer) ? task.answer : null;
  const actor = answer && data.profiles.find(p => p.id === answer.actor_id);
  const decision = actor && answer && ['agree', 'reject'].includes(String(answer.choice)) && typeof answer.at === 'string'
    ? { choice: answer.choice as 'agree' | 'reject', actor_name: actor.name, at: answer.at } : null;
  return { id: task.id, patient_id: task.patient_id, title: 'Оплата согласованной с пациентом программы', amount_rub: task.price_rub!, state: task.state, decision };
}
export const payments = (data: Data, id: Id, user: Profile) => data.tasks.filter(t => t.patient_id === id && billingEligible(data, t, user)).map(t => paymentView(data, t));
