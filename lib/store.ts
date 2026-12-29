"use client";
import { useSyncExternalStore } from "react";
import { DEFAULTS, parseHistory, parseLists, parseSettings } from "./core";

const parsers = {
  dfm_saved_lists: parseLists,
  dfm_decision_history: parseHistory,
  dfm_settings: parseSettings,
  dfm_theme: (v: unknown) => (v === "light" ? "light" : "dark"),
};
type Key = keyof typeof parsers;
type Value<K extends Key> = ReturnType<(typeof parsers)[K]>;
const cache: Partial<Record<Key, unknown>> = {};
const subs = new Set<() => void>();
const server = { dfm_saved_lists: [], dfm_decision_history: [], dfm_settings: DEFAULTS, dfm_theme: "dark" };
const emit = () => subs.forEach((f) => f());

export function read<K extends Key>(key: K): Value<K> {
  if (!(key in cache)) {
    let raw: unknown = null;
    try { raw = JSON.parse(localStorage.getItem(key) ?? "null"); } catch {}
    cache[key] = parsers[key](raw);
  }
  return cache[key] as Value<K>;
}
export function write<K extends Key>(key: K, value: Value<K>) {
  cache[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  emit();
}
function subscribe(f: () => void) {
  subs.add(f);
  const sync = () => { (Object.keys(parsers) as Key[]).forEach((k) => delete cache[k]); f(); };
  window.addEventListener("storage", sync);
  return () => { subs.delete(f); window.removeEventListener("storage", sync); };
}
export const useStored = <K extends Key>(key: K) =>
  useSyncExternalStore(subscribe, () => read(key), () => server[key] as Value<K>);
export function resetAll() {
  (Object.keys(parsers) as Key[]).forEach((k) => { try { localStorage.removeItem(k); } catch {} delete cache[k]; });
  emit();
}
