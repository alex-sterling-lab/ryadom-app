import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gate } from '../../src/Gate';
import { tabs } from '../../src/strings';
import { AppTabBar } from '../../src/ui/AppTabBar';
import { colors } from '../../src/theme';
import { IconName } from '../../src/ui/Icon';
import { TabButton } from '../../src/ui/TabButton';

const items: { name: keyof typeof tabs; icon: IconName }[] = [
  { name: 'home', icon: 'home' }, { name: 'plan', icon: 'calendar' }, { name: 'questions', icon: 'message' }, { name: 'profile', icon: 'person' },
];
export default function FamilyLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Gate of="child">
      <Tabs tabBar={props => <AppTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.canvas }, tabBarStyle: { height: 'auto', minHeight: 60 + bottom, backgroundColor: colors.tab, borderTopColor: colors.line, elevation: 0 } }}>
        {items.map(({ name, icon }) => (
          <Tabs.Screen key={name} name={name} options={{ title: tabs[name], tabBarAccessibilityLabel: tabs[name], tabBarButton: props => <TabButton {...props} label={tabs[name]} icon={icon} /> }} />
        ))}
      </Tabs>
    </Gate>
  );
}
