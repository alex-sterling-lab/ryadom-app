import { Task } from './types';
export const specialists = ['Кардиолог', 'Невролог', 'Эндокринолог', 'Терапевт'] as const;
export type ServiceKind = 'specialist' | 'tax' | 'replacement' | 'gift' | 'watch';
export interface ServiceRecord {
  expenses: { id: string; date: string; title: string; rub: number }[];
  reports: { month: string; text: string }[];
}
export interface ServiceApi {
  getService(id: string): Promise<ServiceRecord & { requests: Task[] }>;
  requestService(id: string, kind: ServiceKind, specialist?: string, format?: 'home' | 'online'): Promise<Task>;
}
