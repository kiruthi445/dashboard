import { create } from 'zustand';
import * as api from '../api';
import useStore from './useStore';

const stored = () => {
  try {
    const u = localStorage.getItem('hx_user');
    return u ? JSON.parse(u) : null;
  } catch { return null; }
};

const useAuthStore = create((set) => ({
  user: stored(),
  token: localStorage.getItem('hx_token') || null,
  error: null,

  // Verify stored token is still valid on app boot
  verifyToken: async () => {
    const token = localStorage.getItem('hx_token');
    if (!token) return;
    try {
      const { data } = await api.getMe();
      localStorage.setItem('hx_user', JSON.stringify(data.user));
      set({ user: data.user });
    } catch {
      // Token expired or invalid — clear everything
      localStorage.removeItem('hx_token');
      localStorage.removeItem('hx_user');
      useStore.getState().reset();
      set({ user: null, token: null });
    }
  },

  loginAsUser: async (email, password) => {
    set({ error: null });
    const { data } = await api.loginUser({ email, password });
    localStorage.setItem('hx_token', data.token);
    localStorage.setItem('hx_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data.user;
  },

  loginAsAdmin: async (email, password) => {
    set({ error: null });
    const { data } = await api.loginAdmin({ email, password });
    localStorage.setItem('hx_token', data.token);
    localStorage.setItem('hx_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data.user;
  },

  register: async (name, email, password) => {
    set({ error: null });
    const { data } = await api.registerUser({ name, email, password });
    localStorage.setItem('hx_token', data.token);
    localStorage.setItem('hx_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data.user;
  },

  registerAdmin: async (name, email, password) => {
    set({ error: null });
    const { data } = await api.registerAdmin({ name, email, password });
    localStorage.setItem('hx_token', data.token);
    localStorage.setItem('hx_user', JSON.stringify(data.user));
    set({ user: data.user, token: data.token });
    return data.user;
  },

  logout: () => {
    localStorage.removeItem('hx_token');
    localStorage.removeItem('hx_user');
    useStore.getState().reset();
    set({ user: null, token: null });
  },

  setError: (msg) => set({ error: msg }),
}));

export default useAuthStore;
