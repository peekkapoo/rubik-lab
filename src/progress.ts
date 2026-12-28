// Tiến độ của từng chặng, tính từ những gì người học đã đánh dấu.
import { LEVELS, lvKey, type StageId } from "./levels";
import * as LIB from "./libs";
import { OLL, PLL } from "./cases";
import { F2L } from "./f2l";
import { save, store } from "./ui";
export const libOf = (k: string) => (LIB as unknown as Record<string, string[][]>)[k];
const TWO = [...[27, 26, 21, 22, 23, 24, 25].map((i) => "oll" + i), "pllT", "pllY", "pllUa", "pllUb", "pllH", "pllZ"];
const C3NC = [...F2L.map((_, i) => "f2l" + i), ...OLL.map((o) => "oll" + o[0]), ...PLL.map((x) => "pll" + x[0])];
export function parts(p: string, s: StageId): string[] {
  const k = lvKey(s);
  if (!k) return [];
  if (p === "c3") return k === "cb" ? ["b1", "b2", "b3", "b4", "b5", "b6", "b7"] : k === "tc" ? TWO : C3NC;
  return LEVELS[p][k].lessons.flatMap((l, i) => [`${p}-${s}-${i}`, ...(l.lib ? libOf(l.lib.k).flatMap((x, j) => (l.lib!.f.some((f) => f[0] === x[0]) ? [`${l.lib!.k}${j}`] : [])) : [])]);
}
export const marks = () => new Set<string>([...store<string[]>("learned", []), ...store<string[]>("lessons", []), ...store<string[]>("steps", [])]);
export const passed = (): string[] => store("passed", []);
export const toggleIn = (key: "learned" | "lessons" | "passed", id: string) => { const o = store<string[]>(key, []); save(key, o.includes(id) ? o.filter((x) => x !== id) : [...o, id]); };
export function progress(p: string, s: StageId, m = marks(), ok = passed()): { n: number; of: number; done: boolean } {
  const done = ok.includes(`${p}-${s}`);
  if (s === "luyen-tap") { const n = Math.min(5, store<unknown[]>(p === "c3" ? "times" : "times-" + p, []).length); return { n, of: 5, done }; }
  const a = parts(p, s);
  return a.length ? { n: a.filter((x) => m.has(x)).length, of: a.length, done } : { n: done ? 1 : 0, of: 1, done };
}
