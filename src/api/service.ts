import { ServiceApi, specialists } from '../contract/service';
import { Data, Profile, Task } from '../contract/types';
import { audit, closed, fail, patient, uuid } from './core';
export function serviceActions(data: Data, user: Profile): ServiceApi {
  const access = (id: string) => {
    const p = patient(data, id, user); if (closed(data, id, user)) fail('access_closed'); return p;
  };
  return {
    async getService(id) {
      access(id);
      const record = data.service?.[id] || { expenses: [], reports: [] };
      return { ...record, requests: data.tasks.filter(t => t.patient_id === id && t.service_request && t.service_request !== 'family_care') };
    },
    async requestService(id, kind, specialist, format) {
      const p = access(id);
      if (!['specialist', 'tax', 'replacement', 'gift', 'watch'].includes(kind)) fail('invalid');
      if (user.role === 'curator') fail('forbidden');
      if (kind === 'tax' && !data.members.some(m => m.patient_id === id && m.profile_id === user.id && m.is_payer)) fail('forbidden');
      if (kind === 'specialist' && (!specialists.includes(specialist as typeof specialists[number]) || !['home', 'online'].includes(format || '') || specialist === 'Терапевт' && format !== 'online')) fail('invalid');
      const price = kind === 'specialist' ? specialist === 'Терапевт' ? null : format === 'home' ? 24780 : 9640 : null;
      const title = kind === 'specialist' ? `${specialist} · ${format === 'home' ? 'Выезд' : 'Онлайн'}` : { tax: 'Документы для налогового вычета', replacement: 'Запрос на замену врача', gift: 'Подписка в подарок · демо без оплаты', watch: 'Интерес к часам с кнопкой вызова' }[kind];
      const old = data.tasks.find(t => t.patient_id === id && t.service_request === kind && t.author_id === user.id && t.title === title && !['done', 'cancelled'].includes(t.state));
      if (old) return old;
      const task: Task = { patient_approved: kind === 'specialist' && user.role === 'parent', id: uuid(), patient_id: id, service_request: kind, kind: price === null ? 'other' : 'money', title,
        why: kind === 'specialist' ? price === null ? 'Терапевт онлайн включён в подписку. Время уточнит куратор.' : 'Требуется согласование плательщика. Это не оплата и не медицинское согласие.' : kind === 'watch' ? 'Обсуждается, пока недоступно. Записан только интерес, вызова нет.' : kind === 'gift' ? 'Демо-заявка на подарок: 50 000 ₽ в месяц за одного родителя. Получателя и его согласие уточнит куратор. Оплаты нет.' : 'Куратор уточнит детали заявки.',
        state: price === null ? 'new' : 'waiting_family', price_rub: price, cost_detail: price === null ? undefined : 'Цена из демо-тарифа',
        author_id: user.id, assignee_id: p.curator_id, family_visible: true, family_result: null, due_at: null, reply_by: null, options: null, answer: null, done_at: null };
      data.tasks.push(task); audit(data, user, id, 'service_request', task.id); return task;
    },
  };
}
