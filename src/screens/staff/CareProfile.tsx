import { useState } from 'react';
import { api } from '../../api';
import { CareProfile as Profile } from '../../contract/operations';
import { Segments } from '../../ui/Segments';
import { Text } from '../../ui/Text';
export function CareProfile({ id, profile = 'chronic', saved }: { id: string; profile?: Profile; saved: () => void }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const choose = async (value: Profile) => {
    if (busy) return; setBusy(true); setError('');
    try { await api.setCareProfile(id, value); saved(); } catch { setError('Не удалось изменить профиль ухода.'); } finally { setBusy(false); }
  };
  return <><Text font="strong">Профиль пациента</Text>
    <Segments label="Профиль пациента" items={[["healthy", "Здоровый"], ["chronic", "Хронический"], ["heavy", "Тяжёлый"]]} value={profile} choose={choose} disabled={busy} />
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
  </>;
}
