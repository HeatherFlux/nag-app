import { Buffer } from 'buffer';
import { BleManager, type Device } from 'react-native-ble-plx';
import { ADVERT_PREFIX, CHAR_INFO, CHAR_PROVISION, CHAR_STATUS, NAG_SERVICE, encodeProvision, parseStatus, type ProvisionPayload, type ProvisionStatus } from './protocol';

let manager: BleManager | null = null;
const ble = () => (manager ??= new BleManager());

export interface FoundPuck { id: string; name: string }

/** Scan for pucks that are in provisioning mode. Returns a stop function. */
export function scanForPucks(onFound: (p: FoundPuck) => void, onError: (e: Error) => void): () => void {
  const m = ble();
  m.startDeviceScan([NAG_SERVICE], null, (err, dev) => {
    if (err) return onError(err);
    if (dev) onFound({ id: dev.id, name: dev.name ?? dev.localName ?? ADVERT_PREFIX + dev.id.slice(-4) });
  });
  return () => m.stopDeviceScan();
}

/**
 * Hand Wi-Fi credentials + server URL + device token to the puck over BLE and wait until it
 * reports that it joined the network. The person never leaves the app or joins the puck's own Wi-Fi.
 */
export async function provisionPuck(puckId: string, payload: ProvisionPayload, onStatus: (s: ProvisionStatus) => void, timeoutMs = 45000): Promise<void> {
  const body = encodeProvision(payload);
  const m = ble();
  m.stopDeviceScan();
  const dev: Device = await m.connectToDevice(puckId, { timeout: 15000 });
  try {
    await dev.discoverAllServicesAndCharacteristics();
    await dev.requestMTU(247).catch(() => dev);
    const result = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Timed out waiting for the puck to join Wi-Fi')), timeoutMs);
      dev.monitorCharacteristicForService(NAG_SERVICE, CHAR_STATUS, (err, ch) => {
        if (err || !ch?.value) return;
        const st = parseStatus(Buffer.from(ch.value, 'base64').toString('utf8'));
        onStatus(st);
        if (st.state === 'connected') { clearTimeout(timer); resolve(); }
        if (st.state === 'failed') { clearTimeout(timer); reject(new Error(`Puck could not join Wi-Fi: ${st.reason}`)); }
      });
    });
    await dev.writeCharacteristicWithResponseForService(NAG_SERVICE, CHAR_PROVISION, Buffer.from(body, 'utf8').toString('base64'));
    await result;
  } finally {
    await dev.cancelConnection().catch(() => undefined);
  }
}

export async function readInfo(puckId: string): Promise<{ fw: string; id: string }> {
  const dev = await ble().connectToDevice(puckId);
  try {
    await dev.discoverAllServicesAndCharacteristics();
    const c = await dev.readCharacteristicForService(NAG_SERVICE, CHAR_INFO);
    return JSON.parse(Buffer.from(c.value!, 'base64').toString('utf8'));
  } finally { await dev.cancelConnection().catch(() => undefined); }
}
