import { Pressable, View } from 'react-native';
import { Patient, Task } from '../../contract/types';
import { colors } from '../../theme';
import { deadline, sla } from '../../queue';
import { Badge } from '../../ui/Badge';
import { Text } from '../../ui/Text';
export function QueueTask({ task, patient, clock, done = false, open }: { task: Task; patient?: Patient; clock: number; done?: boolean; open: () => void }) {
  const profile = patient?.care_profile || 'chronic', at = deadline(task);
  const delta = at ? Date.parse(at) - clock : Infinity;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${task.title}. ${patient?.name} · ${patient?.city}`} onPress={open} style={{ gap: 4, paddingVertical: 8, opacity: done ? 0.6 : 1 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Text font="strong" size={14} style={{ flex: 1 }}>{done ? '✓ ' : ''}{task.title}</Text><Badge pending={profile === 'heavy'}>{profile === 'healthy' ? 'Здоровый' : profile === 'heavy' ? 'Тяжёлый' : 'Хронический'}</Badge></View>
    <Text size={13}>{patient?.name} · {patient?.city}</Text>
    {!done && <Text size={12} color={delta < 0 ? colors.urgent : delta < 900000 ? colors.bronze : colors.muted}>{task.state === 'waiting_family' ? 'Ждём семью · ' : ''}{sla(task, clock)}</Text>}
  </Pressable>;
}
