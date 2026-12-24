import { useState } from 'react';
import { api } from '../../api';
import { Patient } from '../../contract/types';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Invitation({ patient, parent, senderName, onSaved }: { patient: Patient; parent?: boolean; senderName?: string; onSaved: () => void }) {
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  if (!patient.consent || patient.consent === 'accepted') return null;
  const sent = patient.invitation?.status === 'sent';
  const run = async (accept?: boolean) => {
    if (busy) return; setBusy(true); setFailed(false);
    try { if (parent) await api.respondInvitation(patient.id, !!accept); else await api.inviteParent(patient.id); setConfirm(false); onSaved(); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  const explanation = parent ? 'Близкий человек приглашает вас в программу заботы. Вы сами решаете, кто увидит ваш план, сообщения врача и сведения о здоровье. Отказаться можно сейчас, изменить доступ — в любое время.' : sent ? `${patient.name}: приглашение отправлено. Следующий шаг — решение родителя. До согласия медицинские данные закрыты для всех, включая куратора. Повторно отправлять приглашение не нужно.` : `Пригласите ${patient.name} познакомиться с программой. Медицинские данные останутся закрыты для всех до согласия родителя. Приглашение не открывает доступ второму ребёнку.`;
  return <Block title={sent ? 'Приглашение ждёт ответа' : patient.consent === 'declined' ? 'Приглашение отклонено' : 'Знакомство с программой'} gap>
    <Text size={parent ? 18 : 16}>{explanation}</Text>
    {parent && sent && <Text size={18}>Приглашение от: {senderName || 'близкого человека'}. Подписка — 50 000 ₽ в месяц за одного родителя. В демо оплаты нет.</Text>}
    {!parent && <Text>В демо приглашение появится при входе за этого родителя. Сообщения и оплата не отправляются.</Text>}
    {failed && <Text accessibilityRole="alert">Не получилось сохранить. Попробуйте ещё раз.</Text>}
    {parent ? sent && <><Button label="Ознакомиться с приглашением" minHeight={56} onPress={() => setConfirm(true)} />
      {confirm && <Sheet title="Разрешить доступ близкому человеку?" titleSize={30} onClose={() => setConfirm(false)}>
        <Text size={18}>{explanation}</Text><Text size={18}>Согласие откроет данные куратору программы и тому близкому человеку, который пригласил вас. Другим близким доступ можно дать отдельно ниже.</Text>
        {failed && <Text accessibilityRole="alert">Не получилось сохранить согласие.</Text>}
        <Button label="Согласиться и открыть доступ" minHeight={56} disabled={busy} onPress={() => run(true)} />
        <Button kind="plain" label="Отказаться от приглашения" minHeight={56} disabled={busy} onPress={() => run(false)} />
        <Button kind="plain" label="Решить позже" minHeight={56} onPress={() => setConfirm(false)} />
      </Sheet>}
    </> : !sent && <Button label="Пригласить родителя" disabled={busy} onPress={() => run()} />}
    {parent && !sent && <Text size={18}>Близкий человек сможет отправить новое приглашение. Доступ закрыт.</Text>}
  </Block>;
}
