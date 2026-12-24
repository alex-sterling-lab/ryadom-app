import { useLocalSearchParams } from 'expo-router';
import { Gate } from '../../src/Gate';
import { QuestionScreen } from '../../src/screens/Question';

export default function QuestionRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Gate of="child" any><QuestionScreen id={id} /></Gate>;
}
