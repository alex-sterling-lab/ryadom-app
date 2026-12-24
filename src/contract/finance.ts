import { Id, TaskState, Utc } from './types';
// Этот DTO никогда не содержит Task, медицинские названия, комментарии или сообщения.
export interface Payment {
  id: Id; patient_id: Id; title: string; amount_rub: number; state: TaskState;
  decision: { choice: 'agree' | 'reject'; actor_name: string; at: Utc } | null;
}
export type Subscription = 'care' | 'urgent';
export interface FinanceRecord {
  subscription: Subscription;
  discounts: { month: string; rub: number }[];
  family_count: number;
}
export interface Finance extends FinanceRecord {
  base_rub: number; family_rate_rub: number; approved_extra_rub: number;
  payments: Payment[];
  expenses: { id: string; date: string; title: string; rub: number }[];
}
export interface RightsRecord {
  documents: { id: string; title: string; signed_at: Utc; confirmation: string }[];
  views: { name: string; at: Utc }[];
  copies: { id: Id; state: TaskState; created_at: Utc } | null;
}
export interface FinanceApi {
  getFinance(id: Id): Promise<Finance>;
  getPayment(id: Id): Promise<Payment>;
  answerPayment(id: Id, choice: 'agree' | 'reject', comment?: string): Promise<Payment>;
  setSubscription(id: Id, plan: Subscription): Promise<Subscription>;
  requestFamilyQuote(id: Id, count: number): Promise<number>;
  getRights(id: Id): Promise<RightsRecord>;
  requestCopies(id: Id): Promise<RightsRecord['copies']>;
}
