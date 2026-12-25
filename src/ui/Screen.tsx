import { ReactNode, useRef } from 'react';
import { ScrollContext } from '../tour/Anchor';
import { useTour } from '../tour/store';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../strings';
import { colors, radius, size, space } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

interface Props {
  contentWidth?: number;
  phase: 'loading' | 'error' | 'ready'; offline?: boolean; onRetry: () => void;
  children?: ReactNode; footer?: ReactNode;
  /** Шапка для загрузки и ошибки, чтобы с них можно было уйти назад. */ top?: ReactNode;
  background?: string; textSize?: number;
  /** Экран внутри нижних вкладок: отступ снизу уже сделали вкладки. */ tabs?: boolean;
  /** Цвет последнего блока: продолжает его под системной полосой внизу. */ bottomColor?: string;
}
/** Общие состояния экранов: загрузка, ошибка, нет сети (ТЗ §9). «Пусто» пишет сам экран. */
export function Screen({ contentWidth = 560, phase, offline, onRetry, children, footer, top, background = colors.canvas, tabs, bottomColor, textSize = size.body }: Props) {
  const inset = useSafeAreaInsets();
  const bottom = tabs ? 0 : inset.bottom;
  const scroll = useRef<ScrollView>(null); const tour = useTour();
  // Место под карточку экскурсии, чтобы любой блок можно было прокрутить выше неё.
  const guide = tour.step === null ? 0 : tour.height + 16;
  return (
    <View style={[styles.root, { backgroundColor: background }]}>
      <View style={{ height: inset.top, backgroundColor: offline ? colors.questionBg : background }} />
      {offline && (
        <View style={styles.offline} accessibilityRole="alert">
          <Icon name="offline" color={colors.question} size={20} />
          <Text size={Math.max(size.small, textSize - 4)} color={colors.question} style={styles.fill}>{t.offline}</Text>
        </View>
      )}
      {phase !== 'ready' && !!top && <View style={[styles.column, { maxWidth: contentWidth }]}>{top}</View>}
      {phase === 'loading' && <Skeleton />}
      {phase === 'error' && (
        <View style={styles.error} accessibilityRole="alert">
          <Text heading font="title" size={Math.max(size.title, textSize)}>{t.loadFailed}</Text>
          <Text size={textSize} color={colors.muted}>{t.loadFailedHint}</Text>
          <Button label={t.retry} onPress={onRetry} textSize={textSize} style={styles.retry} />
        </View>
      )}
      {phase === 'ready' && (
        <ScrollContext.Provider value={scroll}><ScrollView ref={scroll} style={styles.fill} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.grow, guide > 0 && { paddingBottom: guide }]}>
          <View style={[styles.column, styles.grow, { maxWidth: contentWidth }]}>{children}</View>
          {!footer && bottom > 0 && <View style={{ height: bottom, backgroundColor: bottomColor }} />}
        </ScrollView></ScrollContext.Provider>
      )}
      {phase === 'ready' && footer && <View style={[styles.footer, { paddingBottom: space.m + bottom }]}><View style={[styles.column, { maxWidth: contentWidth }]}>{footer}</View></View>}
    </View>
  );
}
const heights = [24, 40, 40, 40, 40, 48, 148, 148];
function Skeleton() {
  return (
    <View style={[styles.column, styles.skeleton]} accessible accessibilityLabel={t.loading} accessibilityRole="progressbar">
      {heights.map((height, i) => <View key={i} style={[styles.block, { height, width: i === 0 ? '45%' : i === 4 ? '70%' : '100%' }]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1 }, fill: { flex: 1 }, grow: { flexGrow: 1, paddingBottom: 24 },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  offline: { flexDirection: 'row', gap: space.s, alignItems: 'center', backgroundColor: colors.questionBg, paddingHorizontal: space.l, paddingVertical: space.m },
  error: { flex: 1, justifyContent: 'center', padding: space.xl, gap: space.m, maxWidth: 560, width: '100%', alignSelf: 'center' },
  retry: { alignSelf: 'flex-start', marginTop: space.s, paddingHorizontal: space.xl },
  skeleton: { padding: space.xl, gap: space.m },
  block: { backgroundColor: colors.soft, borderRadius: radius.field },
  footer: { backgroundColor: colors.paper, borderTopWidth: 1, borderTopColor: colors.line, paddingHorizontal: space.xl, paddingTop: space.m },
});
