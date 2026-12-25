import { createContext, ReactNode, RefObject, useCallback, useContext, useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { getTour, useTour } from './store';

export const ScrollContext = createContext<RefObject<ScrollView | null> | null>(null);
/** Прокручивает экран к блоку, о котором сейчас рассказывает экскурсия. */
export function TourAnchor({ step, children }: { step: number; children: ReactNode }) {
  const scroll = useContext(ScrollContext); const tour = useTour(); const y = useRef<number | null>(null); const node = useRef<View>(null);
  const move = useCallback(() => {
    const top = (node.current as unknown as { offsetTop?: number } | null)?.offsetTop ?? y.current;
    if (getTour().step === step && top !== null) scroll?.current?.scrollTo({ y: top, animated: true });
  }, [scroll, step]);
  useEffect(() => { const timers = [350, 1000].map(ms => setTimeout(move, ms)); return () => timers.forEach(clearTimeout); }, [move, tour.step, tour.collapsed]);
  // В вебе берём положение из DOM: блоки выше догружаются позже и сдвигают якорь без события layout.
  return <View ref={node} onLayout={e => { y.current = e.nativeEvent.layout.y; move(); }}>{children}</View>;
}
