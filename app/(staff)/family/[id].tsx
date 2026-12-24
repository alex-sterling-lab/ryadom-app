import { useLocalSearchParams } from 'expo-router';
import { FamilyCardScreen } from '../../../src/screens/FamilyCard';

export default function FamilyCardRoute() {
  const { id, new: create } = useLocalSearchParams<{ id: string; new?: string }>();
  return <FamilyCardScreen id={id} create={create === '1'} />;
}
