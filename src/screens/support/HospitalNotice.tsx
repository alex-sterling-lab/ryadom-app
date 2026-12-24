import { Hospital } from '../../contract/support';
import { moment } from '../../dates';
import { Block } from '../../ui/Block';
import { Badge } from '../../ui/Badge';
import { Text } from '../../ui/Text';
export const hospitalSteps = ['Вызов принят диспетчерской', 'Лечащий врач Илья Орлов выбрал стационар', 'Пациент в отделении', 'Ежедневная сводка врача'];
export function HospitalNotice({ value, tz }: { value?: Hospital | null; tz: string }) {
  if (!value?.active) return null;
  const stage = value.stage ?? 2;
  return <><Block title="Госпитализация" gap><Text heading font="title" size={30}>В стационаре</Text>
    {hospitalSteps.map((step, i) => <Text key={step}>{i + 1}. {step} · {i < stage ? 'Выполнено' : i === stage ? 'В процессе' : 'Следующий шаг'}</Text>)}
    <Text>Городская и платная скорая вызваны параллельно, анамнез передан. Профильная госпитализация согласована. Демо-события.</Text>
    <Badge pending>{stage === 2 ? 'Осмотр дежурного врача подтверждён' : 'Ежедневная сводка готовится'}</Badge>
    <Text size={18}>Где: {value.location}</Text><Text size={18}>Что происходит: {value.update}</Text><Text size={18}>Кто рядом: {value.companion}</Text>
    <Text>Следующее обновление — {value.next_update ? moment(value.next_update, tz) : 'сегодня в 18:00'}</Text>
    {value.updated_at && <Text size={18}>Обновление куратора · {moment(value.updated_at, tz)}</Text>}
  </Block><Block title="Логистика для семьи" gap><Text>{value.logistics || 'Демо-стационар, Самара · учебный адрес: ул. Примерная, 1. Посещения согласует куратор. Возьмите документы, зарядку, сменную одежду и список лекарств. Трансфер и отель для семьи организуем по запросу; условия согласуем отдельно.'}</Text></Block></>;
}
