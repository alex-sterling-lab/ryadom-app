import { View } from 'react-native';
import { Patient } from '../contract/types';
import { selectedPatient, selectPatient } from '../family-selection';
import { Button } from './Button';
import { Text } from './Text';
export function ParentPicker({ parents }: { parents: Patient[] }) {
  const current = selectedPatient(parents);
  return <View style={{ paddingHorizontal: 20, marginTop: 16, gap: 8 }}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{parents.map(p => <Button key={p.id} kind={current?.id === p.id ? 'primary' : 'plain'} minHeight={52} label={`${current?.id === p.id ? '✓ ' : ''}${p.relation_label}`} accessibilityLabel={`Выбрать: ${p.relation_label}`} onPress={() => selectPatient(p.id)} />)}</View>
    {current && <Text size={14}>{current.name} · {current.city}</Text>}
  </View>;
}
