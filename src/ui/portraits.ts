import { ImageSourcePropType } from 'react-native';

// Портреты вымышленных людей, сгенерированы. Без картинки Avatar показывает монограмму.
export const portraits: Record<string, ImageSourcePropType | undefined> = {
  'Марина Ветрова': require('../../assets/portraits/marina.jpg'),
  'Илья Орлов': require('../../assets/portraits/ilya.jpg'),
  'Елена Павловна Соколова': require('../../assets/portraits/elena.jpg'),
  'Елена Павловна': require('../../assets/portraits/elena.jpg'),
};
