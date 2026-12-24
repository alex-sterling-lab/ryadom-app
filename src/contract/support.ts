export interface CareStep { id: string; title: string; due_at: string; done: boolean }
export interface RehabGoal { id: string; title: string; unit: string; current: number; target: number; due_at: string }
export interface SafetyItem { id: string; title: string; done: boolean }
export interface Hospital { active: boolean; location: string; update: string; companion: string; updated_at: string | null }
export interface SupportRecord {
  surgery: { title: string; at: string; steps: CareStep[] };
  hospital: Hospital;
  rehabilitation: RehabGoal[];
  safety: SafetyItem[];
  caregiver: { profile_id: string; name: string; access_open: boolean; consented_by: string | null; changed_at: string | null };
}
export interface CaregiverView { patient_name: string; safety: SafetyItem[]; curator_name: string; curator_phone: string }
export interface SupportApi {
  getSupport(id: string): Promise<SupportRecord>;
  setSurgeryStep(id: string, stepId: string, done: boolean): Promise<SupportRecord>;
  setHospital(id: string, hospital: Omit<Hospital, 'updated_at'>): Promise<SupportRecord>;
  setRehabProgress(id: string, goalId: string, current: number): Promise<SupportRecord>;
  setSafetyItem(id: string, itemId: string, done: boolean): Promise<SafetyItem[]>;
  setCaregiverAccess(id: string, open: boolean): Promise<SupportRecord>;
  getCaregiverView(id: string): Promise<CaregiverView>;
}
