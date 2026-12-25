import { CormorantGaramond_500Medium } from '@expo-google-fonts/cormorant-garamond/500Medium';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { GolosText_400Regular } from '@expo-google-fonts/golos-text/400Regular';
import { GolosText_500Medium } from '@expo-google-fonts/golos-text/500Medium';
import { GolosText_600SemiBold } from '@expo-google-fonts/golos-text/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { colors } from '../src/theme';
import { Guide } from '../src/tour/Guide';
export default function RootLayout() {
  const [loaded, failed] = useFonts({ CormorantGaramond_500Medium, CormorantGaramond_600SemiBold, GolosText_400Regular, GolosText_500Medium, GolosText_600SemiBold });
  if (!loaded && !failed) return null;
  return <View style={{ flex: 1 }}><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} /><Guide /></View>;
}
