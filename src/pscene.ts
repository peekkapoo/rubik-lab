// Vẽ mọi khối trong twisty.ts. Mỗi lát sau khi cắt là một khối lồi, nên vẽ lát xa trước, lát gần sau là đủ.
import { setZoom, Zoom } from "./zoom";
import { createSpring, SPRING, type SpringHandle } from "@/registry/knowns/lib/knowns/motion";
import { around, section, type P3, type Puzzle, type Turn } from "./twisty";
import { PAINT } from "./scene";
const MEGA: Record<string, string> = { m0: "#ffd32e", m1: "#17a673", m2: "#ff8a2b", m3: "#2272f0", m4: "#f58ac2", m5: "#e2394b", m7: "#8ad3f5", m8: "#a4dc4a", m9: "#8c5ad8", m10: "#f1dfae", m11: "#b48a5f" };
export const paintOf = (c: string) => PAINT[c] ?? MEGA[c] ?? "#888888";
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const dim = (h: string, t: number) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, "0")).join("");
export const cam = (v: P3, yaw: number, pitch: number): P3 => { const c = Math.cos(yaw), s = Math.sin(yaw), x = v[0] * c + v[2] * s, z = -v[0] * s + v[2] * c, a = Math.cos(pitch), b = Math.sin(pitch); return [x, v[1] * a - z * b, v[1] * b + z * a]; };
const D = 12.5;

