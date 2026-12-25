import { Data } from '../contract/types';
/** Обновляем только известные заготовки v7, сохраняя пользовательские ответы и права. */
export function upgradePitch(data: Data) {
  if (data.pitch_revision) return;
  const number = (value: string) => value.replace(/\+7 \(000\) 000-00-(\d{2})/g, '+7 (999) 412-08-$1');
  for (const profile of data.profiles) profile.phone = number(profile.phone);
  for (const p of data.patients) p.doctor_phone = number(p.doctor_phone);
  for (const status of data.statuses) {
    if (status.id === '11000000-0000-4000-8000-000000000090') status.text = status.text.replace('Нина Павловна гуляет днём', 'Мама гуляет днём');
    if (status.id === 'father-status') status.text = status.text.replace('Виктор Сергеевич гуляет по утрам.', 'Папа чувствует себя бодро и гуляет по утрам.');
  }
  for (const task of data.tasks) {
    if (task.id === '11000000-0000-4000-8000-000000000008') task.title = task.title.replace(/ · 5 сеансов$/, '');
    if (task.id === '11000000-0000-4000-8000-000000000013' && task.family_result?.startsWith('Выписка добавлена')) task.family_result = 'Выписка добавлена в медкарту.';
  }
  for (const docs of Object.values(data.rights || {})) for (const doc of docs) doc.title = doc.title.replace(/ · демо$/, '');
  for (const record of Object.values(data.medical || {})) {
    for (const doc of record.documents) doc.text = doc.text.replace(/^Демо-[^.]+\. /, '').replace('Демонстрационный архив документа.', 'Архивная выписка после приёма.');
    for (const m of record.medicines) if (m.name.startsWith('Демо-')) { m.name = 'Утренний приём'; m.schedule = 'По схеме врача · 1 табл.'; }
  }
  for (const record of Object.values(data.service || {})) {
    for (const e of record.expenses) e.title = e.title.replace(/ · демо$/, '');
    for (const r of record.reports) r.text = r.text.replace('демо-отчёт. ', '');
  }
  for (const record of Object.values(data.support || {})) {
    record.surgery.title = record.surgery.title.replace(/^Демо-/, '');
    record.hospital.location = record.hospital.location.replace(/^Демо-/, '');
  }
}
