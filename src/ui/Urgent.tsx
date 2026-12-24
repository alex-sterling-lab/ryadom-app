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
    <Text font="strong" size={15}>Дежурный диспетчер 24/7</Text>
    <Text color={colors.muted}>Обычно отвечаем за 30 сек · круглосуточно</Text>
    <Text size={13} color={colors.muted}>При прямой угрозе жизни сначала наберите 103 или 112 — мы подключимся параллельно</Text>
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Button kind="urgent" label="103" hint="Скорая" accessibilityLabel="103 · Скорая" onPress={() => setWho('Скорая, 103')} style={{ flex: 1, paddingHorizontal: 8 }} />
      <Button kind="urgent" label="112" hint="Помощь" accessibilityLabel="112 · Экстренная помощь" onPress={() => setWho('112')} style={{ flex: 1, paddingHorizontal: 8 }} />
    </View>
    <Button kind="plain" label="Связаться с диспетчером" icon="phone" onPress={() => setWho('Диспетчерская 24/7')} />
  </>;
  return <>
    {compact ? <View style={{ paddingHorizontal: 20, marginTop: 24 }}><Row first title="Дежурный диспетчер 24/7" meta="Обычно отвечаем за 30 сек · 103 / 112" icon="phone" onPress={() => setExpanded(true)} /></View> : <Block title="Срочная связь 24/7" gap>{body}</Block>}
    {expanded && !who && <Sheet title="Срочная связь 24/7" onClose={() => setExpanded(false)}>{body}</Sheet>}
    {who && <CallSheet who={who} onClose={() => setWho(null)} />}
  </>;
}
