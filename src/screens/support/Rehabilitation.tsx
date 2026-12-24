import { useState } from 'react';
import { View } from 'react-native';
import { RehabGoal } from '../../contract/support';
import { date } from '../../dates';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
export function Rehabilitation({ goals, editable, busy, save, tz }: { goals: RehabGoal[]; editable: boolean; busy: boolean; save: (id: string, value: number) => void; tz: string }) {
  return <><Text size={18}>Демонстрационные цели. Индивидуальный план и нагрузку определяет врач.</Text>
    {goals.map(goal => <Goal key={goal.id} goal={goal} editable={editable} busy={busy} save={save} tz={tz} />)}
  </>;
}
function Goal({ goal, editable, busy, save, tz }: { goal: RehabGoal; editable: boolean; busy: boolean; save: (id: string, value: number) => void; tz: string }) {
  const [input, setInput] = useState(String(goal.current));
  const current = Number(input); const valid = input.trim() !== '' && Number.isInteger(current) && current >= 0 && current <= goal.target;
  return <View style={{ gap: 12 }}>
    <Text heading size={22}>{goal.title}</Text><Text size={18}>{goal.current} из {goal.target} {goal.unit} · до {date(goal.due_at, tz)}</Text>
    {goal.current === goal.target && <Text size={18}>Цель достигнута</Text>}
    {editable && <><Field label={`Выполнено: ${goal.title}`} value={input} onChangeText={setInput} keyboardType="number-pad" style={{ fontSize: 22 }} help={`Целое число от 0 до ${goal.target}`} />
      <Button label={`Сохранить: ${goal.title}`} minHeight={56} disabled={busy || !valid} onPress={() => save(goal.id, current)} /></>}
  </View>;
}
