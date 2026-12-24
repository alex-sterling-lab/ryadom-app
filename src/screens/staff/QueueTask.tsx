import { View } from 'react-native';
import { Patient, Task } from '../../contract/types';
import { colors } from '../../theme';
import { sla } from '../../queue';
import { rubles, date } from '../../dates';
import { Badge } from '../../ui/Badge';
import { Row } from '../../ui/Row';
import { Text } from '../../ui/Text';
export function QueueTask({ task, patient, clock, done = false, open }: { task: Task; patient?: Patient; clock: number; done?: boolean; open: () => void }) {
  const profile = patient?.care_profile || 'chronic';
  return <View style={{ gap: 6, opacity: done ? 0.6 : 1 }}>
    <Row first title={`${done ? '✓ ' : ''}${task.title}`} meta={`${patient?.name || ''} · ${patient?.city || ''}`} onPress={open} />
    <Badge pending={profile === 'heavy'}>{profile === 'healthy' ? 'Здоровый' : profile === 'heavy' ? 'Тяжёлый' : 'Хронический'}</Badge>
    {!done && <Text size={13} color={colors.muted}>{sla(task, clock)}</Text>}
    {task.state === 'waiting_family' && <Text size={13}>{task.price_rub ? `${rubles(task.price_rub)} · ` : ''}Ждём плательщика{task.reply_by && patient ? ` · до ${date(task.reply_by, patient.tz)}` : ''}</Text>}
  </View>;
}
