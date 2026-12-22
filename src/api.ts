// Deliberately tiny API client (the app needs 12 calls). The full typed client is nag-sdk.
export interface Session { baseUrl: string; token: string }
export interface Item { id: string; name: string; kind: string }
export interface Device { id: string; name: string; item_id: string | null; online: boolean; last_seen_at: string | null; last_weight_g: number | null; last_state: string | null }
export interface Schedule {
  id: string; item_id: string; name: string; times: string[]; days: number[]; timezone: string; enabled: boolean;
  min_weight_decrease_g: number | null; next_due_at: string | null;
}
export type ScheduleInput = Omit<Schedule, 'id' | 'item_id' | 'next_due_at' | 'enabled'> & { enabled?: boolean };

export class ApiError extends Error { constructor(public status: number, message: string) { super(message); } }

export function client(s: Session) {
  const call = async <T,>(method: string, path: string, body?: unknown): Promise<T> => {
    const r = await fetch(s.baseUrl.replace(/\/+$/, '') + path, {
      method, headers: { 'content-type': 'application/json', ...(s.token ? { authorization: `Bearer ${s.token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (r.status === 204) return undefined as T;
    const j: any = await r.json().catch(() => null);
    if (!r.ok) throw new ApiError(r.status, j?.error?.message ?? `HTTP ${r.status}`);
    return j as T;
  };
  return {
    items: () => call<{ data: Item[] }>('GET', '/v1/items').then((r) => r.data),
    createItem: (name: string, kind: string) => call<Item>('POST', '/v1/items', { name, kind }),
    updateItem: (id: string, p: Partial<Item>) => call<Item>('PATCH', `/v1/items/${id}`, p),
    devices: () => call<{ data: Device[] }>('GET', '/v1/devices').then((r) => r.data),
    device: (id: string) => call<Device>('GET', `/v1/devices/${id}`),
    createDevice: (name: string, item_id: string | null) => call<Device & { token: string }>('POST', '/v1/devices', { name, item_id }),
    updateDevice: (id: string, p: { name?: string; item_id?: string | null }) => call<Device>('PATCH', `/v1/devices/${id}`, p),
    deleteDevice: (id: string) => call<void>('DELETE', `/v1/devices/${id}`),
    schedules: (item_id: string) => call<{ data: Schedule[] }>('GET', `/v1/schedules?item_id=${item_id}`).then((r) => r.data),
    createSchedule: (item_id: string, s: ScheduleInput) => call<Schedule>('POST', '/v1/schedules', { item_id, ...s }),
    updateSchedule: (id: string, s: Partial<ScheduleInput>) => call<Schedule>('PATCH', `/v1/schedules/${id}`, s),
    deleteSchedule: (id: string) => call<void>('DELETE', `/v1/schedules/${id}`),
    registerPush: (expo_push_token: string, name: string) => call('POST', '/v1/channels', { type: 'push', name, config: { expo_push_token } }),
    channels: () => call<{ data: { id: string; type: string; config: any }[] }>('GET', '/v1/channels').then((r) => r.data),
  };
}

export async function signIn(baseUrl: string, email: string, password: string, register: boolean): Promise<Session> {
  const path = register ? '/v1/accounts' : '/v1/auth/token';
  const r = await fetch(baseUrl.replace(/\/+$/, '') + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }) });
  const j: any = await r.json().catch(() => null);
  if (!r.ok) throw new ApiError(r.status, j?.error?.message ?? `HTTP ${r.status}`);
  return { baseUrl, token: j.token };
}
