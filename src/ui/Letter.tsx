import { View } from 'react-native';
import { colors, Tone } from '../theme';
import { Text } from './Text';
export function Letter({ mark, text = '', size = 32 }: { mark?: string | null; text?: string; tone?: Tone; size?: number }) {
  return <View style={{ gap: 12 }}>{!!mark && <Text heading font="title" size={size}>{mark}</Text>}{!!text && <Text color={colors.muted}>{text}</Text>}</View>;
}
