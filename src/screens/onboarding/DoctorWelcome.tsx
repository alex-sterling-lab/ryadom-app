import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../../ui/Avatar';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
import { colors } from '../../theme';
export function DoctorWelcome() {
  const [playing, setPlaying] = useState(false);
  return <>
    <Text font="strong">Илья Орлов · ведущий врач · Москва</Text>
    <Text>Стаж 14 лет · Демо-образование: лечебное дело, ординатура по терапии. Все сведения вымышлены.</Text>
    <View style={{ backgroundColor: colors.soft, padding: 16, borderRadius: 18, gap: 12 }}>
      <Avatar name="Илья Орлов" size={96} />
      <Text font="strong">Видео-приветствие · 00:30</Text>
      <Text>{playing ? '«Здравствуйте. Я Илья. Спокойно познакомимся, обсудим, что вас беспокоит, и вместе выберем удобный план заботы».': 'Короткое знакомство с врачом в спокойной обстановке.'}</Text>
      <Button kind="plain" label={playing ? 'Остановить приветствие' : 'Посмотреть приветствие'} onPress={() => setPlaying(v => !v)} />
      <Text size={13}>Демонстрационный просмотр без звука и подключения к сети.</Text>
    </View>
    <Text>Мама, познакомься: это Илья, наш ведущий врач. Он поможет спокойно разобраться с вопросами о здоровье. Можно познакомиться в удобное тебе время.</Text>
  </>;
}
