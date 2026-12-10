import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'auth_token';
let memory: string | null = null;
const listeners = new Set<() => void>();

async function storeGet(): Promise<string | null> {
  if (Platform.OS === 'web') { try { return globalThis.localStorage?.getItem(KEY) ?? null; } catch { return null; } }
  return SecureStore.getItemAsync(KEY);
}
async function storeSet(v: string | null) {
  if (Platform.OS === 'web') { try { if (v) globalThis.localStorage?.setItem(KEY, v); else globalThis.localStorage?.removeItem(KEY); } catch { /* ignore */ } return; }
  if (v) await SecureStore.setItemAsync(KEY, v); else await SecureStore.deleteItemAsync(KEY);
}

export async function getToken() { if (memory === null) memory = await storeGet(); return memory; }
export async function setToken(t: string) { memory = t; await storeSet(t); }
export async function clearSession() { memory = null; await storeSet(null); listeners.forEach((l) => l()); }
export function onSessionCleared(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn); }; }
