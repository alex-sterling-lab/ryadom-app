import { Linking } from 'react-native';
export const phone = (value: string) => value.replace(/-/g, '\u2011');
export const callPhone = (value: string) => Linking.openURL(`tel:${value.replace(/[^+0-9]/g, '')}`);
export const demoPhones: Record<string, string> = {
  'Марина Ветрова': '+7 (000) 000-00-03', 'Илья Орлов': '+7 (000) 000-00-04',
  'Диспетчерская 24/7': '+7 (000) 000-00-06', 'Скорая, 103': '103', '112': '112',
};
