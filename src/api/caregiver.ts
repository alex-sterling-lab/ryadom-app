import { SupportApi } from '../contract/support';
import { Data, Profile, Task } from '../contract/types';
import { medicalSeed } from '../fixtures/medical';
import { audit, fail, now, uuid } from './core';
import { caregiverAccess, ensureCareDay } from './care-access';
type CareApi = Pick<SupportApi, 'setCareMedicine' | 'addCareReading' | 'sendShiftReport'>;
export function careActions(data: Data, user: Profile): CareApi {
  const access = (id: string) => { const result = caregiverAccess(data, user, id); return { ...result, day: ensureCareDay(data, id) }; };
  return {
    async setCareMedicine(id, medicineId, done) {
      const { day } = access(id); if (typeof done !== 'boolean') fail('invalid');
      const item = day.medicines.find(m => m.id === medicineId) || fail('not_found');
      item.done = done; audit(data, user, id, 'care_medicine', medicineId); return day;
    },
    async addCareReading(id, metric, value, second) {
      const { p, day } = access(id);
      if (!['pressure', 'sugar', 'temperature'].includes(metric) || !Number.isFinite(value) || value <= 0 ||
        (metric === 'pressure' ? !Number.isInteger(value) || !Number.isInteger(second) || second! <= 0 || second! >= value : second !== undefined)) fail('invalid');
      const reading = { id: uuid(), metric, value, ...(second !== undefined ? { second } : {}), at: now() };
      day.readings.push(reading);
      if (metric !== 'temperature') {
        data.medical ||= {}; const medical = data.medical[id] ||= medicalSeed(p.doctor_name);
        medical.readings.push({ ...reading, metric });
      }
      audit(data, user, id, 'care_reading', reading.id); return reading;
    },
    async sendShiftReport(id, text, photo, key) {
      const { p, day } = access(id);
      if (typeof text !== 'string' || !text.trim() || text.length > 300 || ![null, 'demo-care'].includes(photo) || typeof key !== 'string' || !key.trim() || key.length > 100) fail('invalid');
      const existing = data.tasks.find(t => t.patient_id === id && t.author_id === user.id && t.care_request === 'shift_report' && (t.options as { key?: string })?.key === key);
      if (existing) return { id: existing.id, text: existing.family_result!, photo: (existing.options as { photo: typeof photo }).photo, at: existing.due_at! };
      const report = { id: uuid(), text: text.trim(), photo, at: now() }; day.reports.push(report);
      const task: Task = { id: report.id, care_request: 'shift_report', patient_id: id, kind: 'other', title: 'Отчёт смены · Ольга Смирнова', why: `${report.text}${photo ? ' · Фото прикреплено' : ''}`, state: 'new', due_at: report.at, reply_by: null, assignee_id: p.curator_id, author_id: user.id, family_visible: true, family_result: report.text, price_rub: null, options: { photo, key }, answer: null, done_at: null };
      data.tasks.push(task); audit(data, user, id, 'shift_report', report.id); return report;
    },
  };
}
