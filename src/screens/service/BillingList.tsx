import { Payment } from '../../contract/finance';
import { rubles } from '../../dates';
import { Block } from '../../ui/Block';
import { Row } from '../../ui/Row';
import { Text } from '../../ui/Text';
export function BillingList({ items, onOpen }: { items: Payment[]; onOpen: (id: string) => void }) {
  if (!items.length) return null;
  return <Block title="Требует вашего согласования" gap>
    <Text>Медицинские подробности скрыты по решению родителя</Text>
    {items.map(p => <Row key={p.id} first title={`${p.title} · ${rubles(p.amount_rub)}`} meta="Согласовать оплату" onPress={() => onOpen(p.id)} />)}
  </Block>;
}
