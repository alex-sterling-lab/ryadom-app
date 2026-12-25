import { Linking } from 'react-native';
export const phone = (value: string) => value.replace(/-/g, '\u2011');
/** Только экстренные номера могут покидать приложение. */
export const callPhone = async (value: string) => {
  if (value === '103' || value === '112') await Linking.openURL(`tel:${value}`);
};
export const demoPhones: Record<string, string> = {
  'Марина Ветрова': '+7 (999) 412-08-03', 'Илья Орлов': '+7 (999) 412-08-04',
  'Диспетчерская 24/7': '+7 (999) 412-08-06', 'Скорая, 103': '103', '112': '112',
};
