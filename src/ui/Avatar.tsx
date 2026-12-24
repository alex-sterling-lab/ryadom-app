import { Image, ImageSourcePropType, View } from 'react-native';
import { colors } from '../theme';
import { Text } from './Text';
// Единственное место подключения портретов. Изображения ещё не предоставлены.
export const portraits: Record<string, ImageSourcePropType> = {};
export function Avatar({ name, size = 44, image = portraits[name] }: { name: string; size?: number; image?: ImageSourcePropType }) {
  const style = { width: size, height: size, borderRadius: size / 2 };
  return image ? <Image source={image} accessibilityLabel={name} style={style} /> : <View accessible accessibilityLabel={name} style={[style, { backgroundColor: colors.avatar, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }]}>
    <Text size={Math.round(size * 0.32)} color={colors.muted}>{name.split(' ').map(w => w[0]).slice(0, 2).join('')}</Text></View>;
}
