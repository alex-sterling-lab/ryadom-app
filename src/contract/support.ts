export interface CareStep { id: string; title: string; due_at: string; done: boolean }
export interface RehabGoal { id: string; title: string; unit: string; current: number; target: number; due_at: string }
export interface SafetyItem { id: string; title: string; done: boolean }
export interface Hospital { stage?: number; logistics?: string; next_update?: string; active: boolean; location: string; update: string; companion: string; updated_at: string | null }
export interface CareMedicine { id: string; time: string; name: string; dose: string; done: boolean }
export type CareMetric = 'pressure' | 'sugar' | 'temperature';
export interface CareReading { id: string; metric: CareMetric; value: number; second?: number; at: string }
export interface ShiftReport { id: string; text: string; photo: 'demo-care' | null; at: string }
export interface CareDay { date: string; medicines: CareMedicine[]; readings: CareReading[]; reports: ShiftReport[] }
export interface SupportRecord {
  day?: CareDay;
  surgery: { title: string; at: string; steps: CareStep[] };
  hospital: Hospital;
  rehabilitation: RehabGoal[];
  safety: SafetyItem[];
  caregiver: { profile_id: string; name: string; access_open: boolean; consented_by: string | null; changed_at: string | null };
}
export interface CaregiverView { day: CareDay; patient_name: string; safety: SafetyItem[]; curator_name: string; curator_phone: string }
export interface SupportApi {
  setCareMedicine(id: string, medicineId: string, done: boolean): Promise<CareDay>;
  addCareReading(id: string, metric: CareMetric, value: number, second?: number): Promise<CareReading>;
  sendShiftReport(id: string, text: string, photo: 'demo-care' | null, key: string): Promise<ShiftReport>;
  getSupport(id: string): Promise<SupportRecord>;
  setSurgeryStep(id: string, stepId: string, done: boolean): Promise<SupportRecord>;
  setHospital(id: string, hospital: Omit<Hospital, 'updated_at'>): Promise<SupportRecord>;
  setRehabProgress(id: string, goalId: string, current: number): Promise<SupportRecord>;
  setSafetyItem(id: string, itemId: string, done: boolean): Promise<SafetyItem[]>;
  setCaregiverAccess(id: string, open: boolean): Promise<SupportRecord>;
  getCaregiverView(id: string): Promise<CaregiverView>;
}
