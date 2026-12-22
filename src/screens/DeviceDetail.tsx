import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text } from 'react-native';
import { client, type Device, type Item, type Schedule, type Session } from '../api';
import { Button, Err, Field, H, Row, Screen } from '../ui';

export default function DeviceDetail({ session, device, onBack, onEditSchedule }: {
  session: Session; device: Device; onBack: () => void; onEditSchedule: (itemId: string, s: Schedule | null) => void;
}) {
  const api = client(session);
  const [name, setName] = useState(device.name); const [itemId, setItemId] = useState(device.item_id);
  const [items, setItems] = useState<Item[]>([]); const [newItem, setNewItem] = useState('');
  const [schedules, setSchedules] = useState<Schedule[]>([]); const [err, setErr] = useState<string | null>(null);
  const load = useCallback(async () => {
    try { setItems(await api.items()); if (itemId) setSchedules(await api.schedules(itemId)); else setSchedules([]); } catch (e) { setErr((e as Error).message); }
  }, [itemId]);
  useEffect(() => { load(); }, [load]);
  const wrap = (f: () => Promise<unknown>) => async () => { try { setErr(null); await f(); } catch (e) { setErr((e as Error).message); } };

  return (
    <Screen title={device.name} onBack={onBack}>
      <Err msg={err} />
      <Field label="Name" value={name} onChangeText={setName} />
      <Button label="Save name" kind="plain" onPress={wrap(async () => { await api.updateDevice(device.id, { name }); })} />
      <H>Item this puck watches</H>
      {items.map((i) => <Row key={i.id} title={`${i.id === itemId ? '● ' : '○ '}${i.name}`} sub={i.kind}
        onPress={wrap(async () => { await api.updateDevice(device.id, { item_id: i.id }); setItemId(i.id); })} />)}
      <Field label="Or create a new item" value={newItem} onChangeText={setNewItem} autoCapitalize="sentences" />
      {newItem.trim() ? <Button label="Create and use" kind="plain" onPress={wrap(async () => {
        const it = await api.createItem(newItem.trim(), 'generic'); await api.updateDevice(device.id, { item_id: it.id }); setItemId(it.id); setNewItem('');
      })} /> : null}
      <H>Schedules</H>
      {!itemId ? <Text>Pick an item first.</Text> : null}
      {schedules.map((s) => <Row key={s.id} title={s.name} sub={`${s.times.join(', ')} · ${s.timezone}${s.min_weight_decrease_g ? ` · lighter by ${s.min_weight_decrease_g} g` : ''}`} onPress={() => onEditSchedule(itemId!, s)} />)}
      {itemId ? <Button label="Add schedule" onPress={() => onEditSchedule(itemId, null)} /> : null}
      <Button label="Remove puck" kind="danger" onPress={() => Alert.alert('Remove this puck?', 'It will stop reporting.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: wrap(async () => { await api.deleteDevice(device.id); onBack(); }) }])} />
    </Screen>
  );
}
