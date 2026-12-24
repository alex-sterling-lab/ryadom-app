import { Api, TaskInput } from '../contract/api';
import { Data, Id, Level, Profile } from '../contract/types';
import { administrative, audit, closed, fail, now, patient, requireCurator, uuid } from './core';
export function manage(data: Data, user: Profile) {
  const api: Pick<Api, 'setAccess' | 'requestDeletion' | 'saveTask' | 'setStatus' | 'addNote'> = {
    async setAccess(id: Id, memberId: Id, open: boolean, basis?: string) {
      patient(data, id, user); if (user.role === 'child') fail('forbidden');
      if (open && data.patients.find(p => p.id === id)?.consent !== 'accepted') fail('access_closed');
      const m = data.members.find(m => m.patient_id === id && m.profile_id === memberId) || fail('not_found');
      if (data.patients.find(p => p.id === id)?.profile_id === memberId) fail('forbidden');
      if (user.role === 'curator' && !basis?.trim()) fail('invalid');
      m.access_open = open; m.access_basis = user.role === 'curator' ? basis!.trim() : null; m.access_changed_by = user.id; m.access_changed_at = now();
      audit(data, user, id, 'set_access', memberId); return { ...m, access_basis: user.role === 'curator' ? m.access_basis : null };
    },
    async requestDeletion() {
      user.deletion_requested_at = now();
      const patients = data.patients.filter(p => user.role === 'curator' ? p.curator_id === user.id : data.members.some(m => m.patient_id === p.id && m.profile_id === user.id));
      for (const p of patients) {
        data.members.filter(m => m.patient_id === p.id).forEach(m => { m.access_open = false; m.access_changed_by = user.id; m.access_changed_at = now(); m.access_basis = null; });
        const id = uuid(); data.tasks.push({ id, patient_id: p.id, kind: 'other', title: 'Запрос на удаление данных', why: '', state: 'new', due_at: null, reply_by: null, assignee_id: p.curator_id, author_id: user.id, family_visible: false, family_result: null, price_rub: null, options: null, answer: null, done_at: null }); audit(data, user, p.id, 'request_deletion', id);
      }
    },
    async saveTask(input: TaskInput) {
      requireCurator(user); patient(data, input.patient_id, user);
      if ((input.family_visible && input.state === 'done' && !input.family_result?.trim()) || (input.family_result?.length || 0) > 300 || (input.price_rub !== null && (!Number.isInteger(input.price_rub) || input.price_rub < 0))) fail('invalid');
      const old = input.id ? data.tasks.find(t => t.id === input.id) || fail('not_found') : undefined;
      if (old && old.patient_id !== input.patient_id) fail('forbidden');
      if (old && ['money', 'date'].includes(old.kind) && ['waiting_family', 'cancelled'].includes(old.state) && input.state === 'done') fail('conflict');
      let task = { ...input, id: old?.id || uuid(), author_id: old?.author_id || user.id, done_at: input.state === 'done' ? input.done_at || now() : null };
      if (old?.service_request) task = { ...task, service_request: old.service_request, kind: old.kind, answer: old.answer, family_visible: old.service_request !== 'family_care', price_rub: old.price_rub };
      if (old?.service_request === 'specialist' && old.price_rub !== null && (old.state !== 'in_progress' || old.answer === null)) fail('conflict');
      if (closed(data, input.patient_id, user) && !(old && administrative(old) && administrative(task) && task.state !== 'waiting_family')) fail('access_closed');
      if (task.kind === 'question') {
        task = { ...task, question: input.state === 'done' ? { status: 'answered', author_name: user.name, author_gender: user.gender, answered_at: now(), preview: input.family_result! } : old?.question || { status: 'pending', reply_by: input.reply_by || new Date(Date.now() + 3_600_000).toISOString() } };
        if (task.question?.status === 'answered') task.reply_by = null;
      }
      if (old) Object.assign(old, task); else data.tasks.push(task);
      audit(data, user, input.patient_id, 'save_task', task.id); return task;
    },
    async setStatus(id: Id, level: Level, text: string) {
      requireCurator(user); patient(data, id, user); if (closed(data, id, user)) fail('access_closed'); if (!['ok', 'question', 'urgent'].includes(level) || !text.trim()) fail('invalid');
      const status = { id: uuid(), patient_id: id, level, text, author_id: user.id, created_at: now() }; data.statuses.push(status); audit(data, user, id, 'set_status', status.id); return status;
    },
    async addNote(id: Id, text: string, taskId?: Id) {
      requireCurator(user); patient(data, id, user); if (closed(data, id, user)) fail('access_closed'); if (!text.trim()) fail('invalid');
      if (taskId && !data.tasks.some(t => t.id === taskId && t.patient_id === id)) fail('not_found');
      const note = { id: uuid(), patient_id: id, task_id: taskId || null, author_id: user.id, text }; data.notes.push(note); audit(data, user, id, 'add_note', note.id); return note;
    },
  }; return api;
}
