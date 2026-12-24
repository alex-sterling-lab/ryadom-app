import { useLocalSearchParams } from 'expo-router';
import { Gate } from '../../src/Gate';
import { DecisionScreen } from '../../src/screens/Decision';

export default function DecisionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Gate of="child" any><DecisionScreen id={id} /></Gate>;
}
