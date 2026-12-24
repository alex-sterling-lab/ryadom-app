import { View } from 'react-native';
import { Home } from '../../contract/api';
import { Patient } from '../../contract/types';
import { dayName, time } from '../../dates';
import { colors } from '../../theme';
import { Avatar } from '../../ui/Avatar';
import { Block } from '../../ui/Block';
import { Text } from '../../ui/Text';
import { describeStatus } from './days';
export function Summary({ home, patient }: { home: Home; patient: Patient }) {
  const state = describeStatus(home.status, home.contacts.curator.name, patient.tz);
  return <><View style={{ paddingHorizontal: 20, marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: state.tone === 'ok' ? colors.ok : colors.bronze }} /><Text heading font="title" size={32}>{state.mark || `Как ${patient.relation_label.toLowerCase()} сегодня?`}</Text></View>
    <Block gap><View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}><Avatar name={home.contacts.curator.name} /><Text>{state.text}</Text></View>
      <Text size={12} color={colors.muted}>{`${home.contacts.curator.name} · медицинский куратор${home.status ? ` · ${dayName(home.status.created_at, patient.tz)} в ${time(home.status.created_at, patient.tz)}` : ''}`}</Text>
    {home.shift_report && <Text>Отчёт Ольги Смирновой: {home.shift_report.text}{home.shift_report.photo ? ' · Фото прикреплено' : ''}</Text>}
    </Block></>;
}
