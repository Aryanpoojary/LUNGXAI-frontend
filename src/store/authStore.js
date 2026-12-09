import { createStore } from './createStore';
const KEY = 'lungxai.session';
function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return { user: null, token: null };
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.user && !parsed.user.name) {
      parsed.user.name = parsed.user.full_name ?? parsed.user.email ?? 'User';
    }
    return parsed;
  } catch {
    return { user: null, token: null };
  }
}
export const authStore = createStore(load(), (state) => localStorage.setItem(KEY, JSON.stringify(state)));
