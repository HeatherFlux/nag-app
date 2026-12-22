import * as SecureStore from 'expo-secure-store';
import type { Session } from './api';

const KEY = 'nag.session';
export const loadSession = async (): Promise<Session | null> => {
  const s = await SecureStore.getItemAsync(KEY);
  return s ? (JSON.parse(s) as Session) : null;
};
export const saveSession = (s: Session) => SecureStore.setItemAsync(KEY, JSON.stringify(s));
export const clearSession = () => SecureStore.deleteItemAsync(KEY);
