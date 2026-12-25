import { useRouter } from 'expo-router';
import { start } from '../strings';
import { stopTour } from '../tour/store';
import { Button } from './Button';

/** Выход к выбору роли (демо). */
export function Leave({ textSize, parent }: { textSize?: number; parent?: boolean }) {
  const router = useRouter();
  return <Button kind={parent ? "text" : "plain"} minHeight={parent ? 56 : undefined} label={parent ? "Сменить режим" : start.leave} textSize={textSize} onPress={() => { if (router.canDismiss()) router.dismissAll(); stopTour(); router.replace('/roles'); }} />;
}
