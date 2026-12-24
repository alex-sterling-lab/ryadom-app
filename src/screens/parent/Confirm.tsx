import { useState } from 'react';
import { api } from '../../api';
import { AccessMember } from '../../contract/api';
import { p } from '../../strings';
import { Button } from '../../ui/Button';
import { haptic } from '../../ui/haptic';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Confirm({ patientId, member, onClose, onSaved }: { patientId: string; member: AccessMember; onClose: () => void; onSaved: () => void }) {
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  const save = async () => {
    if (state === 'saving') return; setState('saving');
    try { await api.setAccess(patientId, member.profile_id, !member.access_open); void haptic(); onSaved(); }
    catch { setState('failed'); }
  };
  const name = ({ 'Катя Лаврова': 'Кати Лавровой', 'Андрей Лавров': 'Андрея Лаврова' } as Record<string, string>)[member.name];
  const title = member.access_open ? name ? `Скрыть медицинские данные от ${name}?` : `Закрыть доступ: ${member.name}?` : name ? `Открыть данные для ${name}?` : `Открыть доступ: ${member.name}?`;
  return <Sheet title={title} onClose={onClose} titleSize={30}>
    <Text size={18}>{member.access_open ? `${member.gender === 'male' ? 'Он' : member.gender === 'female' ? 'Она' : 'Близкий человек'} перестанет видеть план визитов и сообщения врача. Плательщик сможет согласовывать оплату без медицинских подробностей. Связь с куратором останется доступна.` : p.askOpenHint}</Text>
    {state === 'failed' && <Text size={18} accessibilityRole="alert">{p.saveFailed}</Text>}
    <Button label={member.access_open ? 'Оставить открытым' : 'Открыть доступ'} onPress={member.access_open ? onClose : save} disabled={state === 'saving'} textSize={18} minHeight={56} />
    <Button kind="plain" label={member.access_open ? 'Да, скрыть' : 'Отмена'} onPress={member.access_open ? save : onClose} disabled={state === 'saving'} textSize={18} minHeight={56} />
  </Sheet>;
}
