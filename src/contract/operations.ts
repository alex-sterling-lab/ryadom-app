export type DemoScenario = 'regular' | 'onboarding' | 'hospital' | 'heavy';
export type CareProfile = 'healthy' | 'chronic' | 'heavy';
export interface Duty { synced_patients?: string[]; active: boolean; note: string; updated_at: string; author_name: string }
export interface OperationsApi {
  setCareProfile(id: string, profile: CareProfile): Promise<CareProfile>;
  getDuty(): Promise<Duty | null>;
  setDuty(active: boolean, note: string): Promise<Duty>;
}
