import axios from 'axios';
import { authStore } from '@/store/authStore';
const baseURL = import.meta.env.VITE_API_URL ?? `${import.meta.env.REACT_APP_BACKEND_URL ?? ''}/api`;
export const api = axios.create({ baseURL, timeout: 60_000 });
api.interceptors.request.use((config) => {
  const token = authStore.get().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) authStore.set({ user: null, token: null });
    return Promise.reject(error);
  },
);
