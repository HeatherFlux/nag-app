import React from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

export const Screen = ({ title, onBack, children }: { title: string; onBack?: () => void; children: React.ReactNode }) => (
  <SafeAreaView style={s.safe}>
    <View style={s.header}>
      {onBack ? <Pressable onPress={onBack}><Text style={s.link}>‹ Back</Text></Pressable> : <View />}
      <Text style={s.title}>{title}</Text><View style={{ width: 50 }} />
    </View>
    <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">{children}</ScrollView>
  </SafeAreaView>
);
export const Button = ({ label, onPress, kind = 'primary', busy }: { label: string; onPress: () => void; kind?: 'primary' | 'danger' | 'plain'; busy?: boolean }) => (
  <Pressable onPress={onPress} disabled={busy} style={[s.btn, kind === 'danger' && s.danger, kind === 'plain' && s.plain]}>
    {busy ? <ActivityIndicator color="#fff" /> : <Text style={[s.btnText, kind === 'plain' && { color: '#111' }]}>{label}</Text>}
  </Pressable>
);
export const Field = ({ label, ...p }: { label: string } & TextInputProps) => (
  <View style={{ marginBottom: 12 }}><Text style={s.label}>{label}</Text><TextInput autoCapitalize="none" autoCorrect={false} style={s.input} {...p} /></View>
);
export const Row = ({ title, sub, onPress }: { title: string; sub?: string; onPress?: () => void }) => (
  <Pressable onPress={onPress} style={s.row}><Text style={s.rowTitle}>{title}</Text>{sub ? <Text style={s.sub}>{sub}</Text> : null}</Pressable>
);
export const Err = ({ msg }: { msg: string | null }) => (msg ? <Text style={s.err}>{msg}</Text> : null);
export const H = ({ children }: { children: string }) => <Text style={s.h}>{children}</Text>;

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fafafa' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#ccc' },
  title: { fontSize: 18, fontWeight: '700' }, link: { color: '#0a60ff', fontSize: 16, width: 50 },
  body: { padding: 16, gap: 8 },
  btn: { backgroundColor: '#111', padding: 14, borderRadius: 10, alignItems: 'center', marginVertical: 6 },
  danger: { backgroundColor: '#c0262d' }, plain: { backgroundColor: '#e8e8e8' }, btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  label: { fontSize: 13, color: '#555', marginBottom: 4 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, fontSize: 16 },
  row: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 8 }, rowTitle: { fontSize: 16, fontWeight: '600' }, sub: { color: '#666', marginTop: 2 },
  err: { color: '#c0262d', marginVertical: 6 }, h: { fontSize: 14, fontWeight: '700', color: '#333', marginTop: 16, marginBottom: 6, textTransform: 'uppercase' },
});
