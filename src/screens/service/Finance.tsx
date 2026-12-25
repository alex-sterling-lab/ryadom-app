import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { api } from '../../api';
import { Subscription } from '../../contract/finance';
import { date, plural, rubles } from '../../dates';
import { useLoad } from '../../useLoad';
import { colors } from '../../theme';
import { Button } from '../../ui/Button';
import { Row } from '../../ui/Row';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
import { FamilyCalculator } from './FamilyCalculator';
const partnerBasis: Record<string, string> = { 'Октябрь': 'МРТ: 11 200 ₽ вместо 14 000 ₽', 'Ноябрь': 'УЗИ и кардиограмма: 5 400 ₽ вместо 8 200 ₽', 'Декабрь': 'анализы крови: 6 200 ₽ вместо 9 000 ₽' };
export function Finance({ id, onClose }: { id: string; onClose: () => void }) {
  const router = useRouter();
  const { data, phase, reload } = useLoad(useCallback(async () => ({ value: await api.getFinance(id), me: await api.me(), members: await api.getAccess(id) }), [id]));
  const [confirm, setConfirm] = useState<Subscription | null>(null);
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const payer = data?.me.role === 'child' && data.members.some(m => m.profile_id === data.me.profile.id && m.is_payer);
  const change = async () => {
    if (!confirm || busy) return; setBusy(true); setFailed(false);
    try { await api.setSubscription(id, confirm); setConfirm(null); reload(); }
    catch { setFailed(true); } finally { setBusy(false); }
  };
  const v = data?.value;
  return <Sheet title="Сервис, деньги и согласия" onClose={onClose}>

    {phase === 'loading' && <Text>Загрузка…</Text>}
    {phase === 'error' && <><Text>Раздел недоступен. Проверьте согласие родителя и роль плательщика.</Text><Button label="Повторить" onPress={reload} /></>}
    {phase === 'ready' && v && (confirm ? <>
      <Text heading font="title" size={26}>{confirm === 'urgent' ? 'Перейти на «Срочную помощь»?' : 'Вернуться к полной заботе?'}</Text>
      <Text>{confirm === 'urgent' ? 'Пассивный тариф: хранение архива и карты, подключение врача и скорой по запросу. Плановое сопровождение не входит. Цена и допуслуги требуют отдельного согласования.' : `Полный тариф: ${rubles(v.base_rub)}/мес. Дополнительные услуги согласуются отдельно.`}</Text>
      <Text>Смена тарифа сохраняет текущие заявки. При угрозе жизни сначала звоните 103 / 112.</Text>
      <Button label="Подтвердить смену тарифа" disabled={busy} onPress={change} />
      <Button kind="plain" label="Оставить текущий тариф" disabled={busy} onPress={() => { setConfirm(null); setFailed(false); }} />
    </> : <>
      <Text heading font="title" size={26}>{v.subscription === 'care' ? 'Пакет «Забота о родителях»' : 'Пассивный тариф «Срочная помощь»'}</Text>
      <Text font="strong">{v.subscription === 'care' ? `${rubles(v.base_rub)} / месяц за одного родителя` : 'Стоимость требует отдельного согласования'}</Text>
      <Text>{v.subscription === 'care' ? 'Включено: план визитов, связь с куратором, ведение медкарты и терапевт онлайн. Полный состав определяется договором.' : 'Хранение архива и карты + подключение врача и скорой по запросу. Плановое сопровождение не входит.'}</Text>
      <Text>Допуслуги: согласовано {rubles(v.approved_extra_rub)}. Это согласованные суммы, а не списания.</Text>
      <Text>Онлайн узкого специалиста — 9 640 ₽ · Выезд узкого специалиста — 24 780 ₽. Каждая услуга согласуется отдельно.</Text>
      {payer && <Button kind="plain" label="Управлять подпиской" onPress={() => setConfirm(v.subscription === 'care' ? 'urgent' : 'care')} />}
      <Text font="strong" color={colors.ok}>{`Сэкономлено за счёт партнёрских скидок клиник: ${rubles(v.discounts.reduce((sum, d) => sum + d.rub, 0))} за ${plural(v.discounts.length, 'месяц', 'месяца', 'месяцев')}`}</Text>

      <Text size={14} color={colors.muted}>Это анализы и обследования, оплаченные напрямую клиникам. В допуслуги и расходы по договору они не входят.</Text>
      {v.discounts.map(d => <Text key={d.month}>{d.month} · {partnerBasis[d.month] || 'услуга партнёрской клиники'} · скидка {rubles(d.rub)}</Text>)}
      <FamilyCalculator id={id} value={v} payer={!!payer} onSaved={reload} />
      <Text heading font="title" size={26}>Согласования оплаты</Text>
      {v.payments.map(p => <Row key={p.id} title={`${p.title} · ${rubles(p.amount_rub)}`} meta={p.decision ? p.decision.choice === 'agree' ? 'Согласовано' : 'Отказ записан' : 'Ждёт решения'} onPress={() => { onClose(); router.push(`/decision?id=${p.id}`); }} />)}
      {!v.payments.length && <Text>Согласований оплаты пока нет.</Text>}
      <Text heading font="title" size={26}>Расходы по договору</Text>
      {v.expenses.map(e => <Text key={e.id}>{date(e.date + 'T12:00:00Z', 'UTC')} · {e.title} · {rubles(e.rub)}</Text>)}
      {!v.expenses.length && <Text>Расходов пока нет.</Text>}
    </>)}
    {failed && <Text accessibilityRole="alert">Не удалось сменить тариф. Попробуйте ещё раз.</Text>}
  </Sheet>;
}
