import { Pressable, View } from 'react-native';
import { caregiverId } from '../fixtures/support';
import { cardShadow, colors } from '../theme';
import { Button } from '../ui/Button';
import { Row } from '../ui/Row';
import { Text } from '../ui/Text';
import { stopTour } from './store';
import { useOpen } from './useOpen';

export function Final() {
  const open = useOpen();
  const child = { role: 'child' as const, path: '/home' as const };
  return <View accessibilityViewIsModal style={{ width: '100%', maxWidth: 536, borderRadius: 20, padding: 16, gap: 4, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, ...cardShadow }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Text heading font="title" size={24} style={{ flex: 1 }}>Что посмотреть ещё</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Закрыть карточку" onPress={stopTour} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Text size={22}>×</Text></Pressable>
    </View>
    <Row first title="Первые 14 дней с визиткой врача" onPress={() => void open.place(child, 'onboarding')} />
    <Row title="Госпитализация" onPress={() => void open.place(child, 'hospital')} />
    <Row title="Доступ сиделки" onPress={() => void open.place({ role: 'child', profileId: caregiverId, path: '/caregiver' }, 'heavy')} />
    <Button kind="plain" label="Запустить экскурсию снова" onPress={() => void open.step(0)} />
  </View>;
}
