import { useSyncExternalStore } from 'react';

export interface Tour { step: number | null; final: boolean; collapsed: boolean; height: number; report: boolean }
const idle: Tour = { step: null, final: false, collapsed: false, height: 0, report: false };
let state = idle;
const listeners = new Set<() => void>();
export const getTour = () => state;
export function setTour(next: Partial<Tour>) { state = { ...state, ...next }; listeners.forEach(fn => fn()); }
export const stopTour = () => setTour(idle);
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const useTour = () => useSyncExternalStore(subscribe, getTour, getTour);
