import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import { getDemoScenario, setDemoScenario } from '../api';
import { DemoScenario } from '../contract/operations';
import { role, signIn, startOver } from '../session';
import { Place, steps } from './steps';
import { getTour, setTour, stopTour } from './store';

/** Переход в нужную роль и экран: для экскурсии, обложки и финальной карточки. */
export function useOpen() {
  const router = useRouter(); const busy = useRef(false); const { height } = useWindowDimensions();
  const open = async (place: Place, scenario: DemoScenario = 'regular') => {
    if (await getDemoScenario() !== scenario) await setDemoScenario(scenario);
    const same = role() === place.role && place.path !== '/caregiver';
    await signIn(place.role, place.profileId);
    if (same) router.navigate(place.path);
    else { if (router.canDismiss()) router.dismissAll(); router.replace(place.path); }
  };
  const once = async (work: () => Promise<void>) => {
    if (busy.current) return; busy.current = true;
    try { await work(); } catch { stopTour(); } finally { busy.current = false; }
  };
  return {
    step: (index: number) => once(async () => {
      // Новый запуск показывает историю с начала: сделанное в прошлый раз сбрасывается.
      const tour = getTour(); if (index === 0 && tour.step === null) await startOver();
      await open(steps[index]); setTour({ step: index, final: false, collapsed: height < 700 });
    }),
    place: (place: Place, scenario?: DemoScenario) => once(async () => { stopTour(); await open(place, scenario); }),
  };
}
