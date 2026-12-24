import { Data } from '../contract/types';
import { caregiverId, supportSeed } from '../fixtures/support';
/** Совместимо с сохранённым v7: сохраняем ответы и отметки, добавляем новые пункты ухода. */
export function upgradeCare(data: Data) {
  const additions = supportSeed().safety.filter(item => ['hygiene', 'position', 'falls'].includes(item.id));
  for (const record of Object.values(data.support || {})) {
    for (const item of additions) if (!record.safety.some(old => old.id === item.id)) record.safety.push({ ...item });
    if (record.caregiver.profile_id === caregiverId) record.caregiver.name = 'Ольга Смирнова';
  }
  const profile = data.profiles.find(p => p.id === caregiverId);
  if (profile) profile.name = 'Ольга Смирнова';
}
