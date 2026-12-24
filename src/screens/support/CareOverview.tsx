import { CareDay } from '../../contract/support';
import { Text } from '../../ui/Text';
export function CareOverview({ day }: { day?: CareDay }) {
  if (!day) return null;
  return <><Text heading size={24}>Уход сегодня</Text>
    <Text>Лекарства: отмечено {day.medicines.filter(m => m.done).length} из {day.medicines.length}. Все назначения в демо вымышлены.</Text>
    {day.medicines.map(m => <Text key={m.id}>{m.time} · {m.name} · {m.dose} · {m.done ? 'Выполнено' : 'В плане'}</Text>)}
    {day.readings.map(r => <Text key={r.id}>{r.metric === 'pressure' ? 'Давление' : r.metric === 'sugar' ? 'Сахар' : 'Температура'}: {r.value}{r.second !== undefined ? `/${r.second}` : ''} {r.metric === 'pressure' ? 'мм рт. ст.' : r.metric === 'sugar' ? 'ммоль/л' : '°C'}</Text>)}
    {day.reports.map(r => <Text key={r.id}>Отчёт смены: {r.text}{r.photo ? '\nФото прикреплено' : ''}</Text>)}
  </>;
}
