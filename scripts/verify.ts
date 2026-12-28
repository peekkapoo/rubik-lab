// Chạy mọi công thức trên bộ mô phỏng: từ trạng thái ca, làm công thức phải ra khối đã giải.
import * as E from "../src/engine";
import { OLL, PLL } from "../src/cases";
import { F2L } from "../src/f2l";
import { STEPS, TWO_OLL } from "../src/steps";
import * as T from "../src/twisty";
import { LEVELS } from "../src/levels";
import * as LIB from "../src/libs";
let n = 0; const bad: string[] = [];
for (const a of [...STEPS.flatMap((s) => s.cases.map((c) => c.alg)), ...TWO_OLL.map((c) => c.alg), ...OLL.map((o) => o[1]), ...PLL.map((o) => o[1]), ...F2L.map((o) => o[1])]) {
  n++; const m = E.alg(a), s = E.run(E.solved(), E.invert(m)); if (E.isSolved(s) || !E.isSolved(E.run(s, m))) bad.push("3x3 " + a);
}
const seen = new Set<string>();
const check = (id: string, a: string) => { if (seen.has(id + a)) return; seen.add(id + a); n++; const p = T.getPuzzle(id), m = T.seq(p, a), s = T.play(p, T.fresh(p), T.back(m)); if (T.done(p, s) || !T.done(p, T.play(p, s, m))) bad.push(id + " " + a); };
for (const id in LEVELS) for (const k of ["cb", "tc", "nc"] as const) for (const l of LEVELS[id][k].lessons) {
  l.cases?.forEach((c) => check(id, c.alg));
  if (l.lib) (LIB as unknown as Record<string, string[][]>)[l.lib.k].forEach((x) => check(id, x[1]));
}
for (let i = 0; i < 300; i++) if (!E.invariants(E.run(E.solved("W"), E.scramble(25))).ok) bad.push("bất biến sai sau khi xáo");
console.log(`${n} công thức, ${bad.length} lỗi`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
