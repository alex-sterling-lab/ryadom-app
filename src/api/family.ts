import { Api } from '../contract/api';
import { Data, Profile, Task } from '../contract/types';
import { audit, fail, now, patient, uuid } from './core';
export function familyActions(data: Data, user: Profile): Pick<Api, 'inviteParent' | 'respondInvitation' | 'requestFamilyCare'> {
  return {
    async inviteParent(id) {
      const p = patient(data, id, user); if (user.role !== 'child') fail('forbidden');
      if (p.consent === 'accepted') fail('conflict');
      if (p.invitation?.status === 'sent') return p;
      p.consent = 'pending'; p.invitation = { sender_id: user.id, status: 'sent' };
      data.members.filter(m => m.patient_id === id && m.profile_id !== p.profile_id).forEach(m => { m.access_open = false; });
      audit(data, user, id, 'invite_parent', id); return p;
    },
    async respondInvitation(id, accept) {
      const p = patient(data, id, user);
      if (user.role !== 'parent' || p.profile_id !== user.id) fail('forbidden');
      if (typeof accept !== 'boolean') fail('invalid');
      const invitation = p.invitation || fail('conflict');
      if (invitation.status !== 'sent') fail('conflict');
      p.consent = accept ? 'accepted' : 'declined'; invitation.status = accept ? 'accepted' : 'declined';
      const sender = invitation.sender_id;
      for (const m of data.members.filter(m => m.patient_id === id && m.profile_id !== user.id)) {
        m.access_open = accept && m.profile_id === sender; m.access_changed_by = user.id;
        m.access_changed_at = now(); m.access_basis = null;
      }
      audit(data, user, id, accept ? 'accept_invitation' : 'decline_invitation', id); return p;
    },
    async requestFamilyCare(id) {
      const p = patient(data, id, user); if (user.role !== 'child') fail('forbidden');
      const old = data.tasks.find(t => t.patient_id === id && t.author_id === user.id && t.service_request === 'family_care' && !['done', 'cancelled'].includes(t.state));
      if (old) return old;
      const task: Task = { service_request: 'family_care', id: uuid(), patient_id: id, kind: 'other', title: 'Подключить себя и своих детей', why: 'Обсудить с куратором состав семьи и условия подключения. Цена не определена.', state: 'new', due_at: null, reply_by: null, assignee_id: p.curator_id, author_id: user.id, family_visible: false, family_result: null, price_rub: null, options: null, answer: null, done_at: null };
      data.tasks.push(task); audit(data, user, id, 'request_family_care', task.id); return task;
    },
  };
}
