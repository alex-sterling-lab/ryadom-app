import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { api } from '../../src/api';
import { useLoad } from '../../src/useLoad';
import { Block } from '../../src/ui/Block';
import { Row } from '../../src/ui/Row';
import { Screen } from '../../src/ui/Screen';
import { TopBar } from '../../src/ui/TopBar';
export default function Families() {
  const router = useRouter();
  const { data, phase, offline, reload } = useLoad(useCallback(() => api.me(), []));
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}><TopBar staff title="Семьи" /><Block>{data?.parents.map(p => <Row key={p.id} first title={p.name} meta={`Личный врач · ${p.doctor_name}`} onPress={() => router.push(`/family/${p.id}`)} />)}</Block></Screen>;
}
