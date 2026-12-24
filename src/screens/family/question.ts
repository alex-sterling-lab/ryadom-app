import { Task } from '../../contract/types';
import { date, dayName } from '../../dates';
import { f } from '../../strings-family';
export function questionView(task: Task, tz: string, now = Date.now()) {
  const q = task.question;
  if (q?.status === 'answered') return { answered: true, badge: 'Есть ответ', meta: `${q.author_gender === 'female' ? 'Ответила' : q.author_gender === 'male' ? 'Ответил' : 'Ответ от'} ${q.author_name} · ${dayName(q.answered_at, tz, now)}`, preview: q.preview };
  const deadline = q?.status === 'pending' ? q.reply_by : task.reply_by;
  const soon = deadline && Date.parse(deadline) - now <= 3_600_000 && Date.parse(deadline) > now;
  return { answered: false, badge: 'В работе', meta: soon ? 'Ответим в течение часа' : deadline ? `Ответим до ${date(deadline, tz)}` : 'Куратор уточнит срок ответа', preview: '' };
}
/** Ответ врача, переданный куратором, начинается с имени врача: подписываем врачом и не повторяем имя из шапки. */
export function messageLine(text: string, mine: boolean, doctor: string | undefined, task: Task) {
  if (mine) return { who: 'Вы', text };
  if (!doctor || !text.startsWith(`${doctor}: `)) return { who: f.curator, text };
  const rest = text.slice(doctor.length + 2);
  const named = task.question?.status === 'answered' && task.question.author_name === doctor;
  return { who: named ? 'Врач' : `${doctor}, врач`, text: rest.charAt(0).toLocaleUpperCase('ru-RU') + rest.slice(1) };
}
