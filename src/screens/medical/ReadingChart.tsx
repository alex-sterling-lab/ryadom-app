import Svg, { Circle, Line, Polyline, Text as Label } from 'react-native-svg';
import { Reading } from '../../contract/medical';
import { colors, fonts } from '../../theme';
import { Text } from '../../ui/Text';
export function ReadingChart({ rows, unit, tz }: { rows: Reading[]; unit: string; tz: string }) {
  const pressure = rows[0].metric === 'pressure';
  const values = rows.flatMap(r => r.second === undefined ? [r.value] : [r.value, r.second]);
  const low = Math.floor(Math.min(...values) - 1), high = Math.ceil(Math.max(...values) + 1);
  const first = Date.parse(rows[0].at), last = Date.parse(rows[rows.length - 1].at);
  const x = (r: Reading) => 42 + (Date.parse(r.at) - first) * 236 / (last - first || 1);
  const y = (v: number) => 124 - (v - low) * 104 / (high - low);
  const ticks = [low, (low + high) / 2, high];
  const day = (r: Reading) => new Date(r.at).toLocaleDateString('ru-RU', { timeZone: tz, day: '2-digit', month: '2-digit' });
  return <>
    <Text>График · {unit.replace(/\.$/, '')}. По горизонтали — дата замера, по вертикали — значение.</Text>
    <Svg width="100%" height={180} viewBox="0 0 300 180" accessibilityLabel={`График показателей с ${day(rows[0])} по ${day(rows[rows.length - 1])}, ${unit}`}>
      {ticks.map(v => <Line key={`grid-${v}`} x1={42} x2={278} y1={y(v)} y2={y(v)} stroke={colors.divide} />)}
      {ticks.map(v => <Label key={v} x={36} y={y(v) + 5} textAnchor="end" fontFamily={fonts.ui} fontSize={14} fill={colors.muted}>{Number(v.toFixed(1))}</Label>)}
      <Line x1={42} x2={42} y1={20} y2={124} stroke={colors.muted} />
      <Line x1={42} x2={278} y1={124} y2={124} stroke={colors.muted} />
      <Polyline points={rows.map(r => `${x(r)},${y(r.value)}`).join(' ')} fill="none" stroke={colors.brand} strokeWidth={2} />
      {rows.map(r => <Circle key={r.id} cx={x(r)} cy={y(r.value)} r={3} fill={colors.brand} />)}
      {pressure && <Polyline points={rows.map(r => `${x(r)},${y(r.second!)}`).join(' ')} fill="none" stroke={colors.bronze} strokeWidth={2} />}
      {pressure && rows.map(r => <Circle key={r.id} cx={x(r)} cy={y(r.second!)} r={3} fill={colors.bronze} />)}
      <Label x={42} y={150} fontSize={14} fill={colors.muted}>{day(rows[0])}</Label>
      <Label x={278} y={150} fontSize={14} textAnchor="end" fill={colors.muted}>{day(rows[rows.length - 1])}</Label>
    </Svg>
    {pressure && <Text>Зелёная линия — верхнее, бронзовая — нижнее давление. Точные значения и время каждого замера ниже.</Text>}
  </>;
}
