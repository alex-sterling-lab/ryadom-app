import { Redirect } from 'expo-router';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { Role } from './contract/types';
import { ensure, homeOf, role } from './session';
import { Screen } from './ui/Screen';

interface Props { profileId?: string; /** Чей это раздел; им же входим по прямой ссылке. */ of: Role; /** Экран общий: пускаем любую роль. */ any?: boolean; children: ReactNode }
/** Стоит в маршрутах, а не в экранах: к моменту показа экрана вход уже выполнен. */
export function Gate({ of, any, children, profileId }: Props) {
  const [phase, setPhase] = useState<'loading' | 'error' | 'ready'>(role() ? 'ready' : 'loading');
  const enter = useCallback(() => { ensure(of, profileId).then(() => setPhase('ready'), () => setPhase('error')); }, [of, profileId]);
  useEffect(enter, [enter]);
  if (phase !== 'ready') return <Screen phase={phase} onRetry={enter} />;
  const mine = role();
  if (mine && mine !== of && !any) return <Redirect href={homeOf[mine]} />;
  return children;
}
