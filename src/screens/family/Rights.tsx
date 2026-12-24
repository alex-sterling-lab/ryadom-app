import { useCallback, useState } from 'react';
import { api } from '../../api';
import { moment } from '../../dates';
import { useLoad } from '../../useLoad';
import { Button } from '../../ui/Button';
import { Sheet } from '../../ui/Sheet';
import { Text } from '../../ui/Text';
export function Rights({ id, kind, onClose }: { id: string; kind: 'documents' | 'views'; onClose: () => void }) {
  const { data, phase, reload } = useLoad(useCallback(async () => ({ rights: await api.getRights(id), me: await api.me() }), [id]));
  const [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const [section, setSection] = useState(kind);
  const send = async () => {
    if (busy) return; setBusy(true); setFailed(false);
    try { await api.requestCopies(id); reload(); } catch { setFailed(true); } finally { setBusy(false); }
  };
  const tz = data?.me.parents.find(p => p.id === id)?.tz || 'Europe/Samara';
  const request = data?.rights.copies;
  return <Sheet title={section === 'documents' ? 'Договор и инфор­мированные согласия (ИДС)' : 'Журнал доступов к медкарте'} onClose={onClose} titleSize={30}>
    <Text>Демо: документы, даты и подтверждения вымышлены. Настоящие документы и SMS здесь не оформляются.</Text>
    {phase === 'loading' && <Text>Загрузка…</Text>}
    {phase === 'error' && <><Text>Медицинские документы и журнал доступны родителю и участникам с открытым доступом.</Text><Button label="Повторить" onPress={reload} /></>}
    {phase === 'ready' && data && <>
      <Button kind="plain" minHeight={56} label={section === 'documents' ? 'Показать журнал доступов' : 'Показать ИДС'} onPress={() => setSection(section === 'documents' ? 'views' : 'documents')} />
      {section === 'documents' ? <>
        {data.rights.documents.map(d => <Text key={d.id}>{d.title} · {moment(d.signed_at, tz)} · {d.confirmation}</Text>)}
        {!data.rights.documents.length && <Text>Подписанных документов пока нет.</Text>}
        <Text>Медицинские сведения защищены врачебной тайной. Близкие получают их с согласия родителя; доступ можно отозвать. Согласование цены не заменяет ИДС перед вмешательством.</Text>
        <Text>Можно запросить второе мнение и официальные копии документов. Полный договор и условия обработки данных выдаёт клиника.</Text>
      </> : <>
        <Text>Кто и когда открывал медкарту в этом демо. Внутренние заметки и переписка в журнал не передаются.</Text>
        {data.rights.views.map((v, i) => <Text key={i}>{v.name} · {moment(v.at, tz)}</Text>)}
        {!data.rights.views.length && <Text>Открытий медкарты пока не было.</Text>}
      </>}
      {request && <Text accessibilityLiveRegion="polite">Запрос копий № {request.id} · {request.state === 'done' ? 'Обработан куратором' : request.state === 'cancelled' ? 'Отменён' : 'Передан куратору'} · {moment(request.created_at, tz)}</Text>}
      <Button label="Запросить официальные копии документов" textSize={18} minHeight={56} disabled={busy || !!request && !['done', 'cancelled'].includes(request.state)} onPress={send} />
      <Text>Заявка на копии, без скачивания. Куратор уточнит состав и безопасный способ выдачи после проверки доступа.</Text>
      {failed && <Text accessibilityRole="alert">Не удалось отправить запрос. Попробуйте ещё раз.</Text>}
    </>}
  </Sheet>;
}
