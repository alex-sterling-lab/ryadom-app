import { OperationsApi } from '../contract/operations';
import { Data, Profile } from '../contract/types';
import { audit, closed, fail, now, patient, requireCurator } from './core';
export function operations(data: Data, user: Profile): OperationsApi {
  return {
    async setCareProfile(id, profile) {
      requireCurator(user); const p = patient(data, id, user);
      if (closed(data, id, user)) fail('access_closed');
      if (!['healthy', 'chronic', 'heavy'].includes(profile)) fail('invalid');
      p.care_profile = profile; audit(data, user, id, 'care_profile', id); return profile;
    },
    async getDuty() { requireCurator(user); return data.duty?.[user.id] || null; },
    async setDuty(active, note) {
      requireCurator(user);
      if (typeof active !== 'boolean' || typeof note !== 'string' || !note.trim() || note.length > 300) fail('invalid');
      data.duty ||= {};
      return data.duty[user.id] = { active, synced_patients: active ? data.patients.filter(p => p.curator_id === user.id && p.consent === 'accepted').map(p => p.id) : [], note: note.trim(), author_name: user.name, updated_at: now() };
    },
  };
}
