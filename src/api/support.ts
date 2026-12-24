import { SupportApi } from '../contract/support';
import { Data, Profile } from '../contract/types';
import { supportSeed } from '../fixtures/support';
import { audit, closed, fail, now, patient, requireCurator } from './core';
export function supportActions(data: Data, user: Profile): SupportApi {
  const access = (id: string) => {
    patient(data, id, user); if (closed(data, id, user)) fail('access_closed');
    data.support ||= {}; return data.support[id] ||= supportSeed();
  };
  const caregiver = (id: string) => {
    const p = data.patients.find(p => p.id === id) || fail('not_found');
    const record = data.support?.[id];
    if (user.access_scope !== 'caregiver' || record?.caregiver.profile_id !== user.id) return fail('forbidden');
    if (!record.caregiver.access_open || record.caregiver.consented_by !== p.profile_id || p.consent !== 'accepted' || user.deletion_requested_at || data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at) return fail('access_closed');
    return { p, record };
  };
  return {
    async getSupport(id) { return access(id); },
    async setSurgeryStep(id, stepId, done) {
      const record = access(id); requireCurator(user); if (typeof done !== 'boolean') fail('invalid');
      const step = record.surgery.steps.find(s => s.id === stepId) || fail('not_found'); step.done = done;
      audit(data, user, id, 'surgery_step', stepId); return record;
    },
    async setHospital(id, hospital) {
      const record = access(id); requireCurator(user);
      if (!hospital || typeof hospital.active !== 'boolean' || ['location', 'update', 'companion'].some(key => {
        const value = hospital[key as 'location' | 'update' | 'companion'];
        return typeof value !== 'string' || value.length > 300 || (hospital.active && !value.trim());
      })) fail('invalid');
      record.hospital = { active: hospital.active, location: hospital.location.trim(), update: hospital.update.trim(), companion: hospital.companion.trim(), updated_at: now() };
      audit(data, user, id, 'hospital_update', id); return record;
    },
    async setRehabProgress(id, goalId, current) {
      const record = access(id); if (user.role === 'child') fail('forbidden');
      const goal = record.rehabilitation.find(g => g.id === goalId) || fail('not_found');
      if (!Number.isInteger(current) || current < 0 || current > goal.target) fail('invalid');
      goal.current = current; audit(data, user, id, 'rehab_progress', goalId); return record;
    },
    async setSafetyItem(id, itemId, done) {
      const record = user.access_scope === 'caregiver' ? caregiver(id).record : access(id);
      if (user.role === 'child' && user.access_scope !== 'caregiver') fail('forbidden');
      if (typeof done !== 'boolean') fail('invalid');
      const item = record.safety.find(s => s.id === itemId) || fail('not_found'); item.done = done;
      audit(data, user, id, 'safety_item', itemId); return record.safety;
    },
    async setCaregiverAccess(id, open) {
      const record = access(id); if (user.role !== 'parent') fail('forbidden');
      if (typeof open !== 'boolean') fail('invalid');
      const p = patient(data, id, user); if (open && (p.consent !== 'accepted' || user.deletion_requested_at)) fail('access_closed');
      record.caregiver.access_open = open; record.caregiver.consented_by = open ? user.id : null; record.caregiver.changed_at = now();
      audit(data, user, id, open ? 'caregiver_grant' : 'caregiver_revoke', record.caregiver.profile_id); return record;
    },
    async getCaregiverView(id) {
      const { p, record } = caregiver(id); const curator = data.profiles.find(u => u.id === p.curator_id) || fail('not_found');
      return { patient_name: p.name, safety: record.safety, curator_name: curator.name, curator_phone: curator.phone };
    },
  };
}
