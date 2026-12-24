import { View } from 'react-native';
import { useState } from 'react';
import { api } from '../../api';
import { AccessMember } from '../../contract/api';
import { Id } from '../../contract/types';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
import { phone } from '../../ui/phone';

export function Access({ id, members, onSaved }: { id: Id; members: AccessMember[]; onSaved: () => void }) {
  const [selected, setSelected] = useState<AccessMember | null>(null); const [basis, setBasis] = useState(''); const [error, setError] = useState(false);
  const save = async () => { if (!selected || !basis.trim()) return; try { await api.setAccess(id, selected.profile_id, !selected.access_open, basis); setSelected(null); setBasis(''); setError(false); onSaved(); } catch { setError(true); } };
  return <>{members.map(m => <View key={m.profile_id}><Text>{m.name} · {phone(m.phone)} · {m.access_open ? 'Доступ открыт' : 'Доступ закрыт'}</Text><Button kind="plain" label={`Изменить доступ: ${m.name}`} onPress={() => { setSelected(m); setBasis(''); setError(false); }} /></View>)}
    {selected && <><Text>{selected.access_open ? 'Закрыть' : 'Открыть'} доступ: {selected.name}</Text><Field label="Основание по просьбе родителя" value={basis} onChangeText={setBasis} multiline />{error && <Text>Не удалось сохранить.</Text>}<Button label="Сохранить доступ" disabled={!basis.trim()} onPress={save} /></>}
  </>;
}
