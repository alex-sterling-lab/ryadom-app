import { useCallback } from 'react';
import { View } from 'react-native';
import { getDemoScenario } from '../api';
import { DemoScenario } from '../contract/operations';
import { useLoad } from '../useLoad';
import { Button } from '../ui/Button';
import { Chips } from '../ui/Chips';
const scenarios: [DemoScenario, string][] = [['regular', 'Регулярная забота'], ['onboarding', 'Первые 14 дней'], ['hospital', 'Госпитализация'], ['heavy', 'Тяжёлый уход']];
export function ScenarioPicker({ busy, choose, version }: { busy: boolean; choose: (value: DemoScenario) => Promise<void>; version: number }) {
  const { data, phase, reload } = useLoad(useCallback(async () => ({ value: await getDemoScenario(), version }), [version]));
  return <View style={{ marginTop: 20 }}>
    <Chips thin wrap label="Сценарий" items={scenarios} value={data?.value || null} disabled={busy || phase !== 'ready'} choose={value => { void choose(value).then(reload); }} />
    {phase === 'error' && <Button kind="plain" label="Повторить загрузку сценариев" onPress={reload} />}
  </View>;
}
