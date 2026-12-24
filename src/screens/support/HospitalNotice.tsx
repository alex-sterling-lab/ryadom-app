import { Hospital } from '../../contract/support';
import { moment } from '../../dates';
import { Block } from '../../ui/Block';
import { Text } from '../../ui/Text';
export function HospitalNotice({ value, tz }: { value?: Hospital | null; tz: string }) {
  if (!value?.active) return null;
  return <Block title="Госпитализация" gap><Text heading font="title" size={30}>В стационаре</Text>
    <Text size={18}>Где: {value.location}</Text><Text size={18}>Что происходит: {value.update}</Text><Text size={18}>Кто рядом: {value.companion}</Text>
    {value.updated_at && <Text size={18}>Обновление куратора · {moment(value.updated_at, tz)}</Text>}
  </Block>;
}
