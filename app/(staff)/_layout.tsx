import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gate } from '../../src/Gate';
import { colors } from '../../src/theme';
import { TabButton } from '../../src/ui/TabButton';
import { AppTabBar } from '../../src/ui/AppTabBar';
export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return <Gate of="curator"><Tabs tabBar={props => <AppTabBar {...props} staff />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas }, tabBarStyle: { height: 'auto', minHeight: 60 + bottom, backgroundColor: colors.tab, borderTopColor: colors.line } }}>
    <Tabs.Screen name="queue" options={{ title: 'Очередь', tabBarButton: props => <TabButton {...props} label="Очередь" icon="calendar" /> }} />
    <Tabs.Screen name="families" options={{ title: 'Семьи', tabBarButton: props => <TabButton {...props} label="Семьи" icon="person" /> }} />
    <Tabs.Screen name="family/[id]" options={{ href: null }} />
  </Tabs></Gate>;
}
