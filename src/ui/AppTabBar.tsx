import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { TabButton } from './TabButton';
import { TabSurface } from './TabSurface';
import { IconName } from './Icon';
const family: Record<string, [string, IconName]> = { home: ['Как дела?', 'home'], plan: ['План', 'calendar'], questions: ['Вопросы', 'message'], profile: ['Профиль', 'person'] };
const staffItems: Record<string, [string, IconName]> = { queue: ['Очередь', 'calendar'], families: ['Семьи', 'person'] };
export function AppTabBar({ state, navigation, staff }: BottomTabBarProps & { staff?: boolean }) {
  const { bottom } = useSafeAreaInsets(); const { fontScale } = useWindowDimensions();
  const [large, setLarge] = useState(fontScale > 1.5);
  const items = staff ? staffItems : family;
  const columns = staff || large ? 2 : 4;
  return <View style={[styles.root, { paddingBottom: bottom }]}><TabSurface />
    <View accessibilityRole="tablist" style={styles.row}>{state.routes.filter(r => items[r.name]).map(route => {
      const [label, icon] = items[route.name];
      const focused = state.routes[state.index].key === route.key;
      const selected = focused || !!staff && route.name === 'families' && state.routes[state.index].name.startsWith('family/');
      return <TabButton key={route.key} label={label} icon={icon} aria-selected={selected}
        onLabelHeight={height => setLarge(height > 24)} style={{ flexBasis: `${100 / columns}%`, flexGrow: 0 }}
        onPress={() => { const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true }); if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params); }} />;
    })}</View>
  </View>;
}
const styles = StyleSheet.create({
  root: { borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.tab },
  row: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', maxWidth: 560, alignSelf: 'center', minHeight: 60 },
});
