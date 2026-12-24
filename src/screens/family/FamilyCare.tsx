import { useState } from 'react';
import { api } from '../../api';
import { Task } from '../../contract/types';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
export function FamilyCare({ patientId, request, onSaved }: { patientId: string; request?: Task | null; onSaved: () => void }) {
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const send = async () => { if (busy) return; setBusy(true); setFailed(false); try { await api.requestFamilyCare(patientId); onSaved(); } catch { setFailed(true); } finally { setBusy(false); } };
  return <Block title="Забота для всей семьи" gap><Text>Хотите подключить себя и своих детей? Можно передать заявку без оплаты и без медицинских данных. Семейный калькулятор доступен плательщику в разделе тарифа после согласия родителя.</Text>
    {request ? <><Text>{request.state === 'done' ? 'Куратор обработал заявку' : request.state === 'cancelled' ? 'Заявка отменена' : 'Заявка у куратора'}</Text>{!!request.family_result && <Text>{request.family_result}</Text>}</> : <Button kind="plain" label="Подключить себя и своих детей" disabled={busy} onPress={send} />}
    {failed && <Text accessibilityRole="alert">Не получилось отправить заявку. Попробуйте ещё раз.</Text>}
  </Block>;
}
