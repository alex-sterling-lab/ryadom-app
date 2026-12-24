import { selectedPatient } from '../../family-selection';
import { api } from '../../api';
import { View } from '../../contract/api';
import { Task } from '../../contract/types';

export async function familyData(view: View) {
  const me = await api.me();
  const patient = selectedPatient(me.parents);
  if (!patient) return { me, patient: null, home: null, tasks: [] as Task[] };
  const home = await api.getHome(patient.id);
  const tasks: Task[] = [];
  let cursor: string | null = null;
  do { const page = await api.getTasks(patient.id, view, cursor || undefined); tasks.push(...page.items); cursor = page.nextCursor; } while (cursor);
  return { me, patient, home, tasks };
}
export async function taskData(id: string) {
  const me = await api.me();
  const result = await api.getTask(id);
  const patient = me.parents.find(p => p.id === result.task.patient_id);
  const home = patient ? await api.getHome(patient.id) : null;
  return { ...result, me, patient, home };
}
export const newKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
