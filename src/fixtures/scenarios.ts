import { launchSeed } from '../api/onboarding';
import { Data } from '../contract/types';
import { DemoScenario } from '../contract/operations';
import { supportSeed } from './support';

/** Только вымышленные условия демо. Ответы, вопросы и доступы семьи сохраняются. */
export function applyScenario(data: Data, scenario: DemoScenario) {
  data.demo_scenario = scenario;
  for (const p of data.patients) {
    if (p.consent !== 'accepted') continue;
    if (scenario === 'onboarding') { data.launch ||= {}; if (!data.launch[p.id] || data.launch[p.id].approved_at) data.launch[p.id] = launchSeed(); }
    p.care_profile = scenario === 'heavy' ? 'heavy' : 'chronic';
    data.support ||= {}; const record = data.support[p.id] ||= supportSeed();
    record.hospital = scenario === 'hospital' ? { active: true, location: 'Демо-стационар · Самара', update: 'Осмотр завершён, ожидаем план лечащего врача', companion: 'Местный терапевт Елена Павловна', updated_at: new Date().toISOString() } : { ...record.hospital, active: false };
    if (scenario === 'heavy' && p.profile_id && !record.caregiver.changed_at && !data.profiles.find(u => u.id === p.profile_id)?.deletion_requested_at) {
      record.caregiver = { ...record.caregiver, access_open: true, consented_by: p.profile_id || null, changed_at: new Date().toISOString() };
    }
  }
}
