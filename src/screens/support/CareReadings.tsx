import { useState } from 'react';
import { CareMetric, CareReading } from '../../contract/support';
import { Button } from '../../ui/Button';
import { Segments } from '../../ui/Segments';
import { View } from 'react-native';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
import { moment } from '../../dates';
const metrics: [CareMetric, string, string][] = [['pressure', 'Давление', 'мм рт. ст.'], ['sugar', 'Сахар', 'ммоль/л'], ['temperature', 'Температура', '°C']];
export function CareReadings({ items, busy, save, tz }: { items: CareReading[]; busy: boolean; save: (metric: CareMetric, value: number, second?: number) => Promise<boolean>; tz: string }) {
  const [metric, setMetric] = useState<CareMetric>('pressure');
  const [value, setValue] = useState(''); const [second, setSecond] = useState('');
  const number = Number(value.replace(',', '.')); const bottom = Number(second);
  const valid = value.trim() !== '' && Number.isFinite(number) && number > 0 && (metric !== 'pressure' || Number.isInteger(number) && Number.isInteger(bottom) && bottom > 0 && bottom < number);
  const send = async () => { if (await save(metric, number, metric === 'pressure' ? bottom : undefined)) { setValue(''); setSecond(''); } };
  return <><Text heading size={24}>Замеры</Text>
    <Segments label="Вид замера" items={metrics.map(([key, label]) => [key, label])} value={metric} disabled={busy} choose={key => { setMetric(key); setValue(''); setSecond(''); }} />
    <View style={{ flexDirection: 'row', gap: 12 }}><View style={{ flex: 1 }}><Field label={metric === 'pressure' ? 'Верхнее' : metric === 'sugar' ? 'Сахар, ммоль/л' : 'Температура, °C'} placeholder={metric === 'pressure' ? '125' : ''} keyboardType="decimal-pad" value={value} onChangeText={setValue} /></View>
    {metric === 'pressure' && <View style={{ flex: 1 }}><Field label="Нижнее" placeholder="80" keyboardType="number-pad" value={second} onChangeText={setSecond} /></View>}</View>
    <Button label="Сохранить замер" disabled={busy || !valid} onPress={send} minHeight={56} />
    {items.map(item => <Text key={item.id} size={18}>{metrics.find(m => m[0] === item.metric)?.[1]}: {item.value}{item.second !== undefined ? `/${item.second}` : ''} {metrics.find(m => m[0] === item.metric)?.[2]} · {moment(item.at, tz)}</Text>)}
  </>;
}
