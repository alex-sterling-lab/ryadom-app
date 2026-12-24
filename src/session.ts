import { demoSignIn, resetDemo } from './api';
import { selectPatient } from './family-selection';
import { Role } from './contract/types';

// Роль выбирают на входе (app/index.tsx). Экраны роль не меняют, только читают через Gate.
let current: Role | null = null;
export const role = () => current;
export const homeOf = { child: '/home', parent: '/parent', curator: '/queue' } as const satisfies Record<Role, string>;

export async function signIn(next: Role, profileId?: string) { await demoSignIn(next, profileId); selectPatient(null); current = next; }
/** Экран открыт прямой ссылкой, минуя вход: берём роль, которой он принадлежит. Выбранную роль не трогаем. */
export async function ensure(fallback: Role, profileId?: string) { if (!current) await signIn(fallback, profileId); return current!; }
/** «Начать сначала»: демо-данные и роль возвращаются к исходным. */
export async function startOver() { await resetDemo(); selectPatient(null); current = null; }
