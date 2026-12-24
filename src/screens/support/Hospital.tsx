import { useState } from 'react';
import { Hospital as HospitalData } from '../../contract/support';
import { date } from '../../dates';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
export function Hospital({ value, curator, busy, save, tz }: { value: HospitalData; curator: boolean; busy: boolean; save: (value: Omit<HospitalData, 'updated_at'>) => void; tz: string }) {
  const [location, setLocation] = useState(value.location);
  const [update, setUpdate] = useState(value.update);
  const [companion, setCompanion] = useState(value.companion);
  const complete = !!location.trim() && !!update.trim() && !!companion.trim();
  return <>
    <Text heading size={24}>{value.active ? 'Режим госпитализации включён' : 'Режим госпитализации выключен'}</Text>
    {value.active && <><Text size={18}>Где: {value.location}</Text><Text size={18}>Что происходит: {value.update}</Text><Text size={18}>Кто рядом: {value.companion}</Text></>}
    {value.updated_at && <Text>Обновлено куратором · {date(value.updated_at, tz)}</Text>}
    {curator ? <>
      <Field label="Где находится родитель" value={location} onChangeText={setLocation} maxLength={300} />
      <Field label="Что происходит" value={update} onChangeText={setUpdate} maxLength={300} multiline />
      <Field label="Кто рядом" value={companion} onChangeText={setCompanion} maxLength={300} />
      <Button label={value.active ? 'Обновить госпитализацию' : 'Включить режим госпитализации'} minHeight={56} disabled={busy || !complete} onPress={() => save({ active: true, location, update, companion })} />
      {value.active && <Button kind="plain" label="Выключить режим госпитализации" minHeight={56} disabled={busy} onPress={() => save({ active: false, location, update, companion })} />}
    </> : <Text size={18}>Режим включает и обновляет куратор. Изменения увидят близкие с открытым доступом.</Text>}
  </>;
}
