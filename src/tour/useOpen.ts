import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { getDemoScenario, setDemoScenario } from '../api';
import { DemoScenario } from '../contract/operations';
import { role, signIn } from '../session';
import { Place, steps } from './steps';
import { setTour, stopTour } from './store';

/** Переход в нужную роль и экран: для экскурсии, обложки и финальной карточки. */
export function useOpen() {
  const router = useRouter(); const busy = useRef(false);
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
    step: (index: number) => once(async () => { await open(steps[index]); setTour({ step: index, final: false, collapsed: false, report: false }); }),
    place: (place: Place, scenario?: DemoScenario) => once(async () => { stopTour(); await open(place, scenario); }),
  };
}
