import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../strings';
import { colors, size, space, tap } from '../theme';
import { Icon } from './Icon';
import { Brand } from './Brand';
import { Text } from './Text';

type Home = '/home' | '/parent' | '/queue' | '/';
/** Заголовок экрана. back — куда вернуться, если экран открыт по прямой ссылке. */
export function TopBar({ title, back, staff }: { title: string; back?: Home; staff?: boolean }) {
  const router = useRouter();
  return (
    <View style={styles.bar}>
      <Brand staff={staff} />
      {back && (
        <Pressable accessibilityRole="button" accessibilityLabel={t.back} onPress={() => router.canGoBack() ? router.back() : router.replace(back)}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}><Icon name="back" size={24} /></Pressable>
      )}
      <Text heading font="title" size={size.title} style={styles.title}>{title}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  bar: { paddingHorizontal: space.xl, paddingTop: space.m, paddingBottom: space.s, gap: space.xs },
  back: { width: tap, height: tap, marginLeft: -space.m, alignItems: 'center', justifyContent: 'center' },
  title: { minWidth: 0 },
});
