import { Launch, OnboardingApi } from '../contract/onboarding';
import { Data, Profile } from '../contract/types';
import { audit, closed, fail, now, patient } from './core';
export function launchSeed(): Launch {
  const at = (days: number, hour: number) => { const date = new Date(Date.now() + days * 86400000); date.setUTCHours(hour - 4, 0, 0, 0); return date.toISOString(); };
  return { slots: [at(1, 10), at(1, 15), at(2, 11)], exam_slots: [at(4, 10), at(5, 11), at(6, 14)], slot: at(1, 10), card_channel: null, photos: 0, archives_requested: false, consent_at: null, exam_at: null, approved_at: null };
}
export function onboarding(data: Data, user: Profile): OnboardingApi {
  const access = (id: string) => { const p = patient(data, id, user); if (closed(data, id, user) || user.deletion_requested_at) fail('access_closed'); return p; };
  return {
    async getLaunch(id) { access(id); return data.launch?.[id] || null; },
    async updateLaunch(id, action) {
      const p = access(id); const v = data.launch?.[id] || fail('not_found');
      if (data.demo_scenario !== 'onboarding' || v.approved_at) fail('conflict');
      if (!action || !['slot', 'card', 'photos', 'archives', 'consent', 'exam', 'approve'].includes(action.type)) fail('invalid');
      if (action.type === 'slot') { if (!v.slots.includes(action.value) || Date.parse(action.value) <= Date.now()) fail('invalid'); v.slot = action.value; }
      if (action.type === 'card') {
        if (!v.slot) fail('conflict');
        if (!['whatsapp', 'telegram'].includes(action.value)) fail('invalid'); v.card_channel = action.value;
        data.shared_cards ||= {}; data.shared_cards[id] = 'Илья Орлов · ведущий врач (Москва) · стаж 14 лет. Познакомимся спокойно, в удобное время.';
      }
      if (action.type === 'photos') v.photos = 3;
      if (action.type === 'archives') v.archives_requested = true;
      if (action.type === 'consent') { if (user.role !== 'parent') fail('forbidden'); v.consent_at = now(); }
      if (action.type === 'exam') { if (!v.slot || !v.card_channel || !v.photos || !v.archives_requested || !v.consent_at) fail('conflict'); if (!v.exam_slots.includes(action.value) || Date.parse(action.value) <= Date.now()) fail('invalid'); v.exam_at = action.value; }
      if (action.type === 'approve') {
        if (user.role !== 'child' || !data.members.some(m => m.patient_id === id && m.profile_id === user.id && m.is_payer)) fail('forbidden');
        if (!v.slot || !v.card_channel || !v.photos || !v.archives_requested || !v.consent_at || !v.exam_at) fail('conflict');
        v.approved_at = now(); data.demo_scenario = 'regular';
        data.statuses.push({ id: `launch-${id}`, patient_id: id, level: 'ok', text: 'План заботы согласован. Команда рядом, ближайшие шаги определены.', author_id: p.curator_id, created_at: now() });
      }
      if (action.type === 'slot' || action.type === 'exam') {
        const taskId = `launch-${action.type}-${id}`; const old = data.tasks.find(t => t.id === taskId);
        if (old) old.due_at = action.value;
        else data.tasks.push({ id: taskId, patient_id: id, kind: action.type === 'exam' ? 'visit' : 'call', title: action.type === 'exam' ? 'Первичный осмотр · Елена Павловна и Илья Орлов онлайн' : 'Знакомство с Ильёй Орловым', why: 'Запуск заботы · согласованное окно', preparation: 'Подготовьте выписки, список лекарств и вопросы.', state: 'new', due_at: action.value, reply_by: null, assignee_id: p.curator_id, author_id: user.id, family_visible: true, family_result: null, price_rub: null, options: null, answer: null, done_at: null });
      }
      audit(data, user, id, `launch_${action.type}`, id); return v;
    },
  };
}
