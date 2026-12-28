// Khối Rubik là 54 nhãn màu. Mỗi nhãn có vị trí viên p, hướng nhìn ra n và màu c.
export type V3 = [number, number, number];
export type Sticker = { p: V3; n: V3; c: string; hp: V3; hn: V3 };
export type Cube = Sticker[];
export type Move = { id: string; axis: 0 | 1 | 2; layers: number[]; q: number };

const DEF: Record<string, [0 | 1 | 2, number[], number]> = {
  U: [1, [1], 1], D: [1, [-1], -1], u: [1, [0, 1], 1], d: [1, [-1, 0], -1], E: [1, [0], -1],
  R: [0, [1], 1], L: [0, [-1], -1], r: [0, [0, 1], 1], l: [0, [-1, 0], -1], M: [0, [0], -1],
  F: [2, [1], 1], B: [2, [-1], -1], f: [2, [0, 1], 1], b: [2, [-1, 0], -1], S: [2, [0], 1],
  x: [0, [-1, 0, 1], 1], y: [1, [-1, 0, 1], 1], z: [2, [-1, 0, 1], 1],
};
export function parseMove(t: string): Move | null {
  const m = /^([UDRLFBudrlfbMESxyz])(w?)(2?)('?)$/.exec(t.replace(/[’‘`]/g, "'"));
  if (!m) return null;
  const k = m[2] ? m[1].toLowerCase() : m[1];
  const d = DEF[k];
  if (!d) return null;
  const q = m[3] ? 2 * d[2] : m[4] ? -d[2] : d[2];
  return { id: k + (m[3] ? "2" : m[4] ? "'" : ""), axis: d[0], layers: d[1], q };
}
/** Tách một chuỗi công thức. Trả về null nếu có ký hiệu lạ. */
export function parseAlg(s: string): Move[] | null {
  const toks = s.replace(/[()\[\],]/g, " ").trim().split(/\s+/).filter(Boolean);
  const out = toks.map(parseMove);
  return out.every(Boolean) ? (out as Move[]) : null;
}
export const alg = (s: string): Move[] => {
  const a = parseAlg(s);
  if (!a) throw new Error("Công thức sai: " + s);
  return a;
};
export const invMove = (m: Move): Move => {
  const b = m.id[0];
  return m.id.endsWith("2") ? { ...m, q: -m.q } : { ...m, id: m.id.endsWith("'") ? b : b + "'", q: -m.q };
};
export const invert = (a: Move[]) => [...a].reverse().map(invMove);

const rot1 = (v: V3, a: number): V3 => (a === 1 ? [-v[2], v[1], v[0]] : a === 0 ? [v[0], v[2], -v[1]] : [v[1], -v[0], v[2]]);
export function turn(c: Cube, m: Move): Cube {
  const n = ((m.q % 4) + 4) % 4;
  return c.map((s) => {
    if (!m.layers.includes(s.p[m.axis])) return s;
    let { p, n: nn } = s;
    for (let i = 0; i < n; i++) { p = rot1(p, m.axis); nn = rot1(nn, m.axis); }
    return { ...s, p, n: nn };
  });
}
export const run = (c: Cube, a: Move[]) => a.reduce(turn, c);

// "Y": vàng ở trên, xanh lá phía trước, cam bên phải (tư thế khi giải). "W": trắng ở trên, xanh lá phía trước, đỏ bên phải (tư thế khi xáo).
const SCHEME = {
  Y: { U: "Y", D: "W", F: "G", B: "B", R: "O", L: "R" },
  W: { U: "W", D: "Y", F: "G", B: "B", R: "R", L: "O" },
};
export type Scheme = keyof typeof SCHEME;
export function solved(sc: Scheme = "Y"): Cube {
  const S = SCHEME[sc];
  const out: Cube = [];
  const faces: [0 | 1 | 2, number, string][] = [[1, 1, S.U], [1, -1, S.D], [2, 1, S.F], [2, -1, S.B], [0, 1, S.R], [0, -1, S.L]];
  for (const [a, l, c] of faces)
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const p = [i, j] as number[];
        p.splice(a, 0, l);
        const n: V3 = [0, 0, 0];
        n[a] = l;
        out.push({ p: p as V3, n, c, hp: [...p] as V3, hn: [...n] as V3 });
      }
  return out;
}
export const key = (v: V3) => v.join();
export const at = (c: Cube, p: V3, n: V3) => c.find((s) => key(s.p) === key(p) && key(s.n) === key(n))!;
export const kind = (p: V3) => p.filter(Boolean).length; // 1 tâm, 2 cạnh, 3 góc
/** Mỗi mặt chỉ có một màu, không quan tâm đang cầm khối theo hướng nào. */
export function isSolved(c: Cube) {
  const f: Record<string, string> = {};
  return c.every((s) => (f[key(s.n)] ??= s.c) === s.c);
}
export const same = (a: Cube, b: Cube) => a.every((s, i) => key(s.p) === key(b[i].p) && key(s.n) === key(b[i].n));

