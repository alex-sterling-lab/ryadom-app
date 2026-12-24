import { useCallback, useState } from 'react';
import { api } from '../../api';
import { CareProfile } from '../../contract/operations';
import { useLoad } from '../../useLoad';
import { Block } from '../../ui/Block';
import { Row } from '../../ui/Row';
import { Text } from '../../ui/Text';
import { Medical } from '../medical/Medical';
export function CareFocus({ id, profile = 'chronic' }: { id: string; profile?: CareProfile }) {
  const [section, setSection] = useState('');
  const { data } = useLoad(useCallback(() => api.getCareSummary(id), [id]));
  return <><Block title={profile === 'healthy' ? 'Профилактика' : profile === 'heavy' ? 'Контур ухода' : 'Плановая терапия'}>
    {profile === 'healthy' ? <><Text>Закрыто рисков: {data?.risks.filter(r => r.status === 'В норме').length || 0} из {data?.risks.length || 0}</Text><Row first title="Годовой календарь скринингов" onPress={() => setSection('Прививки и обследования')} /></> : profile === 'heavy' ? <><Text>Заботу ведут семья и сиделка по согласию родителя.</Text><Row first title="Уход и отчёты смены" onPress={() => setSection('Уход за тяжёлым пациентом')} /></> : <><Row first title="Дневник давления и сахара" onPress={() => setSection('Дневник')} /><Row title="Лист назначений и коррекция терапии" onPress={() => setSection('Лекарства')} /></>}
  </Block>
    {!!section && <Medical key={section} id={id} initialSection={section} onClose={() => setSection('')} />}
  </>;
}
