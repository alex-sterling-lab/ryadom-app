import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { time } from '../dates';
import { colors } from '../theme';
import { Patient } from '../contract/types';
import { selectedPatient, selectPatient } from '../family-selection';
import { Segments } from './Segments';
import { Text } from './Text';
export function ParentPicker({ parents, clock = false }: { parents: Patient[]; clock?: boolean }) {
  const current = selectedPatient(parents); const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!clock) return; const timer = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(timer); }, [clock]);
  const segments = <Segments label="Выбор родителя" items={parents.map(p => [p.id, p.relation_label])} value={current?.id || ''} choose={selectPatient} />;
  if (clock && current) return <View style={{ paddingHorizontal: 20, marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
    <View style={{ width: 150 }}>{segments}</View>
    <Text size={13} color={colors.muted}>{`${current.city} · ${time(new Date(now).toISOString(), current.tz)} · +3°C`}</Text>
  </View>;
  return <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 8 }}>
    {segments}
    {current && <Text size={14}>{current.name} · {current.city}</Text>}
  </View>;
}
