import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { time } from '../dates';
import { colors } from '../theme';
import { Text } from './Text';
export function Brand({ parent, staff, clock = false }: { parent?: boolean; staff?: boolean; clock?: boolean }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { if (!clock) return; const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, [clock]);
  return <View style={{ gap: 10 }}><Text size={10} color={colors.muted} style={{ letterSpacing: 1 }}>{`ЕС-КЛИНИКА · ${parent ? 'ЗАБОТА' : staff ? 'ПАНЕЛЬ КУРАТОРА' : 'MEDICAL FAMILY OFFICE'}`}</Text>
    {clock && <Text size={13} color={colors.muted}>{`Самара${parent ? ' ·' : ', сейчас'} ${time(new Date(now).toISOString(), 'Europe/Samara')}${parent ? '' : ' · +3°C'}`}</Text>}</View>;
}
