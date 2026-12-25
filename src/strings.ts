import { Level } from './contract/types';

const relations: Record<string, { ins: string; pastOpen: string }> = {
  Мама: { ins: 'мамой', pastOpen: 'не открыла' },
  Папа: { ins: 'папой', pastOpen: 'не открыл' },
  Бабушка: { ins: 'бабушкой', pastOpen: 'не открыла' },
  Дедушка: { ins: 'дедушкой', pastOpen: 'не открыл' },
};
export const relation = (label: string) => relations[label] || { ins: 'близким человеком', pastOpen: 'не предоставлен' };

export const levels: Record<Level, string> = { ok: 'Всё спокойно', question: 'Есть вопрос', urgent: 'Срочно' };

export const t = {
  how: (label: string) => `Как ${label.toLowerCase()}`,
  now: (city: string, clock: string) => `${city}, сейчас\u00A0${clock}`,
  waiting: 'Требует вашего согласования',
  days: 'Дни',
  doneToday: 'Сегодня',
  overdue: 'Переносим, куратор уточняет.',
  choice: (n: number) => n ? `${['', 'Одна дата', 'Две даты', 'Три даты', 'Четыре даты'][n] || `Дат: ${n}`} на\u00A0выбор` : '',
  near: (label: string) => `Кто рядом с ${relation(label).ins}`,
  feedEmpty: 'Здесь появится всё, что сделано: визиты, анализы, звонки и мелочи по дому.',
  updated: 'Обнов\u00adлено',
  staleHint: 'Новых сведений пока нет. Спросите у куратора, как дела сейчас.',
  noStatus: 'Куратор ещё не написал, как дела. Первая запись появится здесь.',
  curator: 'Куратор',
  doctor: 'Врач',
  dispatcher: 'Диспетчерская 24/7',
  dispatcherRole: 'Срочные случаи',
  call: 'Позвонить',
  callCurator: 'Позвонить куратору',
  callDispatcher: 'Позвонить диспетчеру',
  replyBy: 'до',
  back: 'Назад',
  loading: 'Загружаем',
  loadFailed: 'Не полу\u00adчилось загрузить',
  loadFailedHint: 'Проверьте интернет и попробуйте ещё раз.',
  retry: 'Повторить',
  offline: 'Нет сети. Показываем то, что загрузили раньше.',
  closed: (label: string) => `${label}: доступ вре\u00adменно огра\u00adничен`,
  closedHint: 'Медицинские данные сейчас скрыты до согласия родителя или по его решению. Связь с куратором и 24/7 остаётся доступной. Плательщик может согласовать оплату программы без медицинских подробностей после согласия родителя.',
  yourQuestions: 'Ваши вопросы',
  callDemo: 'Связь с командой',
  callDemoHint: (who: string) => `Связь с ${who}.`,
  ok: 'Понятно',
  close: 'Закрыть',
  cancel: 'Отмена',
};

/** Вход и нижние вкладки. */
export const start = {
  mark: 'Выберите роль',
  text: 'Спокойная забота для всей семьи',
  roles: [
    { role: 'child', title: 'Я дочь или сын', meta: 'Спокойствие за родителей, план заботы и согласования' },
    { role: 'parent', title: 'Я мама или папа', meta: 'Крупный экран: помощь 24/7, ближайший визит и связь' },
    { role: 'curator', title: 'Я куратор', meta: 'Очередь дел, статусы семей и синхронизация с врачом' },
  ],
  over: 'Сбросить демо',
  overHint: 'Сотрём ваши ответы и\u00A0вопросы, даты сдвинем к\u00A0сегодняшнему дню.',
  overDone: 'Готово. Всё снова в\u00A0исходном виде.',
  failed: 'Не получилось. Попробуйте ещё раз.',
  leave: 'Сменить роль',
} as const;
export const tabs = { home: 'Как дела?', plan: 'План', questions: 'Вопросы', profile: 'Профиль' } as const;
export const soon = 'Экран собирается в\u00A0следующем пакете.';

export const p = {
  bad: 'Мне плохо',
  badHint: 'Позвоним диспетчеру',
  ambulance: '103',
  ambulanceHint: 'Скорая',
  visit: 'Ближайший визит',
  noVisit: 'Визитов пока нет. Когда куратор назначит визит, он появится здесь.',
  prepare: 'Перед визитом',
  family: 'Что видят близкие',
  familyOn: 'Видит, как у\u00A0вас дела, план и\u00A0что сделано',
  familyOff: 'Не видит ваши дела и план',
  askOpen: 'Открыть доступ?',
  askOpenHint: 'Этот человек увидит, как у\u00A0вас дела, ваш план и\u00A0что уже сделано.',
  askClose: 'Закрыть доступ?',
  askCloseHint: 'Этот человек перестанет видеть ваши дела и план. Причину мы ему не скажем.',
  yesOpen: 'Да, показать',
  yesClose: 'Да, скрыть',
  saveFailed: 'Не получилось сохранить. Попробуйте ещё раз.',
};
