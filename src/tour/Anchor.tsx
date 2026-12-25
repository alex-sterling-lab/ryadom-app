import { createContext, ReactNode, RefObject, useCallback, useContext, useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';
import { getTour, useTour } from './store';

export const ScrollContext = createContext<RefObject<ScrollView | null> | null>(null);
/** Прокручивает экран к блоку, о котором сейчас рассказывает экскурсия. */
export function TourAnchor({ step, children }: { step: number; children: ReactNode }) {
  const scroll = useContext(ScrollContext); const tour = useTour(); const y = useRef<number | null>(null);
  const move = useCallback(() => {
    if (getTour().step === step && y.current !== null) scroll?.current?.scrollTo({ y: y.current, animated: true });
  }, [scroll, step]);
  useEffect(() => { const timer = setTimeout(move, 350); return () => clearTimeout(timer); }, [move, tour.step]);
  return <View onLayout={e => { y.current = e.nativeEvent.layout.y; move(); }}>{children}</View>;
}
