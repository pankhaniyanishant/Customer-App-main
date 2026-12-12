import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getToken, clearSession } from './session';

function resolveBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;
  // When running through Expo Go / dev client, point at the machine serving the bundle.
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host && Platform.OS !== 'web') return `http://${host}:4000/api`;
  if (Platform.OS === 'android') return (Constants.expoConfig?.extra?.apiUrl as string) || 'http://10.0.2.2:4000/api';
  return 'http://localhost:4000/api';
}

export const API_URL = resolveBaseUrl();
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
export const resolveMediaUrl = (path?: string | null) => (!path ? null : path.startsWith('http') ? path : `${API_ORIGIN}${path}`);
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((r) => r, async (err) => {
  if (err.response?.status === 401) await clearSession();
  return Promise.reject(err);
});

export function errMsg(e: unknown): string {
  const anyE = e as { response?: { data?: { error?: string; details?: { path: string; message: string }[] } }; message?: string; code?: string };
  const d = anyE?.response?.data;
  if (d?.details?.length) return `${d.error}: ${d.details.map((x) => `${x.path} ${x.message}`).join(', ')}`;
  if (d?.error) return d.error;
  if (anyE?.code === 'ECONNABORTED' || anyE?.message === 'Network Error') return `Cannot reach server at ${API_URL}`;
  return anyE?.message || 'Something went wrong';
}
