import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ApiError } from './contract/api';

/** Загрузка для экрана: повторяется при каждом возврате на него; при обрыве сети прежние данные остаются, меняется только offline. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{ data: T | null; phase: 'loading' | 'error' | 'ready'; offline: boolean }>({ data: null, phase: 'loading', offline: false });
  const turn = useRef(0);
  const reload = useCallback(() => {
    const mine = ++turn.current;
    setState(s => s.data ? s : { ...s, phase: 'loading' });
    load().then(
      data => { if (mine === turn.current) setState({ data, phase: 'ready', offline: false }); },
      (error: unknown) => {
        if (mine !== turn.current) return;
        const network = error instanceof ApiError && error.code === 'network';
        setState(s => s.data && network ? { ...s, offline: true } : { ...s, phase: 'error', offline: false });
      },
    );
  }, [load]);
  useFocusEffect(useCallback(() => { reload(); return () => { turn.current++; }; }, [reload]));
  return { ...state, reload };
}
