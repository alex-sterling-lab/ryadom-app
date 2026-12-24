import { useState } from 'react';
import { api } from '../../api';
import { Finance } from '../../contract/finance';
import { rubles } from '../../dates';
import { Button } from '../../ui/Button';
import { Choice } from '../../ui/Choice';
import { Text } from '../../ui/Text';
export function FamilyCalculator({ id, value, payer, onSaved }: { id: string; value: Finance; payer: boolean; onSaved: () => void }) {
  const [count, setCount] = useState(value.family_count || 1);
  const [busy, setBusy] = useState(false), [note, setNote] = useState('');
  const extra = value.family_rate_rub * count, total = value.base_rub + extra;
  const send = async () => {
    if (busy) return; setBusy(true); setNote('');
    try { await api.requestFamilyQuote(id, count); setNote('Расчёт передан куратору. Подключения и оплаты нет.'); onSaved(); }
    catch { setNote('Не удалось передать расчёт. Попробуйте ещё раз.'); } finally { setBusy(false); }
  };
  return <>
    <Text heading font="title" size={26}>Забота для всей семьи</Text>
    <Text>Добавьте второго родителя или другого члена семьи: +{rubles(value.family_rate_rub)}/мес за человека вместо {rubles(value.base_rub)}.</Text>
    {[1, 2, 3].map(n => <Choice key={n} label={`Ещё ${n} чел.`} checked={count === n} onPress={() => { setCount(n); setNote(''); }} />)}
    <Text font="strong">Дополнительно: {rubles(extra)}/мес · Всего: {rubles(total)}/мес</Text>
    <Text>Пример расчёта для полного тарифа «Забота о родителях». Условия демонстрационные; договор и согласие каждого участника оформляются отдельно.</Text>
    {payer && <Button label="Передать расчёт куратору" disabled={busy} onPress={send} />}
    {!!value.family_count && <Text>{`Последний переданный расчёт: ещё ${value.family_count} чел.`}</Text>}
    {!!note && <Text accessibilityLiveRegion="polite">{note}</Text>}
  </>;
}
