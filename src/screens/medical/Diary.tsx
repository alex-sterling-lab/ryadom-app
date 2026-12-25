import { useState } from 'react';
import { ReadingChart } from './ReadingChart';
import { api } from '../../api';
import { Metric, Reading } from '../../contract/medical';
import { Segments } from '../../ui/Segments';
import { Button } from '../../ui/Button';
import { Field } from '../../ui/Field';
import { Text } from '../../ui/Text';
const metrics: [Metric, string, string][] = [['pressure', 'Давление', 'мм рт. ст.'], ['sugar', 'Сахар', 'ммоль/л'], ['weight', 'Вес', 'кг']];
export function Diary({ id, readings, parent, saved, tz }: { id: string; readings: Reading[]; parent: boolean; saved: () => void; tz: string }) {
  const [metric, setMetric] = useState<Metric>('pressure'); const [value, setValue] = useState(''); const [second, setSecond] = useState('');
  const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const rows = readings.filter(r => r.metric === metric).sort((a, b) => a.at.localeCompare(b.at)).slice(-20);
  const unit = metrics.find(m => m[0] === metric)![2];
  const save = async () => {
    setBusy(true); setMessage('');
    try { await api.addReading(id, metric, Number(value.replace(',', '.')), metric === 'pressure' ? Number(second) : undefined); setValue(''); setSecond(''); setMessage('Показатель сохранён'); saved(); }
    catch { setMessage('Не удалось сохранить. Введите положительные числа; давление — целыми числами.'); } finally { setBusy(false); }
  };
  return <>
    <Text heading size={24}>Дневник показателей</Text>
    <Segments label="Показатель" items={metrics.map(([key, label]) => [key, label])} value={metric} choose={key => { setMetric(key); setValue(''); setSecond(''); setMessage(''); }} />
    <Text size={18}>{unit} · Записи без оценки и медицинских выводов.</Text>
    {parent ? <><Field label={metric === 'pressure' ? 'Верхнее давление' : 'Значение'} value={value} onChangeText={setValue} keyboardType="decimal-pad" style={{ fontSize: 24, minHeight: 56 }} />
      {metric === 'pressure' && <Field label="Нижнее давление" value={second} onChangeText={setSecond} keyboardType="number-pad" style={{ fontSize: 24, minHeight: 56 }} />}
      <Button label="Сохранить показатель" minHeight={56} disabled={busy || !value.trim() || metric === 'pressure' && !second.trim()} onPress={save} /></> : rows.length > 1 && <>
      <ReadingChart rows={rows} unit={unit} tz={tz} /></>}
    {!!message && <Text accessibilityRole="alert">{message}</Text>}
    {!rows.length && <Text>Записей пока нет.</Text>}
    {rows.slice().reverse().map(r => <Text key={r.id} size={18}>{new Date(r.at).toLocaleString('ru-RU', { timeZone: tz, day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} · {r.value}{r.second !== undefined ? ` / ${r.second}` : ''} {unit}</Text>)}
  </>;
}
