import { View } from 'react-native';
import { colors } from '../theme';
import { Text } from './Text';
export function Badge({ children, pending = false }: { children: string; pending?: boolean }) {
  return <View style={{ alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 12, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: pending ? colors.questionBg : colors.okBg }}>
    <Text size={12} font="strong" color={pending ? colors.question : colors.ok}>{children}</Text></View>;
}
