import { SupportRecord } from '../contract/support';
export const caregiverId = '13000000-0000-4000-8000-000000000001';
export function supportSeed(): SupportRecord {
  const at = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
  return {
    surgery: { title: 'Демо-подготовка к плановой операции', at: at(7), steps: [
      { id: 'documents', title: 'Собрать выписки для обсуждения с врачом', due_at: at(1), done: false },
      { id: 'plan', title: 'Уточнить у врача индивидуальный план подготовки', due_at: at(3), done: false },
      { id: 'route', title: 'Согласовать дорогу и сопровождение', due_at: at(5), done: false },
    ] },
    hospital: { active: false, location: '', update: '', companion: '', updated_at: null },
    rehabilitation: [
      { id: 'sessions', title: 'Занятия по индивидуальному плану', unit: 'занятий', current: 0, target: 5, due_at: at(21) },
      { id: 'diary', title: 'Записи о самочувствии', unit: 'записей', current: 1, target: 7, due_at: at(14) },
    ],
    safety: [
      { id: 'passage', title: 'Проходы свободны от проводов и предметов', done: false },
      { id: 'light', title: 'Освещение у кровати и по пути в ванную проверено', done: false },
      { id: 'bath', title: 'Коврик и поручни в ванной проверены', done: false },
      { id: 'hygiene', title: 'Гигиена и уход за кожей выполнены', done: false },
      { id: 'position', title: 'Профилактика пролежней по плану ухода выполнена', done: false },
      { id: 'falls', title: 'Риск падения: путь и опоры проверены', done: false },
      { id: 'phone', title: 'Телефон и контакты помощи доступны', done: false },
    ],
    caregiver: { profile_id: caregiverId, name: 'Ольга Смирнова', access_open: false, consented_by: null, changed_at: null },
  };
}
