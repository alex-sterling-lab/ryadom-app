import { ReactNode, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../strings';
import { colors, radius, size, space, parentTap } from '../theme';
import { callPhone, demoPhones } from './phone';
import { Button } from './Button';
import { Icon } from './Icon';
import { Text } from './Text';

interface Props { title: string; onClose: () => void; children: ReactNode; titleSize?: number }

/** Лист снизу. Рендерить только когда открыт: {open && <Sheet …/>}. */
export function Sheet({ title, onClose, children, titleSize = 26 }: Props) {
  const inset = useSafeAreaInsets();
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.wrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t.close} accessibilityRole="button" />
        <View style={styles.sheet} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={[styles.body, { paddingBottom: space.xl + inset.bottom }]}>
            <View style={styles.head}>
              <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t.close} style={styles.close}>
                <Icon name="close" color={colors.muted} />
              </Pressable>
              <Text heading font="title" size={titleSize} style={styles.title}>{title}</Text>
            </View>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Все звонки подтверждаются своим листом, в том числе настоящие номера 103/112. */
export function CallSheet({ who, onClose, textSize = size.body, number }: { who: string; onClose: () => void; textSize?: number; number?: string }) {
  const [failed, setFailed] = useState(false); const [calling, setCalling] = useState(false);
  const target = number || demoPhones[who] || '+7 (999) 412-08-03';
  const emergency = ['103', '112'].includes(target);
  return <Sheet title={emergency ? `Позвонить ${target}?` : who === t.dispatcher ? 'Срочная связь 24/7' : who} onClose={onClose} titleSize={textSize >= 18 ? 30 : 26}>
    {!emergency && <Text size={textSize}>{who}</Text>}
    <Text size={textSize}>{emergency ? 'Это настоящий номер экстренной помощи. Подтвердите звонок только при необходимости.' : target}</Text>
    {calling && <Text accessibilityLiveRegion="polite">{who.startsWith('Диспетчерская') ? 'Соединяем с диспетчерской.' : `Соединяем. На линии: ${who}.`} Оставайтесь на экране.</Text>}
    {failed && <Text accessibilityRole="alert">Не удалось открыть звонок. Наберите номер вручную: {target}</Text>}
    <Button label={emergency ? `Подтвердить звонок ${target}` : calling ? 'Завершить вызов' : 'Позвонить'} icon="phone" onPress={() => { if (!emergency) { if (calling) onClose(); else setCalling(true); return; } callPhone(target).then(onClose).catch(() => setFailed(true)); }} textSize={textSize} minHeight={56} />
    <Button kind="plain" label="Отмена" onPress={onClose} textSize={textSize} minHeight={56} />
  </Sheet>;
}
const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: colors.scrim },
  sheet: { width: '100%', maxWidth: 560, maxHeight: '88%', backgroundColor: colors.paper, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, overflow: 'hidden' },
  body: { padding: space.xl, gap: space.l },
  head: { gap: space.s, alignItems: 'stretch' },
  title: { width: '100%' },
  close: { alignSelf: 'flex-end', width: parentTap, height: parentTap, marginTop: -6, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
});
