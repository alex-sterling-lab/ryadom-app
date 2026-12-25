import { Data, Kind, Task, TaskState } from '../contract/types';
export const ids = { patient: '00000000-0000-4000-8000-000000000001', child: '00000000-0000-4000-8000-000000000002', parent: '00000000-0000-4000-8000-000000000003', curator: '00000000-0000-4000-8000-000000000004' };
const when = '2026-01-01T00:00:00.000Z';
const kinds: Kind[] = ['visit', 'checkup', 'call', 'question', 'money', 'date', 'other'];
const states: TaskState[] = ['new', 'in_progress', 'cancelled', 'new', 'waiting_family', 'waiting_family', 'done'];
const task = (kind: Kind, i: number): Task => ({ id: `10000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, patient_id: ids.patient, kind, title: `Плановая задача ${i + 1}`, why: 'Организует куратор', state: states[i], due_at: null, reply_by: null, assignee_id: ids.curator, author_id: i === 3 ? ids.child : ids.curator, family_visible: true, family_result: i === 6 ? 'Результат передан семье' : null, price_rub: i === 4 ? 1000 : null, options: i === 5 ? ['2027-01-01T08:00:00.000Z', '2027-01-02T08:00:00.000Z'] : null, question: kind === 'question' ? { status: 'pending', reply_by: when } : undefined, answer: null, done_at: i === 6 ? when : null });
export function family(): Data {
  return {
    profiles: [
      { id: ids.child, role: 'child', name: 'Катя Лаврова', phone: '+7 (999) 412-08-01', deletion_requested_at: null },
      { id: ids.parent, role: 'parent', name: 'Нина Павловна Лаврова', phone: '+7 (999) 412-08-02', deletion_requested_at: null },
      { id: ids.curator, role: 'curator', name: 'Марина Ветрова', phone: '+7 (999) 412-08-03', deletion_requested_at: null },
    ],
    patients: [{ id: ids.patient, consent: 'accepted', profile_id: ids.parent, name: 'Нина Павловна Лаврова', relation_label: 'Мама', city: 'Самара', tz: 'UTC', curator_id: ids.curator, doctor_name: 'Илья Орлов', doctor_phone: '+7 (999) 412-08-04' }],
    members: [ids.child, ids.parent].map(id => ({ patient_id: ids.patient, profile_id: id, is_payer: id === ids.child, access_open: false, access_basis: null, access_changed_by: null, access_changed_at: null })),
    statuses: (['ok', 'question', 'urgent'] as const).map((level, i) => ({ id: `20000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`, patient_id: ids.patient, level, text: `Сводка куратора ${i + 1}`, author_id: ids.curator, created_at: `2026-01-0${i + 1}T00:00:00.000Z` })),
    tasks: kinds.map(task), messages: [{ id: '30000000-0000-4000-8000-000000000001', task_id: task('question', 3).id, author_id: ids.curator, on_behalf_of: null, text: 'Вопрос передан врачу', created_at: when }],
    notes: [{ id: '40000000-0000-4000-8000-000000000001', patient_id: ids.patient, task_id: null, author_id: ids.curator, text: 'Звонить после десяти утра' }],
    audit_log: [{ id: '50000000-0000-4000-8000-000000000001', actor_id: ids.curator, patient_id: ids.patient, action: 'demo', object_id: ids.patient, at: when }], keys: {},
  };
}
