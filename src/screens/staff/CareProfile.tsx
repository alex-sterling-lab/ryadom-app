import { useState } from 'react';
import { api } from '../../api';
import { CareProfile as Profile } from '../../contract/operations';
import { Choice } from '../../ui/Choice';
import { Text } from '../../ui/Text';
export function CareProfile({ id, profile = 'chronic', saved }: { id: string; profile?: Profile; saved: () => void }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const choose = async (value: Profile) => {
    if (busy) return; setBusy(true); setError('');
    try { await api.setCareProfile(id, value); saved(); } catch { setError('Не удалось изменить профиль ухода.'); } finally { setBusy(false); }
  };
  return <><Text font="strong">Профиль пациента</Text>
    {([['healthy', 'Здоровый'], ['chronic', 'Хронический'], ['heavy', 'Тяжёлый / лежачий / деменция']] as [Profile, string][]).map(([v, title]) => <Choice key={v} label={title} displayLabel={v === 'chronic' ? 'Хрони­ческий' : title} checked={profile === v} onPress={() => { void choose(v); }} />)}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
  </>;
}
