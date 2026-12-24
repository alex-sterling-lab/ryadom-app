import { FinanceApi, RightsRecord } from '../contract/finance';
import { Data, Profile, Task } from '../contract/types';
import { rightsSeed } from '../fixtures/finance';
import { audit, closed, fail, now, uuid } from './core';
import { financePatient } from './billing';
export function rightsActions(data: Data, user: Profile): Pick<FinanceApi, 'getRights' | 'requestCopies'> {
  const access = (id: string) => {
    const p = financePatient(data, id, user); if (closed(data, id, user)) fail('access_closed'); return p;
  };
  const copies = (id: string): RightsRecord['copies'] => {
    const task = data.tasks.filter(t => t.patient_id === id && t.service_request === 'copies' && t.author_id === user.id).slice(-1)[0];
    return task ? { id: task.id, state: task.state, created_at: data.audit_log.find(a => a.action === 'request_copies' && a.object_id === task.id)?.at || '' } : null;
  };
  return {
    async getRights(id) {
      access(id); data.rights ||= {}; const documents = data.rights[id] ||= rightsSeed();
      const views = data.audit_log.filter(a => a.patient_id === id && ['get_medical', 'get_card'].includes(a.action))
        .map(a => ({ name: data.profiles.find(p => p.id === a.actor_id)?.name || 'Участник команды', at: a.at })).reverse();
      const launch = data.launch?.[id];
      const allDocuments = launch?.consent_at ? [...documents, { id: 'launch-consent', title: 'Базовое согласие на сопровождение (демо)', signed_at: launch.consent_at, confirmation: 'Подтверждено родителем в демо' }] : documents;
      return { documents: allDocuments, views, copies: copies(id) };
    },
    async requestCopies(id) {
      const p = access(id); if (user.role === 'curator') fail('forbidden');
      const old = copies(id); if (old && !['done', 'cancelled'].includes(old.state)) return old;
      const task: Task = { id: uuid(), patient_id: id, kind: 'other', service_request: 'copies', title: 'Запрос официальных копий документов',
        why: 'Уточнить состав и безопасный способ выдачи. Не отправлять медицинские документы при закрытом доступе.',
        state: 'new', price_rub: null, author_id: user.id, assignee_id: p.curator_id, family_visible: false,
        family_result: null, due_at: null, reply_by: null, options: null, answer: null, done_at: null };
      data.tasks.push(task); audit(data, user, id, 'request_copies', task.id); return copies(id);
    },
  };
}
