export type Id = string;
export type Utc = string;
export type Role = 'child' | 'parent' | 'curator';
export type Level = 'ok' | 'question' | 'urgent';
export type Kind = 'visit' | 'checkup' | 'call' | 'question' | 'money' | 'date' | 'other';
export type TaskState = 'new' | 'in_progress' | 'waiting_family' | 'done' | 'cancelled';
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Gender = 'female' | 'male';
export interface Profile { access_scope?: 'caregiver'; gender?: Gender; relation_label?: string; id: Id; role: Role; name: string; phone: string; deletion_requested_at: Utc | null }
export interface Patient { care_profile?: import('./operations').CareProfile; gender?: Gender; consent?: 'pending' | 'accepted' | 'declined'; invitation?: { sender_id: Id; status: 'sent' | 'accepted' | 'declined' }; subscription_rub?: number; id: Id; profile_id?: Id | null; name: string; relation_label: string; city: string; tz: string; curator_id: Id; doctor_name: string; doctor_phone: string }
export interface Member { patient_id: Id; profile_id: Id; is_payer: boolean; access_open: boolean; access_basis: string | null; access_changed_by: Id | null; access_changed_at: Utc | null }
export interface Status { id: Id; patient_id: Id; level: Level; text: string; author_id: Id; created_at: Utc }
export type QuestionStatus = { status: 'pending'; reply_by: Utc } | { status: 'answered'; author_name: string; author_gender?: Gender; answered_at: Utc; preview: string };
export interface DoctorCard { name: string; role: string; experience: string; education: string; hours: string; phone: string }
export interface Risk { title: string; detail: string; status: 'В графике' | 'В норме' | 'В процессе' }
export interface CarePlan { risks: Risk[] }
export interface Task { care_request?: 'shift_report'; patient_approved?: boolean; medical_request?: 'photo_document' | 'photo_symptom' | 'council' | 'second_opinion'; service_request?: 'family_care' | 'specialist' | 'tax' | 'replacement' | 'gift' | 'watch' | 'family_quote' | 'copies'; question?: QuestionStatus; cost_detail?: string; preparation?: string; target_at?: Utc; id: Id; patient_id: Id; kind: Kind; title: string; why: string; state: TaskState; due_at: Utc | null; reply_by: Utc | null; assignee_id: Id | null; author_id: Id; family_visible: boolean; family_result: string | null; price_rub: number | null; options: Json; answer: Json; done_at: Utc | null }
export interface Message { id: Id; task_id: Id; author_id: Id; on_behalf_of: Id | null; text: string; created_at: Utc }
export interface Note { id: Id; patient_id: Id; task_id: Id | null; author_id: Id; text: string }
export interface AuditLog { id: Id; actor_id: Id; patient_id: Id; action: string; object_id: Id; at: Utc }
export interface Data { pitch_revision?: number; launch?: Record<Id, import('./onboarding').Launch>; notifications?: Record<Id, import('./preferences').Notifications>; demo_scenario?: import('./operations').DemoScenario; duty?: Record<Id, import('./operations').Duty>; finance?: Record<Id, import('./finance').FinanceRecord>; rights?: Record<Id, import('./finance').RightsRecord['documents']>; service?: Record<Id, import('./service').ServiceRecord>; support?: Record<Id, import('./support').SupportRecord>; medical?: Record<Id, import('./medical').MedicalRecord>; shared_cards?: Record<Id, string>; care?: Record<Id, CarePlan>; profiles: Profile[]; patients: Patient[]; members: Member[]; statuses: Status[]; tasks: Task[]; messages: Message[]; notes: Note[]; audit_log: AuditLog[]; keys: Record<string, { type: 'question' | 'message'; id: Id }> }
