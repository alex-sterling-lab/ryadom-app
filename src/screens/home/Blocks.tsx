import { View } from 'react-native';
import { Home } from '../../contract/api';
import { Task } from '../../contract/types';
import { date, rubles } from '../../dates';
import { t } from '../../strings';
import { Block } from '../../ui/Block';
import { Button } from '../../ui/Button';
import { Row } from '../../ui/Row';
import { Text } from '../../ui/Text';
export const decisionMeta = (task: Task, tz: string) => [task.kind === 'money' ? 'По назначению невролога' : 'Контроль ВГД', task.price_rub !== null && rubles(task.price_rub), task.kind === 'date' && 'Три даты на выбор', task.reply_by && `до ${date(task.reply_by, tz)}`].filter(Boolean).join(' · ');
export function Ask({ tasks, tz, parentName, onOpen }: { tasks: Task[]; tz: string; parentName: string; onOpen: (task: Task) => void }) {
  if (!tasks.length) return null;
  return <>{tasks.map((task, i) => <Block key={task.id} title={i ? undefined : t.waiting}><View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}><View style={{ flexGrow: 1, flexBasis: 150, gap: 6 }}><Text font="strong">{task.title}</Text><Text>Забота: {parentName}</Text><Text size={14}>{decisionMeta(task, tz)}</Text></View><Button kind="plain" label={task.kind === 'date' ? 'Выбрать время' : 'Согласовать'} onPress={() => onOpen(task)} style={{ marginLeft: 'auto', paddingHorizontal: 14 }} /></View></Block>)}</>;
}
export function MyQuestions({ tasks, onOpen }: { tasks: Task[]; onOpen: (task: Task) => void }) {
  return tasks.length ? <Block title={t.yourQuestions}>{tasks.map(q => <Row key={q.id} first title={q.title} onPress={() => onOpen(q)} />)}</Block> : null;
}
