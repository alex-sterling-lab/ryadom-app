import { useRef, useState } from 'react';
import { api } from '../../api';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { newKey } from '../family/data';
export const voiceText = 'Голосовое Марине (демо): Пожалуйста, перезвоните мне.';
export function Voice({ id }: { id: string }) {
  const [step, setStep] = useState<'idle' | 'recording' | 'ready' | 'sent'>('idle');
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const key = useRef(newKey());
  const send = async () => {
    if (busy) return; setBusy(true); setFailed(false);
    try { await api.askQuestion(id, voiceText, key.current); setStep('sent'); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  return <>
    <Button kind="plain" label="Записать голосовое Марине" textSize={18} minHeight={56} onPress={() => { key.current = newKey(); setFailed(false); setStep('recording'); }} />
    {step !== 'idle' && <Sheet title={step === 'sent' ? 'Голосовое отправлено Марине' : 'Голосовое Марине'} titleSize={30} onClose={() => setStep('idle')}>
      <Text size={18}>Демо: имитация короткого голосового сообщения. Микрофон не включается, звук не записывается.</Text>
      {step === 'recording' && <><Text size={18}>Идёт запись · демо</Text><Button label="Остановить запись" textSize={18} minHeight={56} onPress={() => setStep('ready')} /></>}
      {step === 'ready' && <><Text size={18}>«Пожалуйста, перезвоните мне»</Text>
        {failed && <Text size={18} accessibilityRole="alert">Не удалось отправить. Попробуйте ещё раз.</Text>}
        <Button kind="plain" label="Отправить голосовое" textSize={18} minHeight={56} disabled={busy} onPress={send} /></>}
      {step === 'sent' && <Text size={18}>Сообщение появилось в очереди куратора.</Text>}
      <Button kind="plain" label={step === 'sent' ? 'Понятно' : 'Отмена'} textSize={18} minHeight={56} onPress={() => setStep('idle')} />
    </Sheet>}
  </>;
}
