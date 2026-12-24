import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { api } from '../../api';
import { Watch } from './Watch';
import { Finance } from './Finance';
import { Avatar } from '../../ui/Avatar';
import { ServiceKind, specialists } from '../../contract/service';
import { rubles } from '../../dates';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Service({ id, onClose }: { id: string; onClose: () => void }) {
  const router = useRouter();
  const { data, phase, reload } = useLoad(useCallback(async () => ({ record: await api.getService(id), me: await api.me(), home: await api.getHome(id), members: await api.getAccess(id) }), [id]));
  const [section, setSection] = useState(''); const [note, setNote] = useState(''); const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(''); const [doctor, setDoctor] = useState<string>('Кардиолог');
  const request = async (kind: ServiceKind, format?: 'home' | 'online') => {
    if (busy) return; setBusy(true); setNote('');
    try { await api.requestService(id, kind, kind === 'specialist' ? doctor : undefined, format); setNote('Заявка передана куратору'); reload(); }
    catch { setNote('Не удалось отправить. Проверьте доступ и повторите.'); } finally { setBusy(false); }
  };
  const sections = ['Вызов специалиста', 'История расходов', 'Архив отчётов', 'Знакомство с командой', 'Подарить заботу родителям', 'Часы с кнопкой вызова', 'Тариф и семейный расчёт'];
  const payer = data?.members.some(m => m.profile_id === data.me.profile.id && m.is_payer);
  const parent = data?.me.role === 'parent';
  const menu = parent ? [sections[3], sections[5]] : sections;
  if (section === sections[6]) return <Finance id={id} onClose={() => setSection('')} />;
  return <Sheet title={parent ? 'Команда и часы' : 'Сервис и деньги'} onClose={onClose}>
    <Text size={18}>Демо: все данные и заявки вымышлены. Оплаты нет.</Text>
    {phase === 'loading' && <Text size={18}>Загрузка…</Text>}
    {phase === 'error' && <><Text size={18}>Раздел недоступен. Проверьте согласие и доступ.</Text><Button label="Повторить загрузку сервиса" minHeight={56} onPress={reload} /></>}
    {data && phase === 'ready' && <>
      <Text size={18}>{data.me.parents.find(p => p.id === id)?.name}</Text>
      {section ? <Button kind="plain" label="Разделы сервиса" minHeight={56} onPress={() => { setSection(''); setNote(''); setReport(''); }} /> : menu.map(s => <Button key={s} kind="plain" label={s} minHeight={56} onPress={() => setSection(s)} />)}
      {!!section && <Text heading size={24}>{section}</Text>}
      {section === sections[0] && <>
        <Text size={18}>Узкий специалист: выезд 24 780 ₽, онлайн 9 640 ₽. Терапевт онлайн включён. Расходы согласует только плательщик.</Text>
        {specialists.map(s => <Button key={s} kind="plain" label={`${doctor === s ? '✓ ' : ''}${s}`} minHeight={56} onPress={() => setDoctor(s)} />)}
        {data.me.role !== 'curator' && <><Button label={doctor === 'Терапевт' ? 'Запросить терапевта онлайн · включено' : 'Запросить онлайн · 9 640 ₽'} disabled={busy} minHeight={56} onPress={() => request('specialist', 'online')} />
          {doctor !== 'Терапевт' && <Button label="Запросить выезд · 24 780 ₽" disabled={busy} minHeight={56} onPress={() => request('specialist', 'home')} />}</>}
      </>}
      {section === sections[1] && <>
        <Text size={18}>История фактических демо-расходов. Согласованные заявки ниже ещё не означают оплату.</Text>
        {data.record.expenses.map(e => <Text key={e.id} size={18}>{new Date(e.date + 'T12:00:00Z').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} · {e.title} · {rubles(e.rub)}</Text>)}
        {!data.record.expenses.length && <Text size={18}>Расходов пока нет.</Text>}
        <Text size={18}>Документы запрашивает плательщик. Возможность и сумму налогового вычета здесь не определяем.</Text>
        {payer && <Button label="Запросить документы для налогового вычета" disabled={busy} minHeight={56} onPress={() => request('tax')} />}
      </>}
      {section === sections[2] && <>
        {data.record.reports.map(r => <Button key={r.month} kind="plain" label={r.month} minHeight={56} onPress={() => setReport(r.text)} />)}
        {!data.record.reports.length && <Text size={18}>Архив пока пуст.</Text>}{!!report && <Text size={18}>{report}</Text>}
      </>}
      {section === sections[3] && <>
        <Avatar name={data.home.contacts.curator.name} /><Text size={18}>{data.home.contacts.curator.name} · куратор</Text>
        <Avatar name={data.home.contacts.doctor.name} /><Text size={18}>{data.home.contacts.doctor.name} · {data.home.contacts.doctor.role} · {data.home.contacts.doctor.experience}</Text>
        <Text size={18}>{data.home.contacts.doctor.education}. {data.home.contacts.doctor.hours}.</Text>
        {!!data.home.contacts.local_doctor && <><Avatar name={data.home.contacts.local_doctor.name} /><Text size={18}>{data.home.contacts.local_doctor.name} · {data.home.contacts.local_doctor.role}</Text></>}
        {data.me.role !== 'curator' && <Button label="Запросить замену врача" disabled={busy} minHeight={56} onPress={() => request('replacement')} />}
      </>}
      {section === sections[4] && <><Text size={18}>Подписка в подарок: 50 000 ₽ в месяц за одного родителя. Получателя и его согласие уточнит куратор. Это демо-заявка без оплаты.</Text>
        {data.me.role !== 'curator' && <Button label="Оформить подарок · демо" disabled={busy} minHeight={56} onPress={() => request('gift')} />}</>}
      {section === sections[5] && <><Watch id={id} />
        {data.me.role !== 'curator' && <Button label="Мне интересны часы" disabled={busy} minHeight={56} onPress={() => request('watch')} />}</>}
      {!!note && <Text size={18} accessibilityLiveRegion="polite">{note}</Text>}
      {!!section && <Text heading size={22}>Заявки и ответы куратора</Text>}
      {!!section && data.record.requests.filter(t => !parent || (section === sections[3] ? t.service_request === 'replacement' : t.service_request === 'watch')).map(t => <Text key={t.id} size={18}>{t.title} · {t.state === 'waiting_family' ? 'Ждёт плательщика' : t.state === 'done' ? 'Обработано' : t.state === 'cancelled' ? 'Отменено' : 'В работе'}{t.family_result ? ` · ${t.family_result}` : ''}</Text>)}
      {!!section && payer && data.record.requests.filter(t => t.state === 'waiting_family').map(t => <Button key={t.id} label={`Согласовать: ${t.title}`} minHeight={56} onPress={() => { onClose(); router.push(`/decision/${t.id}`); }} />)}
    </>}
  </Sheet>;
}
