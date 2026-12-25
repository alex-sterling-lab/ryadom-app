import { useState } from 'react';
import { Button } from '../../ui/Button';
import { SafetyItem } from '../../contract/support';
import { Text } from '../../ui/Text';
import { Toggle } from '../../ui/Toggle';
export function Safety({ items, editable, busy, save }: { items: SafetyItem[]; editable: boolean; busy: boolean; save: (id: string, done: boolean) => void }) {
  const [expanded, setExpanded] = useState(false);
  return <><Text heading size={24}>Безо­пасность квартиры</Text><Text size={18}>Проверено: {items.filter(i => i.done).length} из {items.length}.</Text>
    {(expanded ? items : items.slice(0, 4)).map(item => editable ? <Toggle key={item.id} label={item.title} displayLabel={item.title.replace('Профилактика', 'Профи­лактика')} on={item.done} textSize={18} minHeight={56} disabled={busy} onPress={() => save(item.id, !item.done)} /> : <Text key={item.id} size={18}>{item.title} · {item.done ? 'Проверено' : 'Не проверено'}</Text>)}
    {items.length > 4 && <Button kind="text" label={expanded ? 'Свернуть проверки' : `Ещё ${items.length - 4} проверки`} onPress={() => setExpanded(v => !v)} />}
  </>;
}
