import { describe, expect, it } from 'vitest';
import { encodeProvision, parseStatus } from '../src/protocol';

describe('provisioning payload', () => {
  const ok = { ssid: 'Home', password: 'pw', server: 'http://192.168.1.5:8787/', token: 'ndt_x' };
  it('encodes and trims the trailing slash', () => {
    expect(JSON.parse(encodeProvision(ok))).toEqual({ ssid: 'Home', password: 'pw', server: 'http://192.168.1.5:8787', token: 'ndt_x' });
  });
  it('rejects bad input', () => {
    expect(() => encodeProvision({ ...ok, ssid: '' })).toThrow();
    expect(() => encodeProvision({ ...ok, server: 'http://localhost:8787' })).toThrow(/localhost/);
    expect(() => encodeProvision({ ...ok, server: 'nag.local' })).toThrow();
  });
  it('parses status strings', () => {
    expect(parseStatus('connected')).toEqual({ state: 'connected' });
    expect(parseStatus('failed:bad password')).toEqual({ state: 'failed', reason: 'bad password' });
  });
});
