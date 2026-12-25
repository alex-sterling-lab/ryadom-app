import { Data } from '../contract/types';
import { ids } from './family';
import { caregiverId, supportSeed } from './support';
export const familyIds = { father: '12000000-0000-4000-8000-000000000001', fatherProfile: '12000000-0000-4000-8000-000000000002', son: '11000000-0000-4000-8000-000000000099' };
export function withParents(data: Data): Data {
  const mother = data.patients[0]; const son = data.profiles.find(p => p.id === familyIds.son)!;
  data.profiles = data.profiles.map(p => ({ ...p, gender: p.id === ids.child || p.id === ids.parent || p.id === ids.curator ? 'female' : 'male', relation_label: p.role === 'child' ? p.id === ids.child ? 'дочь' : 'сын' : undefined }));
  data.profiles.push({ id: familyIds.fatherProfile, role: 'parent', gender: 'male', name: 'Виктор Сергеевич Лавров', phone: '+7 (999) 412-08-07', deletion_requested_at: null });
  Object.assign(mother, { name: 'Нина Павловна Лаврова', gender: 'female', consent: 'accepted', subscription_rub: 50000 });
  data.patients.push({ ...mother, id: familyIds.father, profile_id: familyIds.fatherProfile, name: 'Виктор Сергеевич Лавров', relation_label: 'Папа', gender: 'male', consent: 'pending', doctor_name: 'Олег Миронов', doctor_phone: '+7 (999) 412-08-08' });
  const member = data.members[0];
  data.members.push(...[ids.child, son.id, familyIds.fatherProfile].map(profile_id => ({ ...member, patient_id: familyIds.father, profile_id, is_payer: profile_id === son.id, access_open: false, access_changed_at: null, access_changed_by: null })));
  data.statuses.push({ ...data.statuses[0], id: 'father-status', patient_id: familyIds.father, text: 'Папа чувствует себя бодро и гуляет по утрам. Ближайший визит — знакомство с личным врачом.' });
  const visit = data.tasks.find(t => t.kind === 'visit' && t.state !== 'done')!;
  data.tasks.push({ ...visit, id: 'father-visit', patient_id: familyIds.father, title: 'Знакомство с личным врачом', why: 'Олег Миронов · домашний визит', preparation: 'Подготовьте вопросы врачу.' });
  data.care = { ...data.care, [familyIds.father]: { risks: [] } };
  data.profiles.push({ id: caregiverId, role: 'child', access_scope: 'caregiver', name: 'Ольга Смирнова', phone: '+7 (999) 412-08-09', deletion_requested_at: null });
  data.support = Object.fromEntries(data.patients.map(p => [p.id, supportSeed()]));
  return data;
}
