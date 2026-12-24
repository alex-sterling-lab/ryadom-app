import { Launch, LaunchAction, launchDone } from '../../contract/onboarding';
import { moment } from '../../dates';
import { Button } from '../../ui/Button';
import { Text } from '../../ui/Text';
import { DoctorWelcome } from './DoctorWelcome';
export const launchTitles = ['Знакомство с ведущим врачом', 'Познакомить маму с врачом', 'Архивы и согласие', 'Первичный осмотр', 'План на 3–6 месяцев'];
export function Step({ step, value: v, tz, parent, busy, act }: { step: number; value: Launch; tz: string; parent: boolean; busy: boolean; act: (action: LaunchAction) => void }) {
  if (step === 0) return <><Text>Знакомство с Ильёй Орловым · 30⁠–⁠50 мин. Выберите удобное окно.</Text>
    {v.slot && <Text>Выбрано: {moment(v.slot, tz)}</Text>}
    {v.slots.map(slot => <Button key={slot} kind="plain" label={moment(slot, tz)} disabled={busy || Date.parse(slot) <= Date.now()} onPress={() => act({ type: 'slot', value: slot })} />)}</>;
  if (step === 1) return <><DoctorWelcome />
    <Text>{v.card_channel ? `Отправлено в демо через ${v.card_channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'}. Визитка доступна в кабинете родителя.` : 'Отправка имитируется: сообщения во внешние сервисы не уходят.'}</Text>
    <Button label="Отправить визитку маме в WhatsApp" disabled={busy} onPress={() => act({ type: 'card', value: 'whatsapp' })} />
    <Button kind="plain" label="Отправить визитку маме в Telegram" disabled={busy} onPress={() => act({ type: 'card', value: 'telegram' })} /></>;
  if (step === 2) return <><Text>В демо используем три вымышленные фотографии выписок. Личные документы не загружаются.</Text>
    <Text>{v.photos ? `Прикреплено: ${v.photos} фото выписок` : 'Фото ещё не прикреплены'}</Text>
    <Button label="Прикрепить пакет фото выписок" disabled={busy || !!v.photos} onPress={() => act({ type: 'photos' })} />
    <Text>{v.archives_requested ? 'Прошлая поликлиника · запрос отправлен; диагностический центр · ожидаем архив. Демо-запросы сохранены у куратора.' : 'Запросы архивов из прошлых клиник ещё не созданы.'}</Text>
    <Button kind="plain" label="Запросить архивы из прошлых клиник" disabled={busy || v.archives_requested} onPress={() => act({ type: 'archives' })} />
    <Text>{v.consent_at ? 'Базовое согласие подтверждено родителем в демо.' : 'Базовое согласие на сопровождение и обработку данных. Подтверждает только сам родитель в своём кабинете; это не действительное ИДС.'}</Text>
    {parent && !v.consent_at && <Button label="Подтвердить базовое согласие в демо" disabled={busy} onPress={() => act({ type: 'consent' })} />}</>;
  if (step === 3) return <><Text>Елена Павловна Соколова · местный терапевт, Самара. Первичный осмотр дома · 1,5⁠–⁠2 часа. Илья Орлов подключится онлайн из Москвы.</Text>
    <Text>Подготовьте выписки, список лекарств и вопросы. Удобное место для осмотра и телефон для связи. Медицинскую подготовку уточнит врач.</Text>
    {v.exam_at && <Text>Визит: {moment(v.exam_at, tz)}</Text>}
    {v.exam_slots.map(slot => <Button key={slot} kind="plain" label={moment(slot, tz)} disabled={busy || Date.parse(slot) <= Date.now()} onPress={() => act({ type: 'exam', value: slot })} />)}</>;
  return <><Text>Первые 3 месяца: собрать архив, обсудить результаты первичного осмотра и согласовать календарь наблюдения. Месяцы 4–6: пересмотр целей с ведущим врачом, профилактика и плановые визиты.</Text>
    <Text>Все предыдущие шаги должны быть завершены, включая согласие родителя. Утверждение доступно плательщику. Назначения и платные услуги согласуются отдельно.</Text>
    <Button label="Утвердить план и перейти к регулярной заботе" disabled={busy || !launchDone(v).slice(0, 4).every(Boolean)} onPress={() => act({ type: 'approve' })} /></>;
}
