// Bộ mô phỏng chung: lấy một khối đa diện, cắt bằng các mặt phẳng, mỗi lượt xoay là quay một lát.
export type P3 = [number, number, number];
export type Cell = { face: number; n: P3; poly: P3[]; c: P3; st: P3[] };
export type Axis = { v: P3; cuts: number[] };
export type Turn = { id: string; axis: number; lo: number; hi: number; ang: number };
export type Base = { axis: number; lo: number; hi: number; step: number; max: number };
export type Puzzle = { id: string; name: string; colors: string[]; cells: Cell[]; axes: Axis[]; solid: P3[][]; bases: Record<string, Base>; faces: number; view: { yaw: number; pitch: number; fit: number }; drag: (axis: number, d: number) => { name: string; sign: number } | null; parse: (t: string) => Turn | null; dest: (t: Turn) => number[]; scr: string[]; keys: string[] };

const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: P3): P3 => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
export const around = (p: P3, k: P3, t: number): P3 => { const c = Math.cos(t), s = Math.sin(t), x = cross(k, p), d = dot(k, p) * (1 - c); return [p[0] * c + x[0] * s + k[0] * d, p[1] * c + x[1] * s + k[1] * d, p[2] * c + x[2] * s + k[2] * d]; };
const mean = (q: P3[]): P3 => [0, 1, 2].map((i) => q.reduce((s, p) => s + p[i], 0) / q.length) as P3;

/** Phần của đa giác lồi nằm về phía sg của mặt phẳng v·p = d. */
function half(q: P3[], v: P3, d: number, sg: 1 | -1): P3[] {
  const out: P3[] = [];
  q.forEach((a, i) => {
    const b = q[(i + 1) % q.length], x = (dot(a, v) - d) * sg, y = (dot(b, v) - d) * sg;
    if (x > -1e-9) out.push(a);
    if ((x > 1e-9 && y < -1e-9) || (x < -1e-9 && y > 1e-9)) { const t = x / (x - y); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  });
  return out;
}
const area = (q: P3[]) => { let s: P3 = [0, 0, 0]; for (let i = 1; i + 1 < q.length; i++) { const c = cross([q[i][0] - q[0][0], q[i][1] - q[0][1], q[i][2] - q[0][2]], [q[i + 1][0] - q[0][0], q[i + 1][1] - q[0][1], q[i + 1][2] - q[0][2]]); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } return Math.hypot(...s) / 2; };

/** Thu đều mọi cạnh vào trong để chừa viền đen quanh nhãn. */
function inset(q: P3[], n: P3): P3[] {
  const e = 0.062 * Math.sqrt(area(q)) + 0.012;
  let r = q;
  q.forEach((a, i) => { const b = q[(i + 1) % q.length], v = norm(cross(n, [b[0] - a[0], b[1] - a[1], b[2] - a[2]])), c = mean(q), s = dot(c, v) > dot(a, v) ? 1 : -1; r = half(r, v, dot(a, v) + s * e, s as 1 | -1); });
  return r;
}
/** Các mặt của đa diện lồi {p : n·p <= d}, đỉnh xếp ngược chiều kim đồng hồ khi nhìn từ ngoài. */
function solidOf(planes: { n: P3; d: number }[]): P3[][] {
  return planes.map(({ n, d }) => {
    const u = norm(cross(Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], n)), w = cross(n, u), R = 20;
    let q: P3[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [0, 1, 2].map((i) => n[i] * d + R * (a * u[i] + b * w[i])) as P3);
    for (const o of planes) if (o.n !== n) q = half(q, o.n, o.d, -1);
    return q;
  });
}
/** Tiết diện của khối với mặt phẳng v·p = d: mặt đen lộ ra khi xoay. */
export function section(solid: P3[][], v: P3, d: number): P3[] {
  const pts: P3[] = [];
  for (const q of solid) q.forEach((a, i) => { const b = q[(i + 1) % q.length], x = dot(a, v) - d, y = dot(b, v) - d; if (x * y < 0 || Math.abs(x) < 1e-9) { const t = Math.abs(x) < 1e-9 ? 0 : x / (x - y); const p: P3 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; if (!pts.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) < 1e-6)) pts.push(p); } });
  if (pts.length < 3) return [];
  const c = mean(pts), u = norm([pts[0][0] - c[0], pts[0][1] - c[1], pts[0][2] - c[2]]), w = cross(v, u);
  const g = (p: P3) => { const r: P3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return Math.atan2(dot(r, w), dot(r, u)); };
  return pts.sort((a, b) => g(a) - g(b));
}

