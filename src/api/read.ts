import { queueMatches } from '../queue';
import { payments } from './billing';
import { Api, QueueFilter, View } from '../contract/api';
import { Data, Id, Profile } from '../contract/types';
import { audit, closed, fail, getTask, patient, requireCurator, visible } from './core';
export function reads(data: Data, user: Profile) {
  const api: Pick<Api, 'me' | 'getHome' | 'getCareSummary' | 'getTasks' | 'getTask' | 'getAccess' | 'getQueue' | 'getCard'> = {
    async me() { return { profile: user, role: user.role, parents: data.patients.filter(p => user.access_scope === 'caregiver' ? !!p.profile_id && data.support?.[p.id]?.caregiver.profile_id === user.id && data.support[p.id].caregiver.access_open && data.support[p.id].caregiver.consented_by === p.profile_id && p.consent === 'accepted' && !user.deletion_requested_at && !data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at : user.role === 'parent' ? p.profile_id === user.id : user.role === 'curator' ? p.curator_id === user.id : data.members.some(m => m.patient_id === p.id && m.profile_id === user.id)).map(p => user.access_scope === 'caregiver' ? { id: p.id, name: p.name, tz: p.tz, relation_label: 'Подопечный', city: '', curator_id: '', doctor_name: '', doctor_phone: '' } : closed(data, p.id, user) ? { ...p, care_profile: undefined } : p) }; },
    async getHome(id: Id) {
      const p = patient(data, id, user); const isClosed = closed(data, id, user);
      const tasks = isClosed ? [] : visible(data, id, user);
      const curator = data.profiles.find(x => x.id === p.curator_id) || fail('not_found');
      return { shift_report: isClosed ? null : data.support?.[id]?.day?.reports.slice(-1)[0] || null, caregiver: isClosed ? null : data.support?.[id]?.caregiver || null, care_profile: isClosed ? undefined : p.care_profile || 'chronic', payments: isClosed ? payments(data, id, user).filter(t => t.state === 'waiting_family') : [], hospital: !isClosed && data.support?.[id]?.hospital.active ? data.support[id].hospital : null, family_request: data.tasks.filter(t => t.patient_id === id && t.author_id === user.id && t.service_request === 'family_care').slice(-1)[0] || null, shared_doctor_card: isClosed ? null : data.shared_cards?.[id] || null, access_closed: isClosed, status: isClosed ? null : data.statuses.filter(s => s.patient_id === id).slice(-1)[0] || null,
        decisions: tasks.filter(t => ['money', 'date'].includes(t.kind) && t.state === 'waiting_family'),
        events: tasks.filter(t => t.state === 'done' && t.family_result).sort((a, b) => (b.done_at || '').localeCompare(a.done_at || '')).slice(0, 10),
        upcoming: tasks.filter(t => (data.demo_scenario !== 'onboarding' || t.id.startsWith('launch-')) && t.due_at && ['visit', 'checkup', 'date', 'money'].includes(t.kind) && !['done', 'cancelled', 'waiting_family'].includes(t.state)).sort((a, b) => a.due_at!.localeCompare(b.due_at!))[0] || null,
        contacts: { curator, doctor_name: p.doctor_name, doctor_phone: p.doctor_phone, dispatcher_phone: '+7 (000) 000-00-06', doctor: { name: p.doctor_name, role: 'Ведущий врач · Москва', experience: 'Стаж 14 лет', education: 'Сведения об образовании предоставит куратор', hours: 'Часы связи уточнит куратор', phone: p.doctor_phone }, local_doctor: { name: 'Елена Павловна Соколова', role: 'Местный терапевт · Самара', experience: 'Выезды на дом · стаж 22 года', education: 'Сведения об образовании предоставит куратор', hours: 'Визиты организует куратор', phone: '+7 (000) 000-00-10' } } };
    },
    async getCareSummary(id: Id) {
      patient(data, id, user); if (closed(data, id, user)) fail('access_closed');
      return { completed: visible(data, id, user).filter(t => t.state === 'done' && t.family_result), risks: data.care?.[id]?.risks || [] };
    },
    async getTasks(id: Id, view: View, cursor?: string) {
      patient(data, id, user);
      if (!['plan', 'feed', 'questions'].includes(view)) fail('invalid');
      const offset = cursor === undefined ? 0 : Number(cursor);
      if (!Number.isInteger(offset) || offset < 0 || (cursor !== undefined && String(offset) !== cursor)) fail('invalid');
      const items = visible(data, id, user).filter(t => (!closed(data, id, user) || view === 'questions') && ( view === 'plan' ? t.state !== 'done' && t.kind !== 'question' : view === 'feed' ? t.state === 'done' && !!t.family_result : t.kind === 'question'));
      if (view === 'questions') items.sort((a, b) => data.tasks.indexOf(b) - data.tasks.indexOf(a));
      const page = items.slice(offset, offset + 20).map(t => closed(data, id, user) ? { ...t, why: '', family_result: null, answer: null, options: null, price_rub: null, question: undefined, cost_detail: undefined, preparation: undefined, target_at: undefined } : t);
      return { items: page, nextCursor: offset + 20 < items.length ? String(offset + 20) : null };
    },
    async getTask(id: Id) { const task = getTask(data, id, user); return { task: closed(data, task.patient_id, user) ? { ...task, why: '', family_result: null, answer: null, options: null, price_rub: null, question: undefined, cost_detail: undefined, preparation: undefined, target_at: undefined } : task, messages: closed(data, task.patient_id, user) ? data.messages.filter(m => m.task_id === id && m.author_id === user.id) : data.messages.filter(m => m.task_id === id) }; },
    async getAccess(id: Id) { patient(data, id, user); return data.members.filter(m => m.patient_id === id).map(m => ({ ...m, gender: data.profiles.find(p => p.id === m.profile_id)?.gender, relation_label: data.profiles.find(p => p.id === m.profile_id)?.relation_label, access_basis: user.role === 'curator' ? m.access_basis : null, name: data.profiles.find(p => p.id === m.profile_id)?.name || '', phone: data.profiles.find(p => p.id === m.profile_id)?.phone || '' })); },
    async getQueue(filter: QueueFilter) {
      requireCurator(user); if (!['all', 'overdue', 'today', 'waiting_family', 'soon'].includes(filter)) fail('invalid');
      return data.patients.filter(p => p.curator_id === user.id).flatMap(p => visible(data, p.id, user)).filter(t => filter === 'all' || queueMatches(t, filter, data.patients));
    },
    async getCard(id: Id) { requireCurator(user); const p = patient(data, id, user); const locked = closed(data, id, user); audit(data, user, id, 'get_card', id); return { patient: locked ? { ...p, care_profile: undefined } : p, tasks: visible(data, id, user), notes: locked ? [] : data.notes.filter(n => n.patient_id === id), audit_log: locked ? [] : data.audit_log.filter(a => a.patient_id === id) }; },
  }; return api;
}
