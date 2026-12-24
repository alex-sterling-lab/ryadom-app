import { Platform } from 'react-native';
// Единая палитра редизайна. Цвета экранов задаются только здесь.
export const colors = {
  canvas: '#F8F6F2', paper: '#FFFFFF', soft: '#F2EFE9',
  text: '#1C1917', muted: '#6B655E', faint: '#9C958C', eyebrow: '#78716C',
  brand: '#1D3B32', pressed: '#152C25', bronze: '#9A7B56', accent: '#F2EFE9',
  ok: '#255245', okBg: '#EBF2EF', question: '#8A5E2B', questionBg: '#F7EFE4',
  urgent: '#7A1F2B', urgentPressed: '#5E1620', urgentBg: '#F2EFE9', destructive: '#8F2D36',
  avatar: '#EBE6DC', selected: '#EFECE6', inactive: '#8C857D', disabled: '#D8D3CA',
  line: 'rgba(28, 25, 23, 0.08)', divide: 'rgba(28, 25, 23, 0.08)',
  fieldLine: 'rgba(28, 25, 23, 0.12)', scrim: 'rgba(28, 25, 23, 0.4)',
  shadow: 'rgba(28, 25, 23, 0.04)', tab: 'rgba(248, 246, 242, 0.94)',
} as const;
export const cardShadow = { boxShadow: '0 4px 16px ' + colors.shadow };
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28 } as const;
export const radius = { field: 14, pill: 14, card: 18, sheet: 24 } as const;
export const tap = 44;
export const parentTap = 56;
export const size = { small: 14, body: 16, lead: 20, title: 32, huge: 34 } as const;
export const parentSize = { body: 18, lead: 22, title: 32 } as const;
const fallback = Platform.OS === 'web' ? 'Georgia, serif' : 'Georgia';
export const fonts = {
  ui: 'GolosText_400Regular', strong: 'GolosText_500Medium', eyebrow: 'GolosText_600SemiBold',
  voice: 'GolosText_400Regular', number: 'GolosText_500Medium',
  title: Platform.OS === 'web' ? 'CormorantGaramond_600SemiBold, Georgia, serif' : 'CormorantGaramond_600SemiBold', editorial: Platform.OS === 'web' ? 'CormorantGaramond_500Medium, Georgia, serif' : 'CormorantGaramond_500Medium', fallback,
} as const;
export type Font = keyof typeof fonts;
export type Tone = 'ok' | 'question' | 'urgent' | 'stale';
export const tones: Record<Tone, { ink: string; bg: string; bar: string }> = {
  ok: { ink: colors.ok, bg: colors.paper, bar: colors.line },
  question: { ink: colors.question, bg: colors.paper, bar: colors.line },
  urgent: { ink: colors.text, bg: colors.paper, bar: colors.line },
  stale: { ink: colors.muted, bg: colors.paper, bar: colors.line },
};