/* ---------- Ba đại lượng bất biến ---------- */
const parity = (perm: number[]) => {
  const seen = new Set<number>();
  let odd = 0;
  perm.forEach((_, i) => {
    let len = 0;
    for (let j = i; !seen.has(j); j = perm[j]) { seen.add(j); len++; }
    if (len && len % 2 === 0) odd ^= 1;
  });
  return odd;
};
const CORNERS: V3[] = [], EDGES: V3[] = [];
for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
  const p: V3 = [x, y, z];
  if (kind(p) === 3) CORNERS.push(p);
  if (kind(p) === 2) EDGES.push(p);
}
const axisOf = (n: V3) => n.findIndex(Boolean);
/** Xoay cả khối sao cho sáu tâm về hướng ban đầu (lớp giữa M, E, S làm tâm đổi chỗ). */
function upright(c: Cube): Cube {
  const home = (k: Cube) => k.every((s) => kind(s.hp) !== 1 || key(s.p) === key(s.hp));
  const y = parseMove("y")!;
  for (const pre of ["", "x", "x2", "x'", "z", "z'"]) {
    let k = pre ? turn(c, parseMove(pre)!) : c;
    for (let i = 0; i < 4; i++) { if (home(k)) return k; k = turn(k, y); }
  }
  return c;
}
export function invariants(raw: Cube) {
  const c = upright(raw);
  const homeOf = (p: V3) => c.find((s) => key(s.p) === key(p))!.hp;
  let twist = 0, flip = 0;
  for (const p of CORNERS) {
    const s = c.find((s) => key(s.p) === key(p) && axisOf(s.hn) === 1)!;
    const order = p[0] * p[1] * p[2] > 0 ? [1, 0, 2] : [1, 2, 0];
    twist += order.indexOf(axisOf(s.n));
  }
  for (const p of EDGES) {
    const st = c.filter((s) => key(s.p) === key(p));
    const mainHome = st.find((s) => axisOf(s.hn) === 1) ?? st.find((s) => axisOf(s.hn) === 2)!;
    if (axisOf(mainHome.n) !== (p[1] ? 1 : 2)) flip++;
  }
  const cp = parity(CORNERS.map((p) => CORNERS.findIndex((q) => key(q) === key(homeOf(p)))));
  const ep = parity(EDGES.map((p) => EDGES.findIndex((q) => key(q) === key(homeOf(p)))));
  return { twist, flip, cp, ep, ok: twist % 3 === 0 && flip % 2 === 0 && cp === ep };
}
/** Phá luật bằng tay: vặn một góc, lật một cạnh, tráo hai cạnh. Không lượt xoay nào làm được. */
export function sabotage(c: Cube, how: "twist" | "flip" | "swap"): Cube {
  if (how === "twist") return c.map((s) => (key(s.p) === "1,1,1" ? { ...s, n: [s.n[2], s.n[0], s.n[1]] as V3 } : s));
  if (how === "flip") return c.map((s) => (key(s.p) === "0,1,1" ? { ...s, n: [0, s.n[2], s.n[1]] as V3 } : s));
  return c.map((s) => {
    if (key(s.p) === "0,1,1") return { ...s, p: [1, 1, 0] as V3, n: (s.n[1] ? s.n : [1, 0, 0]) as V3 };
    if (key(s.p) === "1,1,0") return { ...s, p: [0, 1, 1] as V3, n: (s.n[1] ? s.n : [0, 0, 1]) as V3 };
    return s;
  });
}
/** Lặp công thức bao nhiêu lần thì khối trở về như cũ. */
export function order(a: Move[]) {
  const s = solved();
  let c = s, n = 0;
  do { c = run(c, a); n++; } while (!same(c, s) && n < 1261);
  return n;
}
export function scramble(n = 20): Move[] {
  const f = ["U", "D", "R", "L", "F", "B"], ax: Record<string, number> = { U: 1, D: 1, R: 0, L: 0, F: 2, B: 2 };
  const out: string[] = [];
  while (out.length < n) {
    const m = f[Math.floor(Math.random() * 6)], a = out[out.length - 1]?.[0], b = out[out.length - 2]?.[0];
    if (m === a || (a && b && ax[m] === ax[a] && m === b)) continue;
    out.push(m + ["", "'", "2"][Math.floor(Math.random() * 3)]);
  }
  return out.map((t) => parseMove(t)!);
}
