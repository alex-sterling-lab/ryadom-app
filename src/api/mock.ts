import { upgradePitch } from './upgrade-pitch';
import { onboarding } from './onboarding';
import { preferences } from './preferences';
import { upgradeCaseload } from '../fixtures/caseload';
import { upgradeCare } from './upgrade-care';
import { DemoScenario } from '../contract/operations';
import { applyScenario } from '../fixtures/scenarios';
import { operations } from './operations';
import { careActions } from './caregiver';
import { financeActions } from './finance';
import { rightsActions } from './rights';
import { serviceActions } from './service';
import { medicalActions } from './medical';
import { supportActions } from './support';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Api, ApiError } from '../contract/api';
import { Data, Role } from '../contract/types';
import { family } from '../fixtures/family';
import { actions } from './actions';
import { actor, clean, fail } from './core';
import { manage } from './manage';
import { familyActions } from './family';
import { reads } from './read';
export interface Storage { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
export const storageKey = 'ryadom.demo.v7';
const locks = new WeakMap<Storage, Promise<unknown>>();
export function createMock(storage: Storage = AsyncStorage, seed: () => Data = family): Api & { demoSignIn(role: Role, profileId?: string): Promise<void>; getDemoScenario(): Promise<DemoScenario>; setDemoScenario(scenario: DemoScenario): Promise<void>; resetDemo(): Promise<void> } {
  let userId: string | null = null;
  async function run(method: keyof Api, args: unknown[]) {
    const previous = locks.get(storage) || Promise.resolve();
    const work = previous.catch(() => undefined).then(async () => {
      let data: Data;
      try { const raw = await storage.getItem(storageKey); data = raw ? JSON.parse(raw) as Data : seed(); } catch { return fail('network'); }
      upgradePitch(data); upgradeCare(data); upgradeCaseload(data);
      const user = actor(data, userId); const methods = { ...onboarding(data, user), ...preferences(data, user), ...operations(data, user), ...careActions(data, user), ...financeActions(data, user), ...rightsActions(data, user), ...serviceActions(data, user), ...supportActions(data, user), ...medicalActions(data, user), ...reads(data, user), ...actions(data, user), ...manage(data, user), ...familyActions(data, user) };
      const result = await (methods[method] as (...values: never[]) => Promise<unknown>)(...args as never[]);
      try { await storage.setItem(storageKey, JSON.stringify(data)); } catch { throw new ApiError('network'); }
      return result === undefined ? undefined : clean(result);
    });
    locks.set(storage, work); return work;
  }
  const methods: (keyof Api)[] = ['getLaunch', 'updateLaunch', 'getNotifications', 'setNotification', 'getVisitSlots', 'rescheduleVisit', 'setCareProfile', 'getDuty', 'setDuty', 'setCareMedicine', 'addCareReading', 'sendShiftReport', 'getFinance', 'getPayment', 'answerPayment', 'setSubscription', 'requestFamilyQuote', 'getRights', 'requestCopies', 'getService', 'requestService', 'getSupport', 'setSurgeryStep', 'setHospital', 'setRehabProgress', 'setSafetyItem', 'setCaregiverAccess', 'getCaregiverView', 'getMedical', 'addReading', 'requestMedical', 'inviteParent', 'respondInvitation', 'requestFamilyCare', 'me', 'getHome', 'shareDoctorCard', 'getCareSummary', 'getTasks', 'getTask', 'askQuestion', 'sendMessage', 'answerDecision', 'getAccess', 'setAccess', 'requestDeletion', 'getQueue', 'getCard', 'saveTask', 'setStatus', 'addNote'];
  const api = Object.fromEntries(methods.map(method => [method, (...args: unknown[]) => run(method, args)])) as unknown as Api;
  return Object.assign(api, {
    async getDemoScenario() {
      await (locks.get(storage) || Promise.resolve()).catch(() => undefined);
      try { const raw = await storage.getItem(storageKey); return raw ? (JSON.parse(raw) as Data).demo_scenario || 'regular' : 'regular'; } catch { return fail('network'); }
    },
    async setDemoScenario(scenario: DemoScenario) {
      if (!['regular', 'onboarding', 'hospital', 'heavy'].includes(scenario)) fail('invalid');
      const previous = locks.get(storage) || Promise.resolve();
      const work = previous.catch(() => undefined).then(async () => {
        try { const raw = await storage.getItem(storageKey); const data: Data = raw ? JSON.parse(raw) : seed(); upgradePitch(data); upgradeCare(data); upgradeCaseload(data); applyScenario(data, scenario); await storage.setItem(storageKey, JSON.stringify(data)); } catch { return fail('network'); }
      });
      locks.set(storage, work); return work;
    }, async demoSignIn(role: Role, profileId?: string) {
    await (locks.get(storage) || Promise.resolve()).catch(() => undefined);
    if (!['child', 'parent', 'curator'].includes(role)) fail('invalid');
    let data: Data; try { const raw = await storage.getItem(storageKey); data = raw ? JSON.parse(raw) as Data : seed(); } catch { return fail('network'); }
    userId = (data.profiles.find(p => p.role === role && (!profileId || p.id === profileId)) || fail('not_found')).id;
  }, async resetDemo() {
    const previous = locks.get(storage) || Promise.resolve();
    const work = previous.catch(() => undefined).then(async () => {
      try { await storage.setItem(storageKey, JSON.stringify(seed())); } catch { return fail('network'); }
      userId = null;
    });
    locks.set(storage, work); return work;
  } });
}
