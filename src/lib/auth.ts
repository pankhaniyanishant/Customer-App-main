import { create } from 'zustand';
import { api } from './api';
import { setToken, getToken, clearSession, onSessionCleared } from './session';

export interface User { id: number; role: string; name: string; email: string; phone: string | null }
export interface Hospital { id: number; hospital_name: string; contact_person: string | null; address: string; city: string | null; lat: number | null; lng: number | null; status: string }

interface AuthState {
  ready: boolean; user: User | null; profile: Hospital | null;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: Record<string, unknown>) => Promise<void>;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuth = create<AuthState>((set, get) => ({
  ready: false, user: null, profile: null,
  bootstrap: async () => {
    onSessionCleared(() => set({ user: null, profile: null }));
    const token = await getToken();
    if (!token) { set({ ready: true }); return; }
    try { const r = await api.get('/auth/me'); set({ user: r.data.user, profile: r.data.profile, ready: true }); }
    catch { set({ ready: true }); }
  },
  login: async (email, password) => {
    const r = await api.post('/auth/login', { email, password, role: 'customer' });
    await setToken(r.data.token);
    set({ user: r.data.user, profile: r.data.profile });
  },
  register: async (payload) => {
    const r = await api.post('/auth/register/hospital', payload);
    await setToken(r.data.token);
    set({ user: r.data.user, profile: r.data.profile });
  },
  refresh: async () => { const r = await api.get('/auth/me'); set({ user: r.data.user, profile: r.data.profile }); },
  logout: async () => { try { await api.post('/auth/me/push-token', { token: null }); } catch { /* ignore */ } await clearSession(); get(); },
}));
