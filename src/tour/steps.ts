import { ids } from '../fixtures/family';
import { Role } from '../contract/types';

export interface Place { role: Role; profileId?: string; path: '/home' | '/plan' | '/profile' | '/parent' | '/queue' | '/caregiver' }
export const steps: (Place & { title: string; text: string })[] = [
  { role: 'child', profileId: ids.child, path: '/home', title: 'Спокойствие за 5 секунд', text: 'Время у мамы, сводка куратора и то, что ждёт вашего решения.' },
  { role: 'child', profileId: ids.child, path: '/plan', title: 'Видимая ценность 50\u00a0000\u00a0₽/мес', text: 'Три карточки в отчёте месяца: что сделано, динамика и план.' },
  { role: 'child', profileId: ids.child, path: '/profile', title: 'Понятный тариф и расходы', text: 'База 50\u00a0000\u00a0₽, доплаты только после согласия, скидки партнёров.' },
  { role: 'parent', profileId: ids.parent, path: '/parent', title: 'Экран родителя 60+ без страха', text: 'Крупный визит, звонок и голосовое Марине. Связь 24/7 и 103.' },
  { role: 'curator', path: '/queue', title: 'Масштаб до 60 пациентов на куратора', text: '58 пациентов: задачи по срокам ответа и сводка семье в пару касаний.' },
];
