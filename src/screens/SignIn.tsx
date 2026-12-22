import React, { useState } from 'react';
import { signIn, type Session } from '../api';
import { Button, Err, Field, Screen } from '../ui';

export default function SignIn({ onDone }: { onDone: (s: Session) => void }) {
  const [url, setUrl] = useState(process.env.EXPO_PUBLIC_NAG_URL ?? 'https://');
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('');
  const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const go = async (register: boolean) => {
    setBusy(true); setErr(null);
    try { onDone(await signIn(url.trim(), email.trim(), pw, register)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); }
  };
  return (
    <Screen title="NAG">
      <Field label="Server" value={url} onChangeText={setUrl} keyboardType="url" />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field label="Password" value={pw} onChangeText={setPw} secureTextEntry />
      <Err msg={err} />
      <Button label="Sign in" onPress={() => go(false)} busy={busy} />
      <Button label="Create account" kind="plain" onPress={() => go(true)} busy={busy} />
    </Screen>
  );
}
