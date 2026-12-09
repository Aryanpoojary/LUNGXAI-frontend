import { useSyncExternalStore } from 'react';
/** Minimal observable store; pair with `useStore` for React bindings. */
export function createStore(initial, onChange) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set: (update) => {
      state = { ...state, ...(typeof update === 'function' ? update(state) : update) };
      onChange?.(state);
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
export function useStore(store, selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}
