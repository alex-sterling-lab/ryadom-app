import { Data, Kind, Task } from '../contract/types';
import { withService } from './service';
import { withParents } from './parents';
import { family, ids } from './family';
import { withCaseload } from './caseload';

// История для показа. Все люди, телефоны и события вымышлены. Для тестов прав остаётся family().
const dayMs = 86_400_000;
const id = (n: number) => `11000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export function story(now = Date.now()): Data {
  const base = family();
  const local = now + 4 * 3_600_000; // самарские сутки, а не UTC
  const midnight = local - (local % dayMs);
  /** День от сегодня и час по Самаре (UTC+4). */
  const at = (days: number, hour: number) => new Date(midnight + days * dayMs + (hour - 4) * 3_600_000).toISOString();
  const make = (n: number, kind: Kind, title: string, more: Partial<Task>): Task => ({
    id: id(n), patient_id: ids.patient, kind, title, why: '', state: 'in_progress', due_at: null, reply_by: null, assignee_id: ids.curator, author_id: ids.curator,
    family_visible: true, family_result: null, price_rub: null, options: null, answer: null, done_at: null, ...more,
  });
  const done = (n: number, kind: Kind, days: number, title: string, family_result: string) => make(n, kind, title, { state: 'done', family_result, done_at: at(days, 15) });
  return withCaseload(withService(withParents({
    ...base,
    profiles: [
      { ...base.profiles[0], name: 'Катя Лаврова' },
      { ...base.profiles[1], name: 'Нина Павловна' },
      { ...base.profiles[2], name: 'Марина Ветрова' },
      { ...base.profiles[0], id: id(99), name: 'Андрей Лавров', phone: '+7 (000) 000-00-05' },
    ],
    patients: [{ ...base.patients[0], name: 'Нина Павловна', city: 'Самара', tz: 'Europe/Samara', doctor_name: 'Илья Орлов' }],
    // В истории мама уже открыла доступ; по умолчанию он закрыт.
    members: [...base.members.map(m => ({ ...m, access_open: true, access_changed_by: ids.parent, access_changed_at: at(-20, 12) })), { ...base.members[0], profile_id: id(99), is_payer: false }],
    care: { [ids.patient]: { risks: [
      { title: 'Сердечно-сосудистые', detail: 'Контроль АД, ЭКГ, холтер', status: 'В графике' },
      { title: 'Эндокринные', detail: 'Контроль глюкозы, риски диабета', status: 'В норме' },
      { title: 'Опорно-двигательные', detail: 'Терапия боли в спине, ЛФК', status: 'В процессе' },
    ] } },
    statuses: [{ id: id(90), patient_id: ids.patient, level: 'ok', text: 'Терапевт приходил домой, лечение оставили прежним. Нина Павловна гуляет днём и ждёт вашего звонка.', author_id: ids.curator, created_at: at(Date.parse(at(0, 9 + 55 / 60)) > now ? -1 : 0, 9 + 55 / 60) }],
    tasks: [
      done(1, 'checkup', -16, 'Анализ крови на дому', 'Медсестра приехала утром, выходить из дома не пришлось. По словам врача, менять ничего не нужно.'),
      done(2, 'call', -11, 'Звонок Нине Павловне', 'Поговорили двадцать минут. Нина Павловна попросила напоминать про прогулки, теперь звоним по утрам.'),
      done(3, 'other', -8, 'Новые очки', 'Забрали из оптики и привезли домой. Нина Павловна снова читает вечером.'),
      done(4, 'checkup', -5, 'Кардиограмма', 'Съездили вместе с помощницей на такси. По словам врача, с прошлого раза ничего не изменилось.'),
      done(5, 'other', -3, 'Коврик и поручень в ванной', 'Положили нескользящий коврик, закрепили поручень. Нина Павловна проверила: держит крепко.'),
      done(6, 'visit', -1, 'Терапевт приходил домой', 'Врач пробыл сорок минут и ответил на все вопросы Нины Павловны. Лечение прежнее.'),
      done(12, 'other', 0, 'Проверили дневник давления за 2 недели', 'Куратор передал записи личному врачу.'),
      done(13, 'other', 0, 'Оцифровали выписку из поликлиники', 'Выписка добавлена в демо-карту.'),
      make(7, 'visit', 'Медсестра измерит давление', { due_at: at(1, 10), why: 'Забор анализов · организует Марина Ветрова', preparation: 'Пожалуйста, не пейте кофе за час до визита. Приготовьте тетрадь, куда записываете давление.' }),
      make(8, 'money', 'Курс массажа спины · 5 сеансов', { patient_approved: true, state: 'waiting_family', price_rub: 12500, reply_by: at(2, 18), cost_detail: 'Партнёрская цена клиники, без скрытых доплат', why: 'По назначению невролога. Зачем сейчас: снять мышечный спазм после нагрузки на спину.' }),
      make(9, 'date', 'Осмотр офтальмолога', { state: 'waiting_family', reply_by: at(4, 18), target_at: at(19, 18), cost_detail: 'Входит в годовой пакет', options: [at(8, 11), at(9, 16), at(12, 12)], why: 'Зачем сейчас: плановый контроль ВГД у офтальмолога.' }),
      make(10, 'checkup', 'Повторный приём терапевта', { state: 'new', due_at: at(24, 9), why: 'Илья Орлов · Анализ крови и коррекция терапии' }),
      make(11, 'question', 'Можно ли Нине Павловне летать на самолёте?', { state: 'in_progress', author_id: ids.child, reply_by: null, question: { status: 'answered', author_name: 'Илья Орлов', author_gender: 'male', answered_at: at(-1, 17), preview: 'Нужна оценка врача перед поездкой. Обсудим маршрут и самочувствие на приёме.' } }),
    ],
    messages: [{ id: id(91), task_id: id(11), author_id: ids.curator, on_behalf_of: null, text: 'Илья Орлов: нужна оценка врача перед поездкой. Обсудим маршрут и самочувствие на приёме.', created_at: at(-1, 17) }],
    notes: [{ ...base.notes[0], text: 'Нина Павловна просит звонить после десяти утра.' }],
    audit_log: [], keys: {},
  })), now);
}
