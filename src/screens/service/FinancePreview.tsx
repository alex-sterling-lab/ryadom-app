import { useCallback } from 'react';
import { View } from 'react-native';
import { api } from '../../api';
import { plural, rubles } from '../../dates';
import { colors } from '../../theme';
import { useLoad } from '../../useLoad';
import { Text } from '../../ui/Text';
export function FinancePreview({ id }: { id: string }) {
  const { data } = useLoad(useCallback(() => api.getFinance(id), [id]));
  if (!data) return null;
  return <View style={{ gap: 8 }}><Text font="strong">{data.subscription === 'care' ? `Забота о родителях · ${rubles(data.base_rub)}/мес` : 'Срочная помощь'}</Text>
    <Text size={13}>Допуслуги по договору: согласовано {rubles(data.approved_extra_rub)}</Text>
    <Text size={13}>Узкий специалист: онлайн {rubles(9640)}, выезд {rubles(24780)}</Text>
    <Text size={14} color={colors.ok} style={{ backgroundColor: colors.okBg, padding: 10, borderRadius: 10 }}>Скидки партнёров на анализы и обследования за {plural(data.discounts.length, 'месяц', 'месяца', 'месяцев')}: {rubles(data.discounts.reduce((sum, d) => sum + d.rub, 0))}. Оплата напрямую клиникам, вне договора.</Text>
  </View>;
}
