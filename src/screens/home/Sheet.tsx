import { Pressable, View } from 'react-native';
import { Patient } from '../../contract/types';
import { space, Tone } from '../../theme';
import { Brand } from '../../ui/Brand';
import { Text } from '../../ui/Text';
import { Day } from './days';
import { Button } from '../../ui/Button';
export function Head({ patient }: { patient: Patient }) {
  return <View style={{ paddingHorizontal: space.xl, paddingTop: 16 }}><Brand clock /></View>;
}
export function Parents({ parents, index, onSwitch }: { parents: Patient[]; index: number; onSwitch: (index: number) => void }) {
  if (parents.length < 2) return null;
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 20 }}>{parents.map((p, i) => <Pressable key={i} accessibilityRole="tab" accessibilityState={{ selected: i === index }} onPress={() => onSwitch(i)} style={{ minHeight: 44, padding: 12 }}><Text>{p.relation_label}</Text></Pressable>)}</View>;
}
export function DayLetter({ day, reschedule }: { day: Day; tone?: Tone; reschedule?: () => void }) {
  return <View style={{ gap: 8 }}><Text font="strong">{day.mark || day.sign[0] || day.name}</Text><Text>{day.text}</Text>{day.more.map((m, i) => <View key={i}><Text font="strong">{m.title}</Text><Text>{m.text}</Text></View>)}
    {day.visit && reschedule && <Button kind="plain" label="Перенести визит" onPress={reschedule} />}</View>;
}
