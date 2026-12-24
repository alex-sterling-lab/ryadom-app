import { useState } from 'react';
import Svg, { Rect, Line, Circle } from 'react-native-svg';
import { colors } from '../../theme';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
export function DemoAttachment({ busy, send }: { busy: boolean; send: (kind: 'photo_document' | 'photo_symptom') => void }) {
  const [kind, setKind] = useState<'photo_document' | 'photo_symptom'>('photo_document');
  return <>
    <Text size={18}>Готовые демо-вложения: схематические примеры документа и симптома, без данных людей.</Text>
    <Button kind="plain" minHeight={56} label="Пример документа" onPress={() => setKind('photo_document')} />
    <Button kind="plain" minHeight={56} label="Пример симптома" onPress={() => setKind('photo_symptom')} />
    <Text>{kind === 'photo_document' ? 'Демо-документ' : 'Демо-симптом'} · предпросмотр</Text>
    <AttachmentPreview kind={kind} />
    <Button label="Отправить выбранный пример врачу" minHeight={56} disabled={busy} onPress={() => send(kind)} />
  </>;
}

export function AttachmentPreview({ kind }: { kind: string }) { return (
    <Svg width="100%" height={140} viewBox="0 0 240 140" accessibilityLabel="Иллюстрация демо-вложения">
      <Rect x={40} y={5} width={160} height={130} rx={10} fill={colors.soft} />
      {kind === 'photo_document' ? [40, 60, 80, 100].map(y => <Line key={y} x1={60} y1={y} x2={180} y2={y} stroke={colors.muted} />) : <Circle cx={120} cy={70} r={25} fill={colors.questionBg} stroke={colors.bronze} />}
    </Svg>
); }
