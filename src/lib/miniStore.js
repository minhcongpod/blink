import { useSyncExternalStore } from "react";

/** Tiny global store: const [use, set, get] = createStore(initial). */
export function createStore(initial) {
  let state = initial;
  const subs = new Set();
  const get = () => state;
  const set = (patch) => { state = { ...state, ...(typeof patch === "function" ? patch(state) : patch) }; subs.forEach((f) => f()); };
  const use = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), get);
  return [use, set, get];
}
