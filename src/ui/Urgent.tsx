import { useState } from 'react';
import { colors } from '../theme';
import { Block } from './Block';
import { Button } from './Button';
import { CallSheet } from './Sheet';
import { Text } from './Text';
export function Urgent() {
  const [who, setWho] = useState<string | null>(null);
  return <><Block title="Срочная связь 24/7" gap><Text font="strong" size={15}>Диспетчерская клиники 24/7</Text><Text color={colors.muted}>Ответ за 30 секунд · круглосуточно</Text>
    <Button kind="urgent" label="Связаться" icon="phone" onPress={() => setWho('Диспетчерская 24/7')} />
    <Text size={13} color={colors.muted}>При прямой угрозе жизни сначала наберите 103 или 112 — мы подключимся параллельно</Text>
    <Button kind="plain" label="103 · Скорая" onPress={() => setWho('Скорая, 103')} /><Button kind="plain" label="112 · Экстренная помощь" onPress={() => setWho('112')} />
  </Block>{who && <CallSheet who={who} onClose={() => setWho(null)} />}</>;
}
