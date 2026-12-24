import { createMock, Storage } from './api/mock';
import { ids } from './fixtures/family';
export { ids };
export function setup() {
  const map = new Map<string, string>();
  const storage: Storage = { async getItem(k) { return map.get(k) || null; }, async setItem(k, v) { map.set(k, v); } };
  return { storage, api: createMock(storage), map };
}
export async function opened(api: ReturnType<typeof createMock>) { await api.demoSignIn('parent'); await api.setAccess(ids.patient, ids.child, true); }
export const code = (name: string) => expect.objectContaining({ code: name });
