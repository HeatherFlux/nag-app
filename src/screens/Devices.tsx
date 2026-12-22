import React, { useCallback, useEffect, useState } from 'react';
import { client, type Device, type Item, type Session } from '../api';
import { Button, Err, H, Row, Screen } from '../ui';

export default function Devices({ session, onAdd, onOpen, onSignOut }: { session: Session; onAdd: () => void; onOpen: (d: Device) => void; onSignOut: () => void }) {
  const [devices, setDevices] = useState<Device[]>([]); const [items, setItems] = useState<Item[]>([]); const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => {
    try { const api = client(session); const [d, i] = await Promise.all([api.devices(), api.items()]); setDevices(d); setItems(i); setErr(null); } catch (e) { setErr((e as Error).message); }
  }, [session]);
  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t); }, [load]);
  return (
    <Screen title="Pucks">
      <Err msg={err} />
      {devices.length === 0 ? <H>No pucks yet</H> : null}
      {devices.map((d) => (
        <Row key={d.id} title={d.name} onPress={() => onOpen(d)}
          sub={`${items.find((i) => i.id === d.item_id)?.name ?? 'No item set'} · ${d.online ? 'online' : 'offline'}${d.last_weight_g != null ? ` · ${d.last_weight_g} g` : ''}`} />
      ))}
      <Button label="Add a puck" onPress={onAdd} />
      <Button label="Sign out" kind="plain" onPress={onSignOut} />
    </Screen>
  );
}
