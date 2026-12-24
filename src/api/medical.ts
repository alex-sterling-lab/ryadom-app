import { MedicalApi, Metric } from '../contract/medical';
import { Data, Profile, Task } from '../contract/types';
import { audit, closed, fail, now, patient, uuid } from './core';
import { medicalSeed } from '../fixtures/medical';
export const medicalRequests = {
  photo_document: 'Фото документа врачу', photo_symptom: 'Фото симптома врачу',
  council: 'Запрос консилиума', second_opinion: 'Запрос второго мнения',
} as const;
export function medicalActions(data: Data, user: Profile): MedicalApi {
  const access = (id: string) => {
    const p = patient(data, id, user); if (closed(data, id, user)) fail('access_closed');
    data.medical ||= {}; return data.medical[id] ||= medicalSeed(p.doctor_name);
  };
  return {
    async getMedical(id) { const record = access(id); audit(data, user, id, 'get_medical', id); return record; },
    async addReading(id, metric: Metric, value, second) {
      const record = access(id); if (user.role !== 'parent') fail('forbidden');
      if (!['pressure', 'sugar', 'weight'].includes(metric) || !Number.isFinite(value) || value <= 0 ||
        (metric === 'pressure' ? !Number.isInteger(value) || !Number.isInteger(second) || second! <= 0 : second !== undefined)) fail('invalid');
      const reading = { id: uuid(), metric, value, ...(second !== undefined ? { second } : {}), at: now() };
      record.readings.push(reading); audit(data, user, id, 'add_reading', reading.id); return reading;
    },
    async requestMedical(id, kind) {
      access(id); if (user.role === 'curator') fail('forbidden');
      if (!Object.hasOwn(medicalRequests, kind)) fail('invalid');
      const old = data.tasks.find(t => t.patient_id === id && t.author_id === user.id && t.medical_request === kind && !['done', 'cancelled'].includes(t.state));
      if (old) return old;
      const p = patient(data, id, user);
      const task: Task = { id: uuid(), patient_id: id, medical_request: kind, kind: 'other', title: medicalRequests[kind],
        why: kind.startsWith('photo') ? 'Демо-фото из готового примера; передать личному врачу. Не является медицинским заключением.' : 'Куратор уточнит вопрос и организует обсуждение с врачом. Условия требуют согласования.',
        state: 'new', due_at: null, reply_by: null, assignee_id: p.curator_id, author_id: user.id, family_visible: true, family_result: null, price_rub: null, options: kind.startsWith('photo') ? { attachment: kind, demo: true } : null, answer: null, done_at: null };
      data.tasks.push(task); audit(data, user, id, 'request_medical', task.id); return task;
    },
  };
}
