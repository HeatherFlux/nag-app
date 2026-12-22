import React, { useEffect, useRef, useState } from 'react';
import { PermissionsAndroid, Platform, Text } from 'react-native';
import { client, type Session } from '../api';
import { provisionPuck, scanForPucks, type FoundPuck } from '../provision';
import { Button, Err, Field, H, Row, Screen } from '../ui';

type Step = 'name' | 'scan' | 'wifi' | 'working' | 'done';

export default function AddDevice({ session, onDone, onCancel }: { session: Session; onDone: () => void; onCancel: () => void }) {
  const [step, setStep] = useState<Step>('name');
  const [name, setName] = useState(''); const [itemName, setItemName] = useState(''); const [pills, setPills] = useState(false);
  const [found, setFound] = useState<FoundPuck[]>([]); const [puck, setPuck] = useState<FoundPuck | null>(null);
  const [ssid, setSsid] = useState(''); const [wifiPw, setWifiPw] = useState('');
  const [err, setErr] = useState<string | null>(null); const [status, setStatus] = useState('');
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);

  const startScan = async () => {
    setErr(null);
    if (Platform.OS === 'android') {
      const r = await PermissionsAndroid.requestMultiple([
        'android.permission.BLUETOOTH_SCAN' as any, 'android.permission.BLUETOOTH_CONNECT' as any, 'android.permission.ACCESS_FINE_LOCATION' as any]);
      if (Object.values(r).some((v) => v !== 'granted')) return setErr('Bluetooth permission is needed to find the puck.');
    }
    setStep('scan'); setFound([]);
    stop.current = scanForPucks((p) => setFound((f) => (f.some((x) => x.id === p.id) ? f : [...f, p])), (e) => setErr(e.message));
  };

  const provision = async () => {
    setErr(null); setStep('working'); stop.current?.();
    try {
      const api = client(session);
      setStatus('Creating the device…');
      const item = itemName.trim() ? await api.createItem(itemName.trim(), pills ? 'pills' : 'generic') : null;
      const dev = await api.createDevice(name.trim(), item?.id ?? null);
      setStatus('Sending Wi-Fi details to the puck…');
      try {
        await provisionPuck(puck!.id, { ssid, password: wifiPw, server: session.baseUrl, token: dev.token }, (s) => setStatus(`Puck: ${s.state}`));
      } catch (e) { await api.deleteDevice(dev.id).catch(() => undefined); throw e; }   // don't leave a dead device behind
      setStep('done');
    } catch (e) { setErr((e as Error).message); setStep('wifi'); }
  };

  return (
    <Screen title="Add a puck" onBack={onCancel}>
      <Err msg={err} />
      {step === 'name' && (<>
        <Field label="Puck name" value={name} onChangeText={setName} placeholder="Bathroom shelf" />
        <Field label="What is it for? (item)" value={itemName} onChangeText={setItemName} placeholder="Blood pressure pills" />
        <Button label={pills ? 'Pills: must come back lighter ✓' : 'Pills: must come back lighter'} kind="plain" onPress={() => setPills(!pills)} />
        <Text>Plug the puck in. A new puck advertises itself over Bluetooth automatically (hold BOOT for 3 s to re-enter pairing).</Text>
        <Button label="Find my puck" onPress={() => (name.trim() ? startScan() : setErr('Give the puck a name'))} />
      </>)}
      {step === 'scan' && (<>
        <H>Pucks nearby</H>
        {found.length === 0 ? <Text>Searching…</Text> : null}
        {found.map((p) => <Row key={p.id} title={p.name} onPress={() => { stop.current?.(); setPuck(p); setStep('wifi'); }} />)}
      </>)}
      {step === 'wifi' && (<>
        <H>Home Wi-Fi (2.4 GHz)</H>
        <Field label="Wi-Fi name" value={ssid} onChangeText={setSsid} />
        <Field label="Wi-Fi password" value={wifiPw} onChangeText={setWifiPw} secureTextEntry />
        <Button label="Connect puck" onPress={provision} />
      </>)}
      {step === 'working' && <Text>{status || 'Working…'}</Text>}
      {step === 'done' && (<><Text>The puck joined your Wi-Fi and is ready. Next, add a schedule for it.</Text><Button label="Done" onPress={onDone} /></>)}
    </Screen>
  );
}
