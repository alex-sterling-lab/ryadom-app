import { useSyncExternalStore } from 'react';
import { Patient } from './contract/types';
let selected: string | null = null;
const listeners = new Set<() => void>();
export const selectedPatient = (parents: Patient[]) => parents.find(p => p.id === selected) || parents[0];
export function selectPatient(id: string | null) { selected = id; listeners.forEach(fn => fn()); }
export const usePatientSelection = () => useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => selected, () => null);
