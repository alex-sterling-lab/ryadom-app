import { useState } from 'react';
import { SupportRecord } from '../../contract/support';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
export function CaregiverAccess({ value, parent, busy, save }: { value: SupportRecord['caregiver']; parent: boolean; busy: boolean; save: (open: boolean) => void }) {
  const [confirm, setConfirm] = useState(false);
  return <>
    <Text heading size={24}>Доступ сиделки</Text><Text size={18}>{value.name} · {value.access_open ? 'Доступ открыт родителем' : 'Доступ закрыт'}</Text>
    <Text size={18}>Сиделке доступны имя подопечного, чек-лист безопасности квартиры и связь с куратором. Медкарта, расходы и переписка семьи закрыты.</Text>
    {parent ? confirm ? <>
      <Text size={18}>{value.access_open ? 'Закрыть доступ сиделке? Проверенные пункты сохранятся.' : `Разрешить доступ: ${value.name}? Согласие можно отозвать здесь в любой момент.`}</Text>
      <Button label={value.access_open ? 'Да, закрыть доступ сиделке' : 'Согласиться и открыть доступ сиделке'} minHeight={56} disabled={busy} onPress={() => { save(!value.access_open); setConfirm(false); }} />
      <Button kind="plain" label="Отмена" minHeight={56} disabled={busy} onPress={() => setConfirm(false)} />
    </> : <Button kind="plain" label={value.access_open ? 'Закрыть доступ сиделке' : 'Разрешить доступ сиделке'} minHeight={56} onPress={() => setConfirm(true)} /> : <Text size={18}>Доступ выдаёт и отзывает только сам родитель.</Text>}
  </>;
}
