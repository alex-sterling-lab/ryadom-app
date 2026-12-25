import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors } from '../../theme';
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
  const done = launchDone(data.value); const active = done.findIndex(value => !value);
  return <><Block title="Первые 14 дней" gap><Text heading font="title" size={30}>Запускаем заботу</Text>
    <Text size={13} color={colors.muted} accessibilityLiveRegion="polite">{Math.min(done.filter(Boolean).length + 1, 5)} из 5 шагов</Text>
    <View style={{ height: 3, borderRadius: 2, backgroundColor: colors.soft }}><View style={{ height: 3, borderRadius: 2, width: `${Math.min(done.filter(Boolean).length + 1, 5) * 20}%`, backgroundColor: colors.ok }} /></View>
    {launchTitles.map((title, i) => <Pressable key={title} accessibilityRole="button" accessibilityLabel={`${i + 1}. ${title}${done[i] ? ' · Готово' : ''}`} accessibilityState={{ disabled: i > active && active !== -1 }} disabled={i > active && active !== -1} onPress={() => { setError(''); setStep(i); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 6, borderTopWidth: i ? 1 : 0, borderColor: colors.line, backgroundColor: i === active ? colors.soft : colors.paper }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' }}><Text size={13} color={done[i] ? colors.ok : colors.muted}>{done[i] ? '✓' : i + 1}</Text></View>
      <Text size={14} color={done[i] ? colors.muted : colors.text} style={{ flex: 1 }}>{title}</Text>
      {done[i] ? <Text size={12} color={colors.muted}>Готово</Text> : i === active && <Text size={12} color={colors.paper} style={{ backgroundColor: colors.brand, padding: 8, borderRadius: 12 }}>Открыть</Text>}
    </Pressable>)}
  </Block>
    {step !== null && <Sheet title={launchTitles[step]} onClose={() => { if (!busy) setStep(null); }}>
      <Step step={step} value={data.value} tz={tz} parent={data.parent} busy={busy} act={act} />
      {!!error && <Text accessibilityRole="alert">{error}</Text>}
    </Sheet>}
  </>;
}
