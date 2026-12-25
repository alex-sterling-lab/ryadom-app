import { useCallback, useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../useLoad';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function LaunchConsent({ id, saved }: { id: string; saved: () => void }) {
  const { data, reload } = useLoad(useCallback(() => api.getLaunch(id), [id]));
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const confirm = async () => { setBusy(true); try { await api.updateLaunch(id, { type: 'consent' }); setOpen(false); reload(); saved(); } catch { setFailed(true); } finally { setBusy(false); } };
  if (!data || data.consent_at) return null;
  return <><Block><Button kind="plain" label="Согласие на сопровождение" onPress={() => setOpen(true)} /></Block>
    {open && <Sheet title="Согласие на сопровождение" onClose={() => setOpen(false)} titleSize={30}>
      <Text size={18}>Разрешить команде клиники сопровождение и обработку данных для плана заботы?</Text>
      <Text size={18}>Доступ близких вы управляете отдельно.</Text>
      {failed && <Text accessibilityRole="alert">Не удалось сохранить согласие.</Text>}
      <Button label="Подтвердить согласие" minHeight={56} disabled={busy} onPress={confirm} /><Button kind="plain" label="Позже" onPress={() => setOpen(false)} />
    </Sheet>}
  </>;
}
