import { useCallback, useRef, useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
import { newKey } from '../family/data';
export const watchSignal = 'Демо-проверка SOS часов: сигнал получен';
export function Watch({ id }: { id: string }) {
  const { data, phase, reload } = useLoad(useCallback(() => api.getTasks(id, 'questions'), [id]));
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const key = useRef(newKey());
  const check = async () => {
    if (busy) return; setBusy(true); setFailed(false);
    try { await api.askQuestion(id, watchSignal, key.current); key.current = newKey(); reload(); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  return <>
    <Text size={18}>SIM-часы · демонстрационный статус. Реальное устройство не подключено.</Text>
    <Text size={18}>Заряд 84% · связь: В сети</Text><Text size={18}>Последний пульс: 68 уд/мин · 12 мин назад (демо)</Text>
    {phase === 'error' && <Button kind="plain" label="Повторить загрузку проверки SOS" minHeight={56} onPress={reload} />}
    {failed && <Text size={18} accessibilityRole="alert">Не удалось проверить. Попробуйте ещё раз.</Text>}
    {data?.items.some(t => t.title === watchSignal) && <Text size={18} accessibilityLiveRegion="polite">Демо-сигнал получен и сохранён в очереди куратора.</Text>}
    <Button kind="plain" label="Проверить кнопку SOS" minHeight={56} textSize={18} disabled={busy || phase !== 'ready'} onPress={check} />
    <Text size={18}>Это проверка демо-сигнала. Звонков и вызова экстренных служб нет.</Text>
  </>;
}
