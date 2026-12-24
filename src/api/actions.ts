import { Api } from '../contract/api';
import { Data, Id, Json, Profile, Task } from '../contract/types';
import { audit, closed, fail, getTask, now, patient, uuid } from './core';
export function actions(data: Data, user: Profile) {
  const api: Pick<Api, 'shareDoctorCard' | 'askQuestion' | 'sendMessage' | 'answerDecision'> = {
    async shareDoctorCard(id: Id) {
      const p = patient(data, id, user); if (user.role !== 'child') fail('forbidden');
      if (closed(data, id, user)) fail('access_closed');
      const text = `${p.name}, это ${p.doctor_name}, ваш личный врач-терапевт. Можно заранее передать вопросы через куратора. Мы рядом.`;
      data.shared_cards = { ...data.shared_cards, [id]: text }; audit(data, user, id, 'share_doctor_card', id); return text;
    },
    async askQuestion(id: Id, text: string, key: string) {
      patient(data, id, user); if (!text.trim() || !key.trim()) fail('invalid');
      const k = `${user.id}:question:${key}`; const old = data.keys[k];
      if (old) { const t = data.tasks.find(t => t.id === old.id) || fail('not_found'); if (t.patient_id !== id) fail('conflict'); return closed(data, id, user) ? { ...t, why: '', family_result: null, answer: null, options: null, price_rub: null, question: undefined, cost_detail: undefined, preparation: undefined, target_at: undefined } : t; }
      const task: Task = { question: { status: 'pending', reply_by: new Date(Date.now() + 3_600_000).toISOString() }, id: uuid(), patient_id: id, kind: 'question', title: text, why: '', state: 'new', due_at: null, reply_by: new Date(Date.now() + 3_600_000).toISOString(), assignee_id: data.patients.find(p => p.id === id)!.curator_id, author_id: user.id, family_visible: true, family_result: null, price_rub: null, options: null, answer: null, done_at: null };
      data.tasks.push(task); data.keys[k] = { type: 'question', id: task.id }; audit(data, user, id, 'ask_question', task.id); return task;
    },
    async sendMessage(id: Id, text: string, key: string) {
      const task = getTask(data, id, user); if (!text.trim() || !key.trim()) fail('invalid');
      const k = `${user.id}:message:${key}`; const old = data.keys[k];
      if (old) { const m = data.messages.find(m => m.id === old.id) || fail('not_found'); if (m.task_id !== id) fail('conflict'); return m; }
      const message = { id: uuid(), task_id: id, author_id: user.id, on_behalf_of: null, text, created_at: now() };
      data.messages.push(message);
      if (task.kind === 'question') {
        task.state = user.role === 'curator' ? 'in_progress' : 'new';
        task.reply_by = user.role === 'curator' ? null : new Date(Date.now() + 3_600_000).toISOString();
        task.question = user.role === 'curator' ? { status: 'answered', author_name: user.name, author_gender: user.gender, answered_at: message.created_at, preview: text }
          : { status: 'pending', reply_by: task.reply_by! };
      } data.keys[k] = { type: 'message', id: message.id }; audit(data, user, task.patient_id, 'send_message', id); return message;
    },
    async answerDecision(id: Id, answer: Json) {
      const t = getTask(data, id, user); if (!['money', 'date'].includes(t.kind)) fail('invalid');
      if (user.role === 'curator' || (t.kind === 'money' && (user.role !== 'child' || !data.members.find(m => m.patient_id === t.patient_id && m.profile_id === user.id)?.is_payer))) fail('forbidden');
      if (closed(data, t.patient_id, user)) fail('access_closed');
      if (t.answer !== null || t.state !== 'waiting_family') fail('conflict'); if (answer === null) fail('invalid');
      if (!answer || typeof answer !== 'object' || Array.isArray(answer)) return fail('invalid');
      const response = answer as { [key: string]: Json };
      if (!['agree', 'reject'].includes(String(response.choice)) || (response.choice === 'reject' && (typeof response.comment !== 'string' || !response.comment.trim()))) fail('invalid');
      if (response.choice === 'agree' && t.kind === 'date') {
        if (typeof response.selected !== 'string' || !Array.isArray(t.options) || !t.options.includes(response.selected) || Number.isNaN(Date.parse(response.selected))) fail('invalid');
        t.due_at = response.selected as string;
      }
      if (response.choice === 'agree' && t.kind === 'money' && t.price_rub === null) fail('invalid');
      t.answer = { ...response, actor_id: user.id, actor_name: user.name, at: now() }; t.state = response.choice === 'reject' ? 'cancelled' : 'in_progress'; audit(data, user, t.patient_id, 'answer_decision', id); return t;
    },
  }; return api;
}
