import { useState } from 'react';
import { Block } from '../../ui/Block';
import { Row } from '../../ui/Row';
import { Text } from '../../ui/Text';
import { Rights } from '../family/Rights';
import { Finance } from './Finance';
import { FinancePreview } from './FinancePreview';
import { Service } from './Service';
export function ServiceLinks({ id, payer, open, accepted }: { id: string; payer: boolean; open: boolean; accepted: boolean }) {
  const [section, setSection] = useState<'finance' | 'service' | 'documents' | 'views' | null>(null);
  return <>
    <Block title="Сервис, деньги и права">
      {accepted && payer && <FinancePreview id={id} />}
      <Text>Расходы согласует только плательщик. Медицинские согласия оформляет пациент.</Text>
      {accepted && payer && <Row first title="Тариф, скидки и семейный калькулятор" onPress={() => setSection('finance')} />}
      {open && <Row title="Дополнительные услуги и расходы" onPress={() => setSection('service')} />}
      {open ? <><Row title="Договор и инфор­мированные согласия (ИДС)" onPress={() => setSection('documents')} />
        <Row title="Журнал доступов к медкарте" onPress={() => setSection('views')} /><Row title="Копии документов" onPress={() => setSection('documents')} /></> : <Text>ИДС, медицинские документы и журнал скрыты до согласия родителя или по его решению.</Text>}
    </Block>
    {section === 'finance' && <Finance id={id} onClose={() => setSection(null)} />}
    {section === 'service' && <Service id={id} onClose={() => setSection(null)} />}
    {(section === 'documents' || section === 'views') && <Rights id={id} kind={section} onClose={() => setSection(null)} />}
  </>;
}
