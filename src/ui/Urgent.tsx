import { useState } from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { Block } from './Block';
import { Button } from './Button';
import { Row } from './Row';
import { CallSheet, Sheet } from './Sheet';
import { Text } from './Text';
export function Urgent({ compact = false }: { compact?: boolean }) {
  const [who, setWho] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const body = <>
    <Button kind="urgent" label="Позвонить диспетчеру 24/7" hint="Обычно отвечаем за 30 сек" icon="phone" onPress={() => setWho('Диспетчерская 24/7')} />
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Button kind="urgent" label="103 · Скорая" textSize={14} accessibilityLabel="103 · Скорая" onPress={() => setWho('Скорая, 103')} style={{ flex: 1, paddingHorizontal: 8 }} />
      <Button kind="urgent" label="112 · Экстренная" textSize={14} accessibilityLabel="112 · Экстренная помощь" onPress={() => setWho('112')} style={{ flex: 1, paddingHorizontal: 8 }} />
    </View>
    <Text size={13} color={colors.muted}>При прямой угрозе жизни сначала наберите 103 или 112 — мы подключимся параллельно</Text>
  </>;
  return <>
    {compact ? <View style={{ paddingHorizontal: 20, marginTop: 24 }}><Row first title="Срочная связь 24/7" meta="Дежурный диспетчер и 103/112" icon="phone" onPress={() => setExpanded(true)} /></View> : <Block title="Срочная связь 24/7" gap>{body}</Block>}
    {expanded && !who && <Sheet title="Срочная связь 24/7" onClose={() => setExpanded(false)}>{body}</Sheet>}
    {who && <CallSheet who={who} onClose={() => setWho(null)} />}
  </>;
}
