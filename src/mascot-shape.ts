// Hình học của nhân vật: một khối có lớp trên là cái đầu. Đầu quay chính là một lượt U.
type V = [number, number, number];
export type Mood = "awake" | "sleep" | "happy" | "blink";
export type Shape = { k: "poly" | "line"; pts: string; c: string; w: number };
const PH = (25 * Math.PI) / 180, CP = Math.cos(PH), SP = Math.sin(PH), Q2 = Math.SQRT1_2;
const flat = (p: V): [number, number] => [(p[0] - p[2]) * Q2, (p[0] + p[2]) * Q2 * SP - p[1] * CP];
const turnY = ([x, y, z]: V, t: number): V => { const c = Math.cos(t), s = Math.sin(t); return [x * c + z * s, y, -x * s + z * c]; };
const seen = (n: V) => (n[0] + n[2]) * Q2 * CP + n[1] * SP > 0.012;
const inset = (q: V[], d: number): V[] => {
  const e = (a: V, b: V) => { const v = b.map((x, i) => x - a[i]), l = Math.hypot(...v); return v.map((x) => (x / l) * d); }, u = e(q[0], q[1]), v = e(q[0], q[3]);
  return q.map((p, i) => p.map((x, j) => x + (i === 0 || i === 3 ? 1 : -1) * u[j] + (i < 2 ? 1 : -1) * v[j]) as V);
};
export const BODY = "#121212";
const INK = "#111111", R = 0.12, CUT = -0.18, TOP = 1.02;
const SIDES = (y0: number, y1: number): [V, V[]][] => [
  [[0, 0, 1], [[-1, y1, 1], [1, y1, 1], [1, y0, 1], [-1, y0, 1]]], [[1, 0, 0], [[1, y1, 1], [1, y1, -1], [1, y0, -1], [1, y0, 1]]],
  [[0, 0, -1], [[1, y1, -1], [-1, y1, -1], [-1, y0, -1], [1, y0, -1]]], [[-1, 0, 0], [[-1, y1, -1], [-1, y1, 1], [-1, y0, 1], [-1, y0, -1]]],
];
/** gaze: hướng con ngươi, mỗi chiều từ -1 đến 1 (phải, lên). null là mắt chấm đơn giản, dùng cho logo nhỏ.
 *  deg = 45 là nhìn thẳng. Lớn hơn thì quay sang phải người xem. Kết quả nằm trong khung 64 × 64. */
export function mascot(deg: number, mood: Mood = "awake", top = "#cdbdff", gaze: [number, number] | null = null): Shape[] {
  const t = (deg * Math.PI) / 180, out: Shape[] = [], K = 60 / 3.12, cy = 0.02;
  const xy = (p: V) => { const [x, y] = flat(p); return `${(32 + x * K).toFixed(2)},${(32 + (y - cy) * K).toFixed(2)}`; };
  const poly = (q: V[], c: string, r: number) => out.push({ k: "poly", pts: q.map(xy).join(" "), c, w: +(2 * r * K).toFixed(2) });
  const line = (q: V[], c: string, w: number) => out.push({ k: "line", pts: q.map(xy).join(" "), c, w: +(w * K).toFixed(2) });
  const lo = SIDES(-1.02, CUT), hi = SIDES(CUT, TOP).map(([n, q]): [V, V[]] => [turnY(n, t), q.map((p) => turnY(p, t))]);
  const lid = ([[-1, TOP, -1], [1, TOP, -1], [1, TOP, 1], [-1, TOP, 1]] as V[]).map((p) => turnY(p, t));
  lo.slice(0, 2).forEach(([, q]) => poly(q, BODY, R));
  poly(inset(lo[0][1], 0.2), "#b5dcff", 0.1); poly(inset(lo[1][1], 0.2), "#b9efd2", 0.1);
  hi.forEach(([n, q]) => seen(n) && poly(q, BODY, R)); poly(lid, BODY, R);
  poly(inset(lid, 0.2), top, 0.1);
  ["#ffffff", "#ffc4d8", "#ffd9a8", "#fbe58f"].forEach((c, i) => seen(hi[i][0]) && poly(inset(hi[i][1], 0.2), c, 0.1));
  if ((hi[0][0][0] + hi[0][0][2]) * Q2 < 0.3) return out;
  const m = (CUT + TOP) / 2 + 0.06, at = (x: number, y: number) => turnY([x, y, 1], t), S = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  for (const s of [-1, 1]) {
    const x = s * 0.36;
    const e = gaze ? s * 0.38 : x;
    if (mood === "awake" && gaze) {
      const [gx, gy] = gaze, px = e + gx * 0.065, py = m + 0.01 + gy * 0.115;
      line([at(e, m - 0.08), at(e, m + 0.1)], INK, 0.42); line([at(e, m - 0.08), at(e, m + 0.1)], "#ffffff", 0.29);
      line([at(px, py - 0.02), at(px, py + 0.02)], INK, 0.18);
    } else if (mood === "awake") line([at(x, m - 0.1), at(x, m + 0.11)], INK, 0.23);
    else if (mood === "blink") line([at(x - 0.13, m), at(x + 0.13, m)], INK, 0.12);
    else { const g = mood === "happy" ? 1 : -1; line(S.map((d) => at(x + d * 0.17, m + (g > 0 ? -0.05 : 0.07) + g * 0.14 * (1 - d * d))), INK, 0.12); }
    line([at(s * 0.66 - 0.03, m - 0.27), at(s * 0.66 + 0.03, m - 0.27)], "#ff9fbd", 0.17);
  }
  if (mood === "sleep") line([at(-0.03, m - 0.25), at(0.03, m - 0.25)], INK, 0.1);
  else line(S.map((d) => at(d * 0.14, m - 0.19 - (mood === "happy" ? 0.12 : 0.08) * (1 - d * d))), INK, 0.09);
  return out;
}
export const mascotMarkup = (deg: number, mood: Mood, top: string) => mascot(deg, mood, top).map((s) => s.k === "poly" ? `<polygon points="${s.pts}" fill="${s.c}" stroke="${s.c}" stroke-width="${s.w}" stroke-linejoin="round"/>` : `<polyline points="${s.pts}" fill="none" stroke="${s.c}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
