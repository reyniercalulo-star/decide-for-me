export const MIN = 2, MAX = 50, HISTORY_MAX = 500;
export type Method = "wheel" | "quick";
export type List = { id: string; name: string; options: string[] };
export type Entry = { id: string; winner: string; options: string[]; method: Method; category: string; time: number };
export type Settings = { sound: boolean; reduced: boolean; method: Method; presets: Record<string, string[]>; draft: string[]; category: string };
export const PRESETS: Record<string, string[]> = {
  Food: ["Pizza", "Burger", "Fried Chicken", "Ramen", "Rice Meals"],
  Gaming: ["Valorant", "Minecraft", "Genshin Impact", "Chess"],
  Entertainment: ["Movies", "YouTube", "Music", "Books"],
  Productivity: ["Study", "Exercise", "Cleaning", "Personal Projects"],
};
export const DEFAULTS: Settings = { sound: true, reduced: false, method: "wheel", presets: {}, draft: [], category: "Custom" };

export function validate(text: string, options: string[], skip = -1): string | null {
  const t = text.trim().toLowerCase();
  if (!t) return "Type an option first.";
  if (options.some((o, i) => i !== skip && o.toLowerCase() === t)) return "That option is already in the list.";
  if (skip < 0 && options.length >= MAX) return `A list holds up to ${MAX} options.`;
  return null;
}
export const clean = (v: unknown): string[] =>
  Array.isArray(v) ? v.reduce<string[]>((a, x) => (typeof x === "string" && !validate(x, a) ? [...a, x.trim()] : a), []) : [];

const obj = (v: unknown) => (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const arr = (v: unknown) => (Array.isArray(v) ? v.map(obj) : []);
export const parseLists = (v: unknown): List[] =>
  arr(v).filter((l) => typeof l.id === "string" && typeof l.name === "string").map((l) => ({ id: l.id as string, name: l.name as string, options: clean(l.options) }));
export const parseHistory = (v: unknown): Entry[] =>
  arr(v).filter((e) => typeof e.id === "string" && typeof e.winner === "string" && typeof e.time === "number" && Array.isArray(e.options))
    .map((e) => ({ id: e.id as string, winner: e.winner as string, options: clean(e.options), method: e.method === "quick" ? "quick" as const : "wheel" as const, category: typeof e.category === "string" ? e.category : "Custom", time: e.time as number }))
    .slice(0, HISTORY_MAX);
export const parseSettings = (v: unknown): Settings => {
  const s = obj(v);
  return {
    sound: typeof s.sound === "boolean" ? s.sound : true,
    reduced: s.reduced === true,
    method: s.method === "quick" ? "quick" : "wheel",
    presets: Object.fromEntries(Object.entries(obj(s.presets)).map(([k, x]) => [k, clean(x)])),
    draft: clean(s.draft),
    category: typeof s.category === "string" ? s.category : "Custom",
  };
};

export function randomIndex(n: number): number {
  const a = new Uint32Array(1), limit = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= limit);
  return a[0] % n;
}
/** Segment 0 starts at the top and segments run clockwise. */
export function targetRotation(current: number, index: number, n: number, jitter = 0): number {
  const s = 360 / n;
  return current - (current % 360) + 360 * 7 - (index + 0.5 + jitter) * s;
}
export const winnerAt = (rotation: number, n: number) => Math.floor(((360 - (rotation % 360)) % 360) / (360 / n));
export const uid = () => crypto.randomUUID();
