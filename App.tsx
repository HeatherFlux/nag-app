import React, { useEffect, useState } from 'react';
import type { Device, Schedule, Session } from './src/api';
import { registerForPush } from './src/push';
import { clearSession, loadSession, saveSession } from './src/session';
import AddDevice from './src/screens/AddDevice';
import DeviceDetail from './src/screens/DeviceDetail';
import Devices from './src/screens/Devices';
import ScheduleEditor from './src/screens/ScheduleEditor';
import SignIn from './src/screens/SignIn';

type Route =
  | { name: 'list' } | { name: 'add' } | { name: 'device'; device: Device }
  | { name: 'schedule'; device: Device; itemId: string; schedule: Schedule | null };

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [route, setRoute] = useState<Route>({ name: 'list' });

  useEffect(() => { loadSession().then(setSession); }, []);
  useEffect(() => { if (session) registerForPush(session).catch((e) => console.warn('push registration failed', e)); }, [session]);

  if (session === undefined) return null;
  if (!session) return <SignIn onDone={async (s) => { await saveSession(s); setSession(s); }} />;

  const list = () => setRoute({ name: 'list' });
  switch (route.name) {
    case 'add': return <AddDevice session={session} onDone={list} onCancel={list} />;
    case 'device': return <DeviceDetail session={session} device={route.device} onBack={list}
      onEditSchedule={(itemId, schedule) => setRoute({ name: 'schedule', device: route.device, itemId, schedule })} />;
    case 'schedule': return <ScheduleEditor session={session} itemId={route.itemId} schedule={route.schedule}
      onDone={() => setRoute({ name: 'device', device: route.device })} />;
    default: return <Devices session={session} onAdd={() => setRoute({ name: 'add' })} onOpen={(device) => setRoute({ name: 'device', device })}
      onSignOut={async () => { await clearSession(); setSession(null); }} />;
  }
}
