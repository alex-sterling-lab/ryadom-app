import { Stack } from 'expo-router';
import { Gate } from '../../src/Gate';
import { colors } from '../../src/theme';

export default function Layout() {
  return <Gate of="parent"><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} /></Gate>;
}
