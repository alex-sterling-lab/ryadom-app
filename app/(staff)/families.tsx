import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { api } from '../../src/api';
import { useLoad } from '../../src/useLoad';
import { Block } from '../../src/ui/Block';
import { Button } from '../../src/ui/Button';
import { Text } from '../../src/ui/Text';
import { Screen } from '../../src/ui/Screen';
import { TopBar } from '../../src/ui/TopBar';
import { CareProfile } from '../../src/screens/staff/CareProfile';
export default function Families() {
  const router = useRouter();
  const { data, phase, offline, reload } = useLoad(useCallback(() => api.me(), []));
  return <Screen tabs phase={phase} offline={offline} onRetry={reload}><TopBar staff title="Семьи" />{data?.parents.map(p => <Block key={p.id} gap>
    <Text font="strong">{p.name} · {p.city}</Text><Text size={13}>Личный врач · {p.doctor_name}</Text>
    {p.consent === 'accepted' && <CareProfile id={p.id} profile={p.care_profile} saved={reload} />}
    <Button kind="plain" minHeight={44} textSize={13} label="Открыть сводку" onPress={() => router.push(`/family?id=${p.id}`)} />
  </Block>)}</Screen>;
}
