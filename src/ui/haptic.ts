import { Platform } from 'react-native';
import { impactAsync, ImpactFeedbackStyle } from 'expo-haptics';

export async function haptic() {
  if (Platform.OS === 'web') return;
  try { await impactAsync(ImpactFeedbackStyle.Light); } catch { /* Устройство без поддержки. */ }
}
