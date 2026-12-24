import { Home } from '../contract/api';
import { Level, Patient } from '../contract/types';

// Только для показа состояний и снимков: /home?state=…. Убрать вместе с демо.
export const previews = ['normal', 'loading', 'error', 'offline', 'empty', 'closed', 'stale', 'question', 'urgent', 'two'] as const;
export type Preview = typeof previews[number];
const one = (v?: string | string[]) => Array.isArray(v) ? v[0] : v;

export function readPreview(query?: string | string[]): Preview {
  return previews.find(p => p === one(query)) || 'normal';
}
const texts: Partial<Record<Preview, [Level, string]>> = {
  question: ['question', 'Близкий человек два дня хуже спит. Осмотр врача завтра, до визита звоним утром и вечером.'],
  urgent: ['urgent', 'Близкому человеку стало плохо. Врач скорой уже рядом. Диспетчер на связи и расскажет, что проис\u00adходит.'],
};
/** Подменяет данные экрана под нужное состояние. */
export function previewHome(home: Home, preview: Preview, second = false, now = Date.now()): Home {
  const status = home.status;
  if (preview === 'closed') return { ...home, access_closed: true, status: null, decisions: [], events: [], upcoming: null };
  if (preview === 'empty') return { ...home, status: null, decisions: [], events: [], upcoming: null };
  if (preview === 'stale' && status) return { ...home, status: { ...status, created_at: new Date(now - 20 * 86_400_000).toISOString() } };
  const change = texts[preview];
  return change && status ? { ...home, status: { ...status, level: change[0], text: change[1], created_at: preview === 'urgent' ? new Date(now - 5 * 60_000).toISOString() : status.created_at } } : home;
}
/** Переключатель использует только реальные записи демо-стейта. */
export const previewParents = (parents: Patient[], preview: Preview): Patient[] =>
  parents;
