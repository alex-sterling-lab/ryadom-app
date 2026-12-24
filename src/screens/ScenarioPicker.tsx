import { useCallback } from 'react';
import { View } from 'react-native';
import { getDemoScenario } from '../api';
import { DemoScenario } from '../contract/operations';
import { useLoad } from '../useLoad';
import { Button } from '../ui/Button';
import { Chips } from '../ui/Chips';
import { Text } from '../ui/Text';
const scenarios: [DemoScenario, string][] = [['regular', 'Регулярная забота'], ['onboarding', 'Первые 14 дней'], ['hospital', 'Госпитализация'], ['heavy', 'Тяжёлый уход']];
export function ScenarioPicker({ busy, choose, version }: { busy: boolean; choose: (value: DemoScenario) => Promise<void>; version: number }) {
  const { data, phase, reload } = useLoad(useCallback(async () => ({ value: await getDemoScenario(), version }), [version]));
  return <View style={{ marginTop: 24, gap: 8 }}>
    <Text style={{ paddingHorizontal: 20 }} font="eyebrow" size={11}>ДЕМО-СЦЕНАРИЙ</Text>
    <Chips wrap label="Демо-сценарий" items={scenarios} value={data?.value || null} disabled={busy || phase !== 'ready'} choose={value => { void choose(value).then(reload); }} />
    <Text size={13} style={{ paddingHorizontal: 20 }}>{data?.value === 'onboarding' ? 'Знакомство, архивы и план первых двух недель.' : data?.value === 'heavy' ? 'Демо: родитель заранее разрешил уход Ольге Смирновой. Отозванный доступ не открывается повторно.' : data?.value === 'hospital' ? 'Демо: острый эпизод и обновления куратора.' : 'Третий месяц заботы · стабильный режим.'}</Text>
    {phase === 'error' && <Button kind="plain" label="Повторить загрузку сценариев" onPress={reload} />}
  </View>;
}
