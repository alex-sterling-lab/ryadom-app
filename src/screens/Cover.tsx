import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { getDemoScenario, setDemoScenario } from '../api';
import { stopTour } from '../tour/store';
import { useOpen } from '../tour/useOpen';
import { colors } from '../theme';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';

const team = ['Марина Ветрова', 'Илья Орлов', 'Елена Павловна Соколова'];
export function CoverScreen() {
  const router = useRouter(); const open = useOpen(); const [failed, setFailed] = useState(false);
  const compact = useWindowDimensions().height < 700; const face = compact ? 48 : 64;
  const free = async () => {
    stopTour(); setFailed(false);
    try { if (await getDemoScenario() !== 'regular') await setDemoScenario('regular'); router.push('/roles'); } catch { setFailed(true); }
  };
  return <Screen phase="ready" onRetry={() => undefined}>
    <View style={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: compact ? 16 : 32, gap: compact ? 10 : 20 }}>
      <Text size={10} color={colors.muted} style={{ letterSpacing: 1 }}>ЕС-КЛИНИКА · MEDICAL FAMILY OFFICE</Text>
      <Text heading font="title" size={compact ? 28 : 38} style={{ marginTop: compact ? 4 : 24 }}>Спокойствие за родителей — в одном касании</Text>
      <Text size={compact ? 14 : 16} color={colors.muted}>Интерактивный концепт приложения «Забота о родителях» для семьи, самого родителя и команды клиники.</Text>
      <View style={{ marginTop: compact ? 0 : 12, gap: compact ? 6 : 12 }}>
        <View style={{ flexDirection: 'row' }}>{team.map((name, i) => <View key={name} style={{ marginLeft: i ? -14 : 0, borderRadius: 40, borderWidth: 3, borderColor: colors.canvas }}><Avatar name={name} size={face} /></View>)}</View>
        <Text size={13} color={colors.muted}>Личный врач · Местный терапевт · Куратор 24/7</Text>
      </View>
      <View style={{ marginTop: 'auto', paddingTop: compact ? 8 : 24, gap: compact ? 8 : 10 }}>
        <Button label="Показать историю за 2 минуты" minHeight={54} style={{ borderRadius: 16 }} onPress={() => void open.step(0)} />
        <Button kind="plain" label="Открыть свободно" minHeight={50} style={{ borderRadius: 16, backgroundColor: colors.selected }} onPress={() => void free()} />
        {failed && <Text accessibilityRole="alert">Не удалось открыть. Попробуйте ещё раз.</Text>}
        <Text size={12} color={colors.faint} style={{ textAlign: 'center', marginTop: 6 }}>Интерактивный концепт · все персонажи и ситуации вымышлены</Text>
      </View>
    </View>
  </Screen>;
}
