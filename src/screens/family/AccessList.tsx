import { AccessMember, Home } from '../../contract/api';
import { View } from 'react-native';
import { Block } from '../../ui/Block';
import { Text } from '../../ui/Text';
import { colors } from '../../theme';
export function AccessList({ members, home, parentId }: { members: AccessMember[]; home: Home; parentId?: string | null }) {
  const relatives = members.filter(m => m.profile_id !== parentId);
  return <Block title="Кто видит данные родителя" gap>
    {relatives.map(m => <View key={m.profile_id} style={{ gap: 4 }}><Text font="strong">{m.name} · {m.relation_label || 'близкий человек'}{m.is_payer ? ' · Плательщик' : ''}</Text>
      <Text size={14} color={colors.muted}>{m.access_open ? 'Полный доступ · с согласия родителя' : 'Доступ закрыт родителем'}</Text></View>)}
    <View><Text font="strong">{home.contacts.doctor_name} · личный врач</Text><Text size={14} color={colors.muted}>Медицинская карта и назначения</Text></View>
    <View><Text font="strong">{home.contacts.local_doctor?.name} · местный терапевт</Text><Text size={14} color={colors.muted}>Выезды на дом</Text></View>
    {home.caregiver && <View><Text font="strong">{home.caregiver.name} · сиделка</Text><Text size={14} color={colors.muted}>{home.caregiver.access_open ? 'Только уход · с согласия родителя' : 'Доступ закрыт'}</Text></View>}
    <View><Text font="strong">{home.contacts.curator.name} · медицинский куратор</Text><Text size={14} color={colors.muted}>План визитов и организация</Text></View>
  </Block>;
}
