const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const weekdays = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
const onWeekday = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
const nbsp = '\u00A0';
const dayMs = 86_400_000;
export const staleAfterDays = 14;

function parts(iso: string | number, tz: string) {
  const list = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(iso));
  const get = (type: string) => Number(list.find(p => p.type === type)?.value);
  const [year, month, day] = [get('year'), get('month') - 1, get('day')];
  return { month, day, hour: get('hour'), minute: get('minute'), index: Date.UTC(year, month, day) / dayMs, weekday: new Date(Date.UTC(year, month, day)).getUTCDay() };
}

/** Сколько календарных дней до даты в часовом поясе родителя; прошлое — отрицательное. */
export const dayDiff = (iso: string, tz: string, now = Date.now()) => parts(iso, tz).index - parts(now, tz).index;
export const time = (iso: string, tz: string) => { const p = parts(iso, tz); return `${p.hour}:${String(p.minute).padStart(2, '0')}`; };
export const date = (iso: string, tz: string) => { const p = parts(iso, tz); return `${p.day}${nbsp}${months[p.month]}`; };

/** Для ленты дней: число и короткий день недели. */
export const railDay = (iso: string, tz: string) => { const p = parts(iso, tz); return { index: p.index, day: String(p.day), week: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'][p.weekday] }; };
export const fullDay = (iso: string, tz: string) => `${weekdays[parts(iso, tz).weekday]}, ${date(iso, tz)}`;

function near(diff: number) {
  return ({ '-1': 'вчера', 0: 'сегодня', 1: 'завтра' } as Record<string, string>)[diff];
}
/** «вчера» или «пятница, 19 декабря». */
export function dayName(iso: string, tz: string, now = Date.now()) {
  return near(dayDiff(iso, tz, now)) || `${weekdays[parts(iso, tz).weekday]}, ${date(iso, tz)}`;
}
/** «завтра в 10:00» или «в четверг, 25 декабря, в 10:00». */
export function moment(iso: string, tz: string, now = Date.now()) {
  const word = near(dayDiff(iso, tz, now));
  return word ? `${word} в${nbsp}${time(iso, tz)}` : `${onWeekday[parts(iso, tz).weekday]}, ${date(iso, tz)}, в${nbsp}${time(iso, tz)}`;
}
export function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100, b = a % 10;
  return `${n}${nbsp}${a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}`;
}
export const daysAgo = (n: number) => `${plural(n, 'день', 'дня', 'дней')} назад`;
export const isStale = (iso: string, tz: string, now = Date.now()) => -dayDiff(iso, tz, now) > staleAfterDays;
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export const rubles = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, nbsp)}${nbsp}₽`;
