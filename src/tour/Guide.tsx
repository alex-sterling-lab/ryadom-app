import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Text } from '../ui/Text';
import { Final } from './Final';
import { steps } from './steps';
import { setTour, stopTour, useTour } from './store';
import { useOpen } from './useOpen';

const soft = 'rgba(255, 255, 255, 0.88)';
/** Плавающая карточка-гид: экран под ней остаётся рабочим, серой подложки нет. */
export function Guide() {
  const tour = useTour(); const path = usePathname(); const { bottom } = useSafeAreaInsets(); const open = useOpen();
  const outside = path === '/' || path === '/roles';
  useEffect(() => { if (outside && tour.final) stopTour(); }, [outside, tour.final]);
  if (outside || (tour.step === null && !tour.final)) return null;
  const tabs = !['/parent', '/caregiver'].includes(path);
  const place = { bottom: bottom + (tabs ? 68 : 8) };
  if (tour.final) return <View style={[styles.wrap, place]} pointerEvents="box-none"><Final /></View>;
  const index = tour.step!, step = steps[index], last = index === steps.length - 1;
  const link = (label: string, onPress: () => void, filled = false, off = false) => <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={off} onPress={onPress} style={[styles.button, filled && styles.filled, off && { opacity: 0.35 }]}>
    <Text font="strong" size={13} color={filled ? colors.brand : colors.paper}>{label}</Text></Pressable>;
  return <View style={[styles.wrap, place]} pointerEvents="box-none">
    <View style={[styles.card, tour.collapsed && styles.pill]} onLayout={e => setTour({ height: Math.ceil(e.nativeEvent.layout.height) })}>
      <View style={styles.row}>
        <Text font="eyebrow" size={11} color={soft} style={{ flex: 1, letterSpacing: 1 }}>{`ШАГ ${index + 1} ИЗ ${steps.length}`}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={tour.collapsed ? 'Развернуть подсказку' : 'Свернуть подсказку'} onPress={() => setTour({ collapsed: !tour.collapsed })} style={styles.icon}><Text size={16} color={colors.paper}>{tour.collapsed ? '▴' : '▾'}</Text></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Закрыть экскурсию" onPress={stopTour} style={styles.icon}><Text size={22} color={colors.paper}>×</Text></Pressable>
      </View>
      {!tour.collapsed && <>
        <Text font="strong" size={16} color={colors.paper}>{step.title}</Text>
        <Text size={13} color={soft}>{step.text}</Text>
        {index === 1 && <View style={{ flexDirection: 'row' }}>{link('Открыть отчёт месяца', () => setTour({ report: true, collapsed: true }))}</View>}
        {last ? <View style={{ gap: 6 }}>{link('Перейти в свободный просмотр', () => setTour({ step: null, final: true, height: 0 }), true)}<View style={{ flexDirection: 'row' }}>{link('Назад', () => void open.step(index - 1))}</View></View>
          : <View style={styles.row}>
            <View style={[styles.row, { flex: 1 }]}>{steps.map((s, i) => <View key={s.title} style={[styles.dot, i === index && styles.dotOn]} />)}</View>
            {link('Назад', () => void open.step(index - 1), false, index === 0)}{link('Дальше →', () => void open.step(index + 1), true)}
          </View>}
      </>}
    </View>
  </View>;
}
const blur = (Platform.OS === 'web' ? { backdropFilter: 'blur(14px)' } : {}) as ViewStyle;
const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  card: { width: '100%', maxWidth: 536, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, gap: 6, backgroundColor: 'rgba(29, 59, 50, 0.94)', boxShadow: '0 8px 24px rgba(28, 25, 23, 0.18)', ...blur },
  pill: { paddingVertical: 4 }, row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon: { width: 36, height: 32, alignItems: 'center', justifyContent: 'center' },
  button: { minHeight: 36, paddingHorizontal: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.14)' },
  filled: { backgroundColor: colors.paper },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255, 255, 255, 0.35)' }, dotOn: { width: 16, backgroundColor: colors.paper },
});
