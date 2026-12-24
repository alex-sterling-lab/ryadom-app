import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { api } from '../../api';
import { NotificationChannel, NotificationEvent } from '../../contract/preferences';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { Toggle } from '../../ui/Toggle';
const events: [NotificationEvent, string][] = [['visit', 'Визит завершён'], ['approval', 'Нужно согласование'], ['report', 'Отчёт месяца']];
const channels: [NotificationChannel, string][] = [['telegram', 'Telegram'], ['whatsapp', 'WhatsApp'], ['push', 'Push']];
export function Notifications({ close }: { close: () => void }) {
  const { data, phase, reload } = useLoad(useCallback(() => api.getNotifications(), []));
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const save = async (event: NotificationEvent, channel: NotificationChannel, on: boolean) => {
    if (busy) return; setBusy(true); setError('');
    try { await api.setNotification(event, channel, on); reload(); }
    catch { setError('Не удалось сохранить настройку. Попробуйте ещё раз.'); } finally { setBusy(false); }
  };
  return <Sheet title="Уведомления" onClose={close}>
    <Text>Демонстрационные настройки. Сохраняются в этом приложении; сообщения и push не отправляются.</Text>
    {phase === 'loading' && <Text>Загружаем настройки…</Text>}
    {phase === 'error' && <Button kind="plain" label="Повторить загрузку настроек" onPress={reload} />}
    {!!error && <Text accessibilityRole="alert">{error}</Text>}
    {data && events.map(([event, title]) => <View key={event} style={{ gap: 12 }}>
      <Text heading font="strong">{title}</Text>
      {channels.map(([channel, label]) => <Toggle key={channel} label={`${title} · ${label}`} displayLabel={label} on={data[event][channel]}
        textSize={16} minHeight={52} disabled={busy} onPress={() => save(event, channel, !data[event][channel])} />)}
    </View>)}
  </Sheet>;
}
