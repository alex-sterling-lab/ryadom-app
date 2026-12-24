import { useCallback, useState } from 'react';
import { api, getDemoScenario } from '../../api';
import { LaunchAction, launchDone } from '../../contract/onboarding';
import { useLoad } from '../../useLoad';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { haptic } from '../../ui/haptic';
import { Step, launchTitles } from './Step';
export function LaunchTracker({ id, tz, saved }: { id: string; tz: string; saved: () => void }) {
  const [step, setStep] = useState<number | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const { data, phase, reload } = useLoad(useCallback(async () => {
    if (await getDemoScenario() !== 'onboarding') return null;
    return { value: await api.getLaunch(id), parent: (await api.me()).role === 'parent' };
  }, [id]));
  const act = async (action: LaunchAction) => {
    setBusy(true); setError('');
    try { await api.updateLaunch(id, action); haptic(); reload(); saved(); if (action.type === 'slot' || action.type === 'exam' || action.type === 'approve') setStep(null); }
    catch { setError('Не удалось сохранить. Проверьте доступ, завершите предыдущие шаги и попробуйте снова.'); }
    finally { setBusy(false); }
  };
  if (phase === 'error') return <Block><Text>Не удалось загрузить запуск заботы.</Text><Button label="Повторить запуск" onPress={reload} /></Block>;
  if (!data?.value || data.value.approved_at) return null;
  const done = launchDone(data.value);
  return <><Block title="Первые 14 дней" gap><Text heading font="title" size={30}>Запускаем заботу</Text>
    <Text accessibilityLiveRegion="polite">Пройдено {done.filter(Boolean).length} из 5 шагов</Text>
    {launchTitles.map((title, i) => <Button key={title} kind="plain" label={`${i + 1}. ${title}${done[i] ? ' · Выполнено' : ''}`} onPress={() => { setError(''); setStep(i); }} />)}
  </Block>
    {step !== null && <Sheet title={launchTitles[step]} onClose={() => { if (!busy) setStep(null); }}>
      <Step step={step} value={data.value} tz={tz} parent={data.parent} busy={busy} act={act} />
      {!!error && <Text accessibilityRole="alert">{error}</Text>}
    </Sheet>}
  </>;
}
