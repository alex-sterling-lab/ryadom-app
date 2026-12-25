import { FinanceApi } from '../contract/finance';
import { Data, Profile, Task } from '../contract/types';
import { financeSeed } from '../fixtures/finance';
import { audit, fail, now, uuid } from './core';
import { billingEligible, financePatient, isPayer, payments, paymentView } from './billing';
export function financeActions(data: Data, user: Profile): Pick<FinanceApi, 'getFinance' | 'getPayment' | 'answerPayment' | 'setSubscription' | 'requestFamilyQuote'> {
  const payer = (id: string) => {
    financePatient(data, id, user); if (!isPayer(data, id, user)) fail('forbidden');
  };
  const record = (id: string) => { data.finance ||= {}; return data.finance[id] ||= financeSeed(); };
  const payment = (id: string) => {
    const task = data.tasks.find(t => t.id === id) || fail('not_found');
    payer(task.patient_id); if (!billingEligible(data, task, user)) fail('access_closed'); return task;
  };
  return {
    async getFinance(id) {
      const p = financePatient(data, id, user);
      if (user.role === 'child' && !isPayer(data, id, user)) fail('forbidden');
      const expenses = (data.service?.[id]?.expenses || []).map(e => ({ id: e.id, date: e.date, title: 'Расход по договору', rub: e.rub }));
      const approved = data.tasks.filter(t => t.patient_id === id && t.family_visible && t.kind === 'money' &&
        ['in_progress', 'done'].includes(t.state) && t.answer && typeof t.answer === 'object' && !Array.isArray(t.answer) && t.answer.choice === 'agree');
      return { ...record(id), base_rub: p.subscription_rub || 50000, family_rate_rub: 35000,
        approved_extra_rub: approved.reduce((sum, t) => sum + (t.price_rub || 0), 0), payments: payments(data, id, user), expenses };
    },
    async getPayment(id) { return paymentView(data, payment(id)); },
    async answerPayment(id, choice, comment) {
      const task = payment(id);
      if (task.state !== 'waiting_family' || task.answer !== null) fail('conflict');
      if (!['agree', 'reject'].includes(choice) || (choice === 'reject' && (typeof comment !== 'string' || !comment.trim()))) fail('invalid');
      task.answer = { choice, actor_id: user.id, actor_name: user.name, at: now(), ...(choice === 'reject' ? { comment: comment!.trim() } : {}) };
      task.state = choice === 'agree' ? 'in_progress' : 'cancelled';
      audit(data, user, task.patient_id, 'answer_payment', id); return paymentView(data, task);
    },
    async setSubscription(id, plan) {
      payer(id); if (!['care', 'urgent'].includes(plan)) fail('invalid');
      record(id).subscription = plan; audit(data, user, id, 'set_subscription', id); return plan;
    },
    async requestFamilyQuote(id, count) {
      payer(id); if (!Number.isInteger(count) || count < 1 || count > 3) fail('invalid');
      const p = financePatient(data, id, user); const r = record(id); r.family_count = count;
      const old = data.tasks.find(t => t.patient_id === id && t.author_id === user.id && t.service_request === 'family_quote' && !['done', 'cancelled'].includes(t.state));
      const task: Task = { id: old?.id || uuid(), patient_id: id, service_request: 'family_quote', kind: 'other',
        title: `Расчёт семейной подписки · ещё ${count} чел.`, why: `Дополнительно +${count * 35000} ₽/мес. Обсудить договор и согласие каждого участника; подключения и оплаты нет.`,
        state: 'new', price_rub: null, due_at: null, reply_by: null, assignee_id: p.curator_id, author_id: user.id,
        family_visible: false, family_result: null, options: null, answer: null, done_at: null };
      if (old) Object.assign(old, task); else data.tasks.push(task);
      audit(data, user, id, 'request_family_quote', task.id); return count;
    },
  };
}
