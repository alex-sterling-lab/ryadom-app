export type Metric = 'pressure' | 'sugar' | 'weight';
export interface Reading { id: string; metric: Metric; value: number; second?: number; at: string }
export interface MedicalDocument { id: string; title: string; category: 'Выписки' | 'Анализы' | 'Архив'; digitization: string; text: string }
export interface MedicalRecord {
  documents: MedicalDocument[];
  readings: Reading[];
  medicines: { name: string; schedule: string; prescribed_by: string }[];
  prevention: { year: number; title: string; status: string }[];
}
export interface MedicalApi {
  getMedical(id: string): Promise<MedicalRecord>;
  addReading(id: string, metric: Metric, value: number, second?: number): Promise<Reading>;
  requestMedical(id: string, kind: 'photo_document' | 'photo_symptom' | 'council' | 'second_opinion'): Promise<import('./types').Task>;
}
