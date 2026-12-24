import { OnboardingApi } from './onboarding';
import { OperationsApi } from './operations';
import { PreferencesApi } from './preferences';
import { FinanceApi, Payment } from './finance';
import { ServiceApi } from './service';
import { MedicalApi } from './medical';
import { SupportApi } from './support';
import { AuditLog, DoctorCard, Risk, Id, Json, Level, Member, Message, Note, Patient, Profile, Status, Task } from './types';
export type ErrorCode = 'unauthorized' | 'forbidden' | 'access_closed' | 'not_found' | 'conflict' | 'invalid' | 'network';
export class ApiError extends Error { constructor(public code: ErrorCode) { super(code); this.name = 'ApiError'; } }
export type View = 'plan' | 'feed' | 'questions';
export type QueueFilter = 'overdue' | 'today' | 'waiting_family' | 'soon' | 'all';
export type TaskInput = Omit<Task, 'id' | 'author_id'> & { id?: Id };
export type AccessMember = Member & { name: string; phone: string; gender?: Profile['gender']; relation_label?: string };
export interface Home { shift_report?: import('./support').ShiftReport | null; caregiver?: import('./support').SupportRecord['caregiver'] | null; care_profile?: import('./operations').CareProfile; payments?: Payment[]; hospital?: import('./support').Hospital | null; family_request?: Task | null; shared_doctor_card?: string | null; access_closed: boolean; status: Status | null; decisions: Task[]; events: Task[]; upcoming: Task | null; contacts: { curator: Profile; doctor_name: string; doctor_phone: string; doctor: DoctorCard; local_doctor?: DoctorCard; dispatcher_phone: string }; }
export interface Api extends OnboardingApi, PreferencesApi, OperationsApi, MedicalApi, SupportApi, ServiceApi, FinanceApi {
  inviteParent(patientId: Id): Promise<Patient>;
  respondInvitation(patientId: Id, accept: boolean): Promise<Patient>;
  requestFamilyCare(patientId: Id): Promise<Task>;
  me(): Promise<{ profile: Profile; role: Profile['role']; parents: Patient[] }>;
  getHome(patientId: Id): Promise<Home>;
  shareDoctorCard(patientId: Id): Promise<string>;
  getCareSummary(patientId: Id): Promise<{ completed: Task[]; risks: Risk[] }>;
  getTasks(patientId: Id, view: View, cursor?: string): Promise<{ items: Task[]; nextCursor: string | null }>;
  getTask(taskId: Id): Promise<{ task: Task; messages: Message[] }>;
  askQuestion(patientId: Id, text: string, key: string): Promise<Task>;
  sendMessage(taskId: Id, text: string, key: string): Promise<Message>;
  answerDecision(taskId: Id, answer: Json): Promise<Task>;
  getAccess(patientId: Id): Promise<AccessMember[]>;
  setAccess(patientId: Id, memberId: Id, open: boolean, basis?: string): Promise<Member>;
  requestDeletion(): Promise<void>;
  getQueue(filter: QueueFilter): Promise<Task[]>;
  getCard(patientId: Id): Promise<{ patient: Patient; tasks: Task[]; notes: Note[]; audit_log: AuditLog[] }>;
  saveTask(input: TaskInput): Promise<Task>;
  setStatus(patientId: Id, level: Level, text: string): Promise<Status>;
  addNote(patientId: Id, text: string, taskId?: Id): Promise<Note>;
}