type Spec = { id: string; name: string; planes: { n: P3; d: number }[]; colors: string[]; axes: Axis[]; bases: Record<string, Base>; view: Puzzle["view"]; drag: Puzzle["drag"]; scr: string[]; keys: string[]; re: RegExp };
function build(s: Spec): Puzzle {
  const solid = solidOf(s.planes), cells: Cell[] = [];
  solid.forEach((q0, face) => {
    let list = [q0];
    for (const a of s.axes) for (const d of a.cuts) list = list.flatMap((q) => [half(q, a.v, d, 1), half(q, a.v, d, -1)].filter((h) => h.length > 2 && area(h) > 1e-5));
    for (const poly of list) cells.push({ face, n: s.planes[face].n, poly, c: mean(poly), st: inset(poly, s.planes[face].n) });
  });
  const k = (p: P3, f: P3) => [...p, ...f].map((v) => Math.round(v * 200) + 0).join();
  // Tìm ô gần nhất thay vì so khóa tuyệt đối, tránh lỗi làm tròn.
  const near = (p: P3, n: P3) => cells.findIndex((c) => Math.abs(c.c[0] - p[0]) + Math.abs(c.c[1] - p[1]) + Math.abs(c.c[2] - p[2]) < 0.004 && dot(c.n, n) > 0.99);
  void k;
  const memo = new Map<string, number[]>();
  const dest = (t: Turn) => {
    const key = [t.axis, t.lo, t.hi, t.ang.toFixed(4)].join();
    let d = memo.get(key);
    if (!d) {
      const v = s.axes[t.axis].v;
      d = cells.map((c, i) => { const h = dot(c.c, v); if (h < t.lo || h > t.hi) return i; const j = near(around(c.c, v, t.ang), around(c.n, v, t.ang)); if (j < 0) throw new Error(`${s.id}: ô rơi ra ngoài, ${t.id}`); return j; });
      memo.set(key, d);
    }
    return d;
  };
  const parse = (tok: string): Turn | null => {
    const m = s.re.exec(tok.replace(/[’‘`]/g, "'"));
    const b = m && s.bases[m[1]];
    if (!m || !b) return null;
    const q = (m[2] ? 2 : 1) * (m[3] ? -1 : 1);
    return { id: m[0], axis: b.axis, lo: b.lo, hi: b.hi, ang: -b.step * q };
  };
  return { id: s.id, name: s.name, colors: s.colors, cells, axes: s.axes, solid, bases: s.bases, faces: s.planes.length, view: s.view, drag: s.drag, parse, dest, scr: s.scr, keys: s.keys };
}

const X: P3 = [1, 0, 0], Y: P3 = [0, 1, 0], Z: P3 = [0, 0, 1], neg = (v: P3): P3 => [-v[0], -v[1], -v[2]], INF = 99;
const CUBE = [{ n: Y, d: 1.5 }, { n: neg(Y), d: 1.5 }, { n: Z, d: 1.5 }, { n: neg(Z), d: 1.5 }, { n: X, d: 1.5 }, { n: neg(X), d: 1.5 }];
const CCOL = ["Y", "W", "G", "B", "O", "R"];

export function nxn(n: number): Puzzle {
  const w = 3 / n, cuts = Array.from({ length: n - 1 }, (_, i) => -1.5 + w * (i + 1)), axes = [X, Y, Z].map((v) => ({ v, cuts }));
  const bases: Record<string, Base> = {}, q = Math.PI / 2;
  const F: [string, number, 1 | -1][] = [["R", 0, 1], ["L", 0, -1], ["U", 1, 1], ["D", 1, -1], ["F", 2, 1], ["B", 2, -1]];
  for (const [f, axis, s] of F) {
    const add = (name: string, a: number, b: number) => { const p = 1.5 - a * w, r = 1.5 - b * w; bases[name] = { axis, lo: s > 0 ? r : -p, hi: s > 0 ? p : -r, step: q * s, max: 4 }; };
    add(f, 0, 1);
    bases[f].lo = s > 0 ? bases[f].lo : -INF; if (s > 0) bases[f].hi = INF;
    for (let k = 2; k <= Math.ceil(n / 2) && k < n; k++) add((k > 2 ? k : "") + f + "w", 0, k);
    for (let k = 2; k <= Math.floor(n / 2); k++) add(k + f, k - 1, k);
  }
  if (n % 2) { const h = w / 2; bases.M = { axis: 0, lo: -h, hi: h, step: -q, max: 4 }; bases.E = { axis: 1, lo: -h, hi: h, step: -q, max: 4 }; bases.S = { axis: 2, lo: -h, hi: h, step: q, max: 4 }; }
  bases.x = { axis: 0, lo: -INF, hi: INF, step: q, max: 4 }; bases.y = { axis: 1, lo: -INF, hi: INF, step: q, max: 4 }; bases.z = { axis: 2, lo: -INF, hi: INF, step: q, max: 4 };
  const wide = n > 3 ? ["Rw", "Uw", "Fw"] : [], w3 = n > 5 ? ["3Rw", "3Uw", "3Fw"] : [];
  return build({
    id: "c" + n, name: `${n}×${n}`, planes: CUBE, colors: CCOL, axes, bases, view: { yaw: -0.62, pitch: 0.5, fit: 5.5 },
    drag: (axis, d) => { const i = Math.min(n - 1, Math.max(0, Math.floor((d + 1.5) / w))), pos = i >= n / 2, k = pos ? n - i : i + 1; if (n % 2 && i === (n - 1) / 2) return { name: "MES"[axis], sign: axis === 2 ? 1 : -1 }; return { name: (k > 1 ? k : "") + (pos ? "RUF" : "LDB")[axis], sign: pos ? 1 : -1 }; },
    scr: n === 2 ? ["R", "U", "F"] : ["R", "L", "U", "D", "F", "B", ...wide, ...w3], keys: ["R", "L", "U", "D", "F", "B", ...(n > 3 ? ["Rw", "Lw", "Uw", "Dw", "Fw", "Bw"] : []), ...(n > 5 ? ["3Rw", "3Uw", "3Fw"] : []), ...(n === 4 ? ["2R", "2L"] : [])],
    re: /^((?:[2-9]?[RLUDFB]w?)|[MESxyz])(2?)('?)$/,
  });
}

const T3 = (2 * Math.PI) / 3;
export function pyraminx(): Puzzle {
  const R = 2.05, b = Math.SQRT2 / 3, a = Math.sqrt(2 / 3), V: P3[] = [[0, 1, 0], [-a, -1 / 3, b], [a, -1 / 3, b], [0, -1 / 3, -2 * b]];
  const tip = (1 - 4 / 9) * R, mid = (1 - 8 / 9) * R, N = ["U", "L", "R", "B"], bases: Record<string, Base> = {};
  N.forEach((n, axis) => { bases[n] = { axis, lo: mid, hi: INF, step: T3, max: 3 }; bases[n.toLowerCase()] = { axis, lo: tip, hi: INF, step: T3, max: 3 }; });
  bases.y = { axis: 0, lo: -INF, hi: INF, step: T3, max: 3 };
  return build({ id: "pyra", name: "Pyraminx", planes: [3, 2, 1, 0].map((i) => ({ n: neg(V[i]), d: R / 3 })), colors: ["G", "B", "R", "Y"], axes: V.map((v) => ({ v, cuts: [tip, mid] })), bases, view: { yaw: -0.82, pitch: 0.36, fit: 4.4 }, drag: (axis, d) => (d > tip ? { name: N[axis].toLowerCase(), sign: 1 } : d > mid ? { name: N[axis], sign: 1 } : null), scr: N, keys: ["U", "L", "R", "B", "u", "l", "r", "b"], re: /^([ULRBulrby])(2?)('?)$/ });
}
export function skewb(): Puzzle {
  const s = 1 / Math.sqrt(3), A: P3[] = [[s, -s, -s], [-s, s, -s], [-s, -s, s], [-s, -s, -s]], N = ["R", "U", "L", "B"], O = ["r", "u", "l", "F"], bases: Record<string, Base> = {};
  N.forEach((n, axis) => { bases[n] = { axis, lo: 0, hi: INF, step: T3, max: 3 }; bases[O[axis]] = { axis, lo: -INF, hi: 0, step: -T3, max: 3 }; });
  bases.y = { axis: 4, lo: -INF, hi: INF, step: Math.PI / 2, max: 4 };
  return build({ id: "skewb", name: "Skewb", planes: CUBE, colors: CCOL, axes: [...A.map((v) => ({ v, cuts: [0] })), { v: Y, cuts: [] }], bases, view: { yaw: -0.785, pitch: 0.42, fit: 5.5 }, drag: (axis, d) => (axis > 3 ? null : d > 0 ? { name: N[axis], sign: 1 } : { name: O[axis], sign: -1 }), scr: N, keys: ["R", "U", "L", "F", "B"], re: /^([RULBFruly])(2?)('?)$/ });
}
export function megaminx(): Puzzle {
  const r = 1.72, cy = 1 / Math.sqrt(5), sy = 2 / Math.sqrt(5), az = (d: number, y: number): P3 => [Math.sin((d * Math.PI) / 180) * sy, y * cy, Math.cos((d * Math.PI) / 180) * sy];
  const N: [string, P3][] = [["U", Y], ["F", az(0, 1)], ["R", az(72, 1)], ["BR", az(144, 1)], ["BL", az(-144, 1)], ["L", az(-72, 1)], ["D", neg(Y)], ["DR", az(36, -1)], ["DL", az(-36, -1)], ["DBR", az(108, -1)], ["DBL", az(-108, -1)], ["DB", az(180, -1)]];
  const cut = 0.77 * r, bases: Record<string, Base> = {};
  N.forEach(([n], axis) => { bases[n] = { axis, lo: cut, hi: INF, step: (2 * Math.PI) / 5, max: 5 }; });
  bases.y = { axis: 0, lo: -INF, hi: INF, step: (2 * Math.PI) / 5, max: 5 };
  return build({ id: "mega", name: "Megaminx", planes: N.map(([, n]) => ({ n, d: r })), colors: ["m0", "m1", "m2", "m3", "m4", "m5", "W", "m7", "m8", "m9", "m10", "m11"], axes: N.map(([, v]) => ({ v, cuts: [cut] })), bases, view: { yaw: -0.5, pitch: 0.52, fit: 5.0 }, drag: (axis, d) => (d > cut ? { name: N[axis][0], sign: 1 } : null), scr: N.map(([n]) => n), keys: ["U", "R", "F", "L", "BR", "BL", "DR", "DL", "D"], re: /^(DBR|DBL|DB|DR|DL|BR|BL|[UFRLDy])(2?)('?)$/ });
}

/* ---------- Trạng thái: st[i] là chỉ số nhà của ô đang nằm ở vị trí i ---------- */
export const fresh = (p: Puzzle) => p.cells.map((_, i) => i);
export const apply = (p: Puzzle, st: number[], t: Turn) => { const d = p.dest(t), out = new Array<number>(st.length); st.forEach((v, i) => { out[d[i]] = v; }); return out; };
export const undoOf = (t: Turn): Turn => ({ ...t, id: t.id.endsWith("'") ? t.id.slice(0, -1) : t.id + "'", ang: -t.ang });
export const seq = (p: Puzzle, s: string): Turn[] => s.split(/\s+/).filter(Boolean).map((t) => { const m = p.parse(t); if (!m) throw new Error(`${p.id}: ký hiệu lạ ${t}`); return m; });
export const play = (p: Puzzle, st: number[], a: Turn[]) => a.reduce((s, t) => apply(p, s, t), st);
export const back = (a: Turn[]) => [...a].reverse().map(undoOf);
export const done = (p: Puzzle, st: number[]) => { const f: Record<number, string> = {}; return st.every((h, i) => (f[p.cells[i].face] ??= p.colors[p.cells[h].face]) === p.colors[p.cells[h].face]); };
export function mix(p: Puzzle, n: number): Turn[] {
  const out: Turn[] = [];
  while (out.length < n) {
    const f = p.scr[Math.floor(Math.random() * p.scr.length)], b = p.bases[f], l = out[out.length - 1];
    if (l && l.axis === b.axis) continue;
    const o = b.max === 3 ? ["", "'"] : b.max === 5 ? ["", "'", "2", "2'"] : ["", "'", "2"];
    out.push(p.parse(f + o[Math.floor(Math.random() * o.length)])!);
  }
  if (p.id === "pyra") for (const t of ["u", "l", "r", "b"]) { const k = Math.floor(Math.random() * 3); if (k) out.push(p.parse(t + ["", "", "'"][k])!); }
  return out;
}
const cache: Record<string, Puzzle> = {};
export const getPuzzle = (id: string): Puzzle => (cache[id] ??= id === "pyra" ? pyraminx() : id === "skewb" ? skewb() : id === "mega" ? megaminx() : nxn(+id.slice(1)));

/** Gom ô thành viên theo dấu so với mọi mặt cắt. Trả về mã viên của từng ô. */
const sigs = new Map<string, string[]>();
export const pieceOf = (p: Puzzle) => { let s = sigs.get(p.id); if (!s) { s = p.cells.map((c) => p.axes.map((a) => a.cuts.filter((d) => dot(c.c, a.v) > d).length).join("")); sigs.set(p.id, s); } return s; };
/** Loại viên: t đỉnh nhỏ, a viên trục, 1 tâm, 2 cạnh, 3 góc. */
export function kinds(p: Puzzle): string[] { const s = pieceOf(p), n: Record<string, number> = {}; s.forEach((k) => { n[k] = (n[k] ?? 0) + 1; }); return s.map((k) => (p.id === "pyra" && n[k] === 3 ? (k.includes("2") ? "t" : "a") : String(n[k]))); }
