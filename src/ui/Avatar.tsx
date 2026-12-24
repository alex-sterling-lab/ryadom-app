import { useState } from 'react';
import { Image, ImageSourcePropType, View } from 'react-native';
import { colors } from '../theme';
import { portraits } from './portraits';
import { Text } from './Text';
export function Avatar({ name, size = 44, image = portraits[name] }: { name: string; size?: number; image?: ImageSourcePropType }) {
  return <Portrait key={JSON.stringify([name, image])} name={name} size={size} image={image} />;
}
function Portrait({ name, size, image }: { name: string; size: number; image?: ImageSourcePropType }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size, borderRadius: size / 2, flexShrink: 0 };
  return image && !failed ? <Image source={image} accessibilityLabel={name} style={style} onError={() => setFailed(true)} /> : <View accessible accessibilityLabel={name} style={[style, { backgroundColor: colors.avatar, alignItems: 'center', justifyContent: 'center' }]}>
    <Text size={Math.round(size * 0.32)} color={colors.muted}>{name.split(' ').map(w => w[0]).slice(0, 2).join('')}</Text></View>;
}
