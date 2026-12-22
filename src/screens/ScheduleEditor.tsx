import React, { useState } from 'react';
import { client, type Schedule, type Session } from '../api';
import { Button, Err, Field, H, Screen } from '../ui';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function ScheduleEditor({ session, itemId, schedule, onDone }: { session: Session; itemId: string; schedule: Schedule | null; onDone: () => void }) {
  const [name, setName] = useState(schedule?.name ?? 'Daily');
  const [times, setTimes] = useState((schedule?.times ?? ['08:00']).join(', '));
  const [days, setDays] = useState<number[]>(schedule?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [tz, setTz] = useState(schedule?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC');
  const [grams, setGrams] = useState(schedule?.min_weight_decrease_g ? String(schedule.min_weight_decrease_g) : '');
  const [err, setErr] = useState<string | null>(null);
  const api = client(session);

  const save = async () => {
    try {
      const body = {
        name, times: times.split(/[,\s]+/).filter(Boolean), days, timezone: tz,
        min_weight_decrease_g: grams.trim() ? Number(grams) : null,
      };
      if (schedule) await api.updateSchedule(schedule.id, body); else await api.createSchedule(itemId, body);
      onDone();
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <Screen title={schedule ? 'Edit schedule' : 'New schedule'} onBack={onDone}>
      <Err msg={err} />
      <Field label="Name" value={name} onChangeText={setName} autoCapitalize="sentences" />
      <Field label="Times (24h, comma separated)" value={times} onChangeText={setTimes} placeholder="08:00, 20:30" />
      <H>Days</H>
      {DAYS.map((d, i) => <Button key={d} kind="plain" label={`${days.includes(i) ? '✓' : '○'} ${d}`} onPress={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i].sort())} />)}
      <Field label="Time zone" value={tz} onChangeText={setTz} />
      <Field label="Pills: must come back at least this many grams lighter (blank = off)" value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
      <Button label="Save" onPress={save} />
      {schedule ? <Button label="Delete schedule" kind="danger" onPress={async () => { await api.deleteSchedule(schedule.id); onDone(); }} /> : null}
    </Screen>
  );
}
