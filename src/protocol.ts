/**
 * Device provisioning protocol (BLE GATT). MUST match nag-firmware/src/provisioning.*.
 * See ARCHITECTURE.md "Device protocol".
 */
export const NAG_SERVICE = '4e414700-0000-4000-8000-00805f9b34fb';
/** read: JSON {"fw","id"} */
export const CHAR_INFO = '4e414701-0000-4000-8000-00805f9b34fb';
/** write: JSON {"ssid","password","server","token"} */
export const CHAR_PROVISION = '4e414702-0000-4000-8000-00805f9b34fb';
/** read+notify: "idle" | "connecting" | "connected" | "failed:<reason>" */
export const CHAR_STATUS = '4e414703-0000-4000-8000-00805f9b34fb';
export const ADVERT_PREFIX = 'NAG-';

export interface ProvisionPayload { ssid: string; password: string; server: string; token: string }

export function encodeProvision(p: ProvisionPayload): string {
  if (!p.ssid || p.ssid.length > 32) throw new Error('Wi-Fi name must be 1-32 characters');
  if (p.password.length > 63) throw new Error('Wi-Fi password must be at most 63 characters');
  if (!/^https?:\/\//.test(p.server)) throw new Error('Server URL must start with http:// or https://');
  if (/localhost|127\.0\.0\.1/.test(p.server)) throw new Error('The puck cannot reach "localhost" - use your server\'s LAN address or domain');
  return JSON.stringify({ ssid: p.ssid, password: p.password, server: p.server.replace(/\/+$/, ''), token: p.token });
}

export type ProvisionStatus = { state: 'idle' | 'connecting' | 'connected' } | { state: 'failed'; reason: string };
export function parseStatus(s: string): ProvisionStatus {
  if (s.startsWith('failed')) return { state: 'failed', reason: s.slice(7) || 'unknown' };
  if (s === 'connecting' || s === 'connected') return { state: s };
  return { state: 'idle' };
}
