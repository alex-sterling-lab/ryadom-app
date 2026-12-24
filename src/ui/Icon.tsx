import Svg, { Path } from 'react-native-svg';
import { Kind } from '../contract/types';
import { colors } from '../theme';

const paths = {
  check: 'M4 12.5l5 5L20 6.5',
  question: 'M9 9a3 3 0 1 1 4.6 2.5c-1 .7-1.6 1.3-1.6 2.5M12 17.6v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  urgent: 'M12 9v4.5M12 17v.1M10.3 4.2L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0z',
  clock: 'M12 7v5.2l3.4 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  phone: 'M8.6 4H5.5A1.5 1.5 0 0 0 4 5.6C4.3 13.5 10.5 19.7 18.4 20A1.5 1.5 0 0 0 20 18.5v-3.1l-4.3-1.7-1.9 2.1a12.5 12.5 0 0 1-5.6-5.6l2.1-1.9L8.6 4z',
  home: 'M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H14.5v-6h-5v6H4.5a.5.5 0 0 1-.5-.5V11z',
  pulse: 'M3 12h4l2.5-7 5 14L17 12h4',
  message: 'M4 5.5h16v11.5h-9L6.5 20.5V17H4V5.5z',
  wallet: 'M4 7.5h16v12H4v-12zM4 7.5L15.5 4v3.5M16 13.5h.1',
  calendar: 'M4 6h16v14H4V6zM4 10.5h16M8.5 3.5V7M15.5 3.5V7',
  next: 'M9.5 6l6 6-6 6',
  back: 'M14.5 6l-6 6 6 6',
  person: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  close: 'M6 6l12 12M18 6L6 18',
  offline: 'M12 20h.1M8.5 16.4a5 5 0 0 1 7 0M5 12.9a10 10 0 0 1 5.2-2.7M19 12.9a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8a15 15 0 0 0-11.3-3.8M2 2l20 20',
  lock: 'M6 11h12v9H6v-9zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
};
export type IconName = keyof typeof paths;
export const kindIcon: Record<Kind, IconName> = { visit: 'home', checkup: 'pulse', call: 'phone', question: 'message', money: 'wallet', date: 'calendar', other: 'check' };

/** Значок всегда стоит рядом со словом, поэтому скрыт от VoiceOver. */
export function Icon({ name, size = 22, color = colors.text }: { name: IconName; size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden style={{ flexShrink: 0 }}>
      <Path d={paths[name]} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