export class PScene {
  puz!: Puzzle; st: number[] = []; recolor: number[] | null = null; focus: ((home: number) => boolean) | null = null; ground = "#f1f1f1";
  onDragTurn: ((t: Turn) => void) | null = null;
  private g: CanvasRenderingContext2D; private w = 0; private h = 0; private dpr = 1; private dirty = false;
  private yaw: SpringHandle; private pitch: SpringHandle;
  private queue: { t: Turn; speed: number; cb: () => void }[] = [];
  private cur: { t: Turn; k: number; sp: SpringHandle; cb: () => void } | null = null;
  private hits: { i: number; q: number[][] }[] = [];
  private end = new AbortController();
  private zoom: Zoom;
  constructor(private cv: HTMLCanvasElement) {
    this.zoom = new Zoom(cv, () => this.mark(), this.end.signal);
    this.g = cv.getContext("2d")!;
    const o = () => ({ config: { ...SPRING.glide, rest: 0.0005 } as never, onUpdate: () => this.mark() });
    this.yaw = createSpring(-0.6, o()); this.pitch = createSpring(0.5, o());
    new ResizeObserver(() => this.size()).observe(cv); this.pointer();
  }
  private size() { const r = this.cv.getBoundingClientRect(); this.dpr = Math.min(2.5, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * this.dpr); this.cv.height = Math.round(r.height * this.dpr); this.draw(); }
  mark() { if (this.dirty) return; this.dirty = true; requestAnimationFrame(() => { this.dirty = false; this.draw(); }); }
  show(p: Puzzle, st: number[]) { const other = this.puz !== p; this.queue = []; this.cur?.sp.stop(); this.cur = null; this.puz = p; this.st = st; if (other) { this.yaw.jump(p.view.yaw - 0.5); this.face(); } this.mark(); }
  private face() { this.yaw.set(this.puz.view.yaw); this.pitch.set(this.puz.view.pitch); }
  home() { this.face(); setZoom(1); }
  dispose() { this.end.abort(); }
  animate(t: Turn, next: number[], speed: number, cb?: () => void) { this.queue.push({ t, speed, cb: () => { this.st = next; cb?.(); } }); if (!this.cur) this.pump(); }
  private pump() {
    const n = this.queue.shift(); if (!n) return;
    const s = n.speed * (this.queue.length ? 1.9 : 1), cur = { t: n.t, k: 0, cb: n.cb } as NonNullable<PScene["cur"]>;
    cur.sp = createSpring(0, { config: { stiffness: 210 * s * s, damping: 26 * s, rest: 0.004 } as never, onUpdate: (v) => { cur.k = v; this.mark(); }, onRest: () => { if (this.cur !== cur) return; this.cur = null; cur.cb(); this.mark(); if (!this.cur) this.pump(); } });
    this.cur = cur; cur.sp.set(1);
  }
  private proj(v: P3) { const [x, y, z] = cam(v, this.yaw.value, this.pitch.value), f = (Math.min(this.w, this.h * 1.02) / this.puz.view.fit) * D * this.zoom.value; return [this.w / 2 + (x * f) / (D - z), this.h * (this.puz.id === "pyra" ? 0.56 : 0.49) - (y * f) / (D - z)]; }
  private path(q: number[][], fill: string, round: boolean) {
    const g = this.g, n = q.length; g.beginPath();
    q.forEach((p, i) => {
      if (!round) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); return; }
      const a = q[(i + n - 1) % n], b = q[(i + 1) % n], f = 0.17, s = [p[0] + (a[0] - p[0]) * f, p[1] + (a[1] - p[1]) * f];
      i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]); g.quadraticCurveTo(p[0], p[1], p[0] + (b[0] - p[0]) * f, p[1] + (b[1] - p[1]) * f);
    });
    g.closePath(); g.fillStyle = fill; g.fill();
    if (!round) { g.strokeStyle = fill; g.lineWidth = 1.3; g.lineJoin = "round"; g.stroke(); }
  }
  draw() {
    const { g, w, h, puz } = this; if (!w || !puz) return;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.clearRect(0, 0, w, h);
    const low = Math.min(...puz.cells.map((c) => c.c[1])), fl = this.proj([0, low - 0.5, 0]), rx = Math.min(w, h) * 0.3 * this.zoom.value;
    g.fillStyle = dim(this.ground, 0.1); g.beginPath(); g.ellipse(fl[0], fl[1], rx, rx * Math.max(0.12, Math.sin(Math.abs(this.pitch.value))) * 0.72, 0, 0, 7); g.fill();
    // Mắt nhìn trong hệ tọa độ của khối
    const a = this.pitch.value, b = this.yaw.value, ey = Math.sin(a) * D, ez = Math.cos(a) * D, eye: P3 = [-Math.sin(b) * ez, ey, Math.cos(b) * ez];
    const c = this.cur, L: P3 = [-0.38, 0.8, 0.47];
    const v = c ? puz.axes[c.t.axis].v : null, slabs: { lo: number; hi: number; th: number; key: number }[] = [];
    if (c && v) {
      const { lo, hi } = c.t, th = c.t.ang * c.k, e = dot(eye, v), add = (l: number, u: number, t: number) => { const x = Math.max(l, -3), y = Math.min(u, 3); slabs.push({ lo: l, hi: u, th: t, key: e > y ? e - y : e < x ? x - e : -1 }); };
      if (lo > -50) add(-99, lo, 0); add(lo, hi, th); if (hi < 50) add(hi, 99, 0);
      slabs.sort((p, q) => q.key - p.key);
    } else slabs.push({ lo: -99, hi: 99, th: 0, key: 0 });
    this.hits = [];
    const R = (p: P3, t: number) => (t && v ? around(p, v, t) : p);
    for (const s of slabs) {
      const face = (n: P3, p: P3) => { const nn = R(n, s.th), q = R(p, s.th); return (eye[0] - q[0]) * nn[0] + (eye[1] - q[1]) * nn[1] + (eye[2] - q[2]) * nn[2] > 0 ? nn : null; };
      if (v) for (const [d, sg] of [[s.lo, -1], [s.hi, 1]] as const) if (Math.abs(d) < 50) { const n = v.map((k) => k * sg) as P3, q = section(puz.solid, v, d); if (q.length && face(n, q[0])) this.path(q.map((p) => this.proj(R(p, s.th))), "#26262a", false); }
      puz.cells.forEach((cell, i) => {
        if (v) { const d = dot(cell.c, v); if (d < s.lo || d > s.hi) return; }
        const n = face(cell.n, cell.c); if (!n) return;
        const cn = cam(n, b, a), lit = Math.max(0, dot(cn, L)), sh = 0.21 * (1 - lit);
        const out = cell.poly.map((p) => this.proj(R(p, s.th)));
        this.path(out, "#161618", false);
        const home = this.st[i], col = !this.focus || this.focus(home) ? paintOf(puz.colors[this.recolor ? this.recolor[puz.cells[home].face] : puz.cells[home].face]) : PAINT.x;
        this.path(cell.st.map((p) => this.proj(R(p, s.th))), dim(col, sh), true);
        this.hits.push({ i, q: out });
      });
    }
  }
  private hit(x: number, y: number) {
    for (let k = this.hits.length - 1; k >= 0; k--) { const q = this.hits[k].q; let inside = false; for (let a = 0, b = q.length - 1; a < q.length; b = a++) if (q[a][1] > y !== q[b][1] > y && x < ((q[b][0] - q[a][0]) * (y - q[a][1])) / (q[b][1] - q[a][1]) + q[a][0]) inside = !inside; if (inside) return this.hits[k].i; }
    return -1;
  }
  private pointer() {
    const cv = this.cv; let s: { x: number; y: number; i: number; yaw: number; pitch: number; done: boolean } | null = null;
    const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => { const [x, y] = at(e); cv.setPointerCapture(e.pointerId); if (this.zoom.pinching) { s = null; return; } s = { x, y, i: this.cur ? -1 : this.hit(x, y), yaw: this.yaw.value, pitch: this.pitch.value, done: false }; });
    cv.addEventListener("pointermove", (e) => {
      if (this.zoom.pinching) return;
      const [x, y] = at(e); if (!s) { cv.style.cursor = this.hit(x, y) >= 0 ? "grab" : "move"; return; } if (s.done) return;
      const dx = x - s.x, dy = y - s.y;
      if (s.i < 0) { this.yaw.jump(s.yaw + dx * 0.009); this.pitch.jump(Math.max(-1.35, Math.min(1.35, s.pitch + dy * 0.009))); return; }
      if (Math.hypot(dx, dy) < 12) return;
      s.done = true;
      const p = this.puz, cell = p.cells[s.i], o = this.proj(cell.c), dl = Math.hypot(dx, dy); let best = { v: 0.35, t: null as Turn | null };
      p.axes.forEach((ax, i) => {
        if (Math.abs(dot(ax.v, cell.n)) > 0.98) return; // trục vuông góc với chính mặt này thì ô chỉ xoay tại chỗ
        const m = p.drag(i, dot(cell.c, ax.v)); if (!m) return;
        const q = this.proj(around(cell.c, ax.v, 0.05)), ux = q[0] - o[0], uy = q[1] - o[1], l = Math.hypot(ux, uy); if (l < 0.5) return;
        const f = (dx * ux + dy * uy) / l / dl; if (Math.abs(f) <= best.v) return;
        // f > 0: quay dương quanh trục, tức ngược chiều kim đồng hồ
        const cw = f < 0 ? 1 : -1; best = { v: Math.abs(f), t: p.parse(m.name + (cw === m.sign ? "" : "'")) };
      });
      if (best.t) this.onDragTurn?.(best.t);
    });
    const up = () => { s = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("dblclick", () => this.home());
  }
}
