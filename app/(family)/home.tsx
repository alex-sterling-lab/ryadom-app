import { useLocalSearchParams } from 'expo-router';
import { readPreview } from '../../src/demo/preview';
import { HomeScreen } from '../../src/screens/Home';

export default function HomeRoute() {
  const { state } = useLocalSearchParams<{ state?: string }>();
  return <HomeScreen preview={readPreview(state)} />;
}
