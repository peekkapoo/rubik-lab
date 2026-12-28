// Vẽ khối Rubik 3D lên canvas 2D. Chuyển động dùng lò xo createSpring của Knowns UI.
import { setZoom, Zoom } from "./zoom";
import { createSpring, prefersReducedMotion, SPRING, type SpringHandle } from "@/registry/knowns/lib/knowns/motion";
import { key, kind, type Cube, type Move, type Sticker, type V3 } from "./engine";

export const PAINT: Record<string, string> = { W: "#f3f8f9", Y: "#ffd32e", G: "#17a673", B: "#2272f0", O: "#ff8a2b", R: "#e2394b", x: "#7c7c80" };
const BODY = "#161618", STEEL = "#cdbdff";
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const spin = (v: number[], a: number, t: number): V3 => {
  if (!t) return v as V3;
  const c = Math.cos(t), s = Math.sin(t), [x, y, z] = v;
  return a === 1 ? [x * c + z * s, y, -x * s + z * c] : a === 0 ? [x, y * c - z * s, y * s + z * c] : [x * c - y * s, x * s + y * c, z];
};
const NAMES: Record<string, string> = { "1,1": "U", "1,-1": "D", "0,1": "R", "0,-1": "L", "2,1": "F", "2,-1": "B", "0,0": "M", "1,0": "E", "2,0": "S" };
const HOME = { yaw: -0.62, pitch: 0.5 };

export class Scene {
  cube: Cube = [];
  focus: ((s: Sticker) => boolean) | null = null;
  hi: number | null = null;
  letters = false;
  ground = "#f1f1f1";
  onDragTurn: ((m: Move) => void) | null = null;
  private g: CanvasRenderingContext2D;
  private w = 0; private h = 0; private dpr = 1;
  private yaw: SpringHandle; private pitch: SpringHandle; private gap: SpringHandle;
  private queue: { m: Move; speed: number; cb?: () => void }[] = [];
  private cur: { m: Move; t: number; sp: SpringHandle; cb?: () => void } | null = null;
  private dirty = false; private raf = 0;
  private hits: { s: Sticker; q: number[][] }[] = [];

  private end = new AbortController();
  private zoom: Zoom;
  constructor(private cv: HTMLCanvasElement) {
    this.zoom = new Zoom(cv, () => this.mark(), this.end.signal);
    this.g = cv.getContext("2d")!;
    const paint = () => this.mark();
    this.yaw = createSpring(HOME.yaw, { config: { ...SPRING.glide, rest: 0.0005 } as never, onUpdate: paint });
    this.pitch = createSpring(HOME.pitch, { config: { ...SPRING.glide, rest: 0.0005 } as never, onUpdate: paint });
    this.gap = createSpring(0, { config: { stiffness: 120, damping: 19, rest: 0.0005 } as never, onUpdate: paint });
    const ro = new ResizeObserver(() => this.size());
    ro.observe(cv);
    this.size();
    this.pointer();
  }
  private size() {
    const r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.cv.width = Math.round(r.width * this.dpr);
    this.cv.height = Math.round(r.height * this.dpr);
    this.draw();
  }
  mark() {
    if (this.dirty) return;
    this.dirty = true;
    this.raf = requestAnimationFrame(() => { this.dirty = false; this.draw(); });
  }
  jump(c: Cube) { this.queue = []; this.cur?.sp.stop(); this.cur = null; this.cube = c; this.mark(); }
  explode(v: number) { this.gap.set(v); }
  home() { this.yaw.set(HOME.yaw); this.pitch.set(HOME.pitch); setZoom(1); }
  dispose() { this.end.abort(); }
  animate(m: Move, next: Cube, speed: number, cb?: () => void) {
    this.queue.push({ m, speed, cb: () => { this.cube = next; cb?.(); } });
    if (!this.cur) this.pump();
  }
  private pump() {
    const n = this.queue.shift();
    if (!n) return;
    const s = n.speed * (this.queue.length ? 1.9 : 1);
    const cur = { m: n.m, t: 0, cb: n.cb } as NonNullable<Scene["cur"]>;
    cur.sp = createSpring(0, {
      config: { stiffness: 210 * s * s, damping: 26 * s, rest: 0.004 } as never,
      onUpdate: (v) => { cur.t = v; this.mark(); },
      onRest: () => { if (this.cur !== cur) return; this.cur = null; cur.cb?.(); this.mark(); if (!this.cur) this.pump(); },
    });
    this.cur = cur;
    cur.sp.set(1);
  }
  get busy() { return !!this.cur; }

  private cam(v: V3): V3 {
    const a = spin(v, 1, this.yaw.value);
    return spin(a, 0, this.pitch.value);
  }
  private proj(v: V3) {
    const [x, y, z] = this.cam(v), d = 12.5;
    const f = (Math.min(this.w, this.h * 1.02) / (5.5 + this.gap.value * 4.7)) * d * this.zoom.value;
    return [this.w / 2 + (x * f) / (d - z), this.h * 0.49 - (y * f) / (d - z)];
  }
  private poly(q: number[][], fill: string, stroke?: boolean, round = 0) {
    const g = this.g;
    g.beginPath();
    if (round) q.forEach((p, i) => {
      const a = q[(i + 3) % 4], b = q[(i + 1) % 4];
      const s = [p[0] + (a[0] - p[0]) * round, p[1] + (a[1] - p[1]) * round], e = [p[0] + (b[0] - p[0]) * round, p[1] + (b[1] - p[1]) * round];
      i ? g.lineTo(s[0], s[1]) : g.moveTo(s[0], s[1]);
      g.quadraticCurveTo(p[0], p[1], e[0], e[1]);
    }); else q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
    g.fillStyle = fill; g.fill();
    if (stroke) { g.strokeStyle = fill; g.lineWidth = 1.2; g.lineJoin = "round"; g.stroke(); }
  }
  draw() {
    const { g, w, h } = this;
    if (!w || !this.cube.length) return;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const gap = Math.max(0, this.gap.value), e = 1 + gap * 1.25;
    const c = this.cur, ax = c ? c.m.axis : 1;
    // Bóng đổ trên sàn
    const fl = this.proj([0, -1.5 * e - 0.55, 0]), rx = Math.min(w, h) * (0.3 + gap * 0.03) * this.zoom.value;
    g.fillStyle = mix(this.ground, "#000000", 0.1);
    g.beginPath(); g.ellipse(fl[0], fl[1], rx, rx * Math.max(0.12, Math.sin(Math.abs(this.pitch.value))) * 0.72, 0, 0, 7); g.fill();

    const inv = (v: V3) => spin(spin(v, 0, -this.pitch.value), 1, -this.yaw.value);
    const eye = inv([0, 0, 12.5]);
    const by: Record<string, Sticker[]> = {};
    for (const s of this.cube) (by[key(s.p)] ??= []).push(s);
    type Box = { c: V3; hf: V3; p?: V3; fill: string; th: number; l: number; d: number };
    const boxes: Box[] = [];
    const add = (cc: V3, hf: V3, layer: V3, fill: string, p?: V3) => {
      const th = c && c.m.layers.includes(layer[ax]) ? (-c.m.q * Math.PI * c.t) / 2 : 0;
      const el = spin(eye, ax, -th);
      boxes.push({ c: cc, hf, p, fill, th, l: Math.abs(layer[ax] * e - eye[ax]), d: Math.abs(cc[0] - el[0]) + Math.abs(cc[1] - el[1]) + Math.abs(cc[2] - el[2]) });
    };
    for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
      const p: V3 = [x, y, z], k = kind(p), on = this.hi === null || this.hi === k;
      const tone = (f: string) => (on ? f : mix(f, this.ground, 0.72));
      if (!on && k) continue; // chọn một loại viên thì ẩn các loại khác để thấy trục
      if (!k) { if (gap > 0.03) add(p, [0.3, 0.3, 0.3], p, mix(STEEL, "#000000", 0.12)); continue; }
      add(p.map((v) => v * e) as V3, [0.5, 0.5, 0.5], p, tone(BODY), p);
      if (gap > 0.03) {
        const f = Math.min(1, gap * 2);
        if (k === 1) add(p.map((v) => (v * e) / 2) as V3, p.map((v) => (v ? Math.max(0.05, e / 2 - 0.38) : 0.12)) as V3, p, tone(STEEL));
        else add(p.map((v) => v * (e - 0.5 - 0.1 * f)) as V3, [0.2 * f, 0.2 * f, 0.2 * f], p, tone(mix(BODY, "#a9a9b2", 0.55)));
      }
    }
    boxes.sort((a, b) => b.l - a.l || b.d - a.d);
    this.hits = [];
    const L: V3 = [-0.38, 0.8, 0.47];
    for (const b of boxes) for (let a = 0; a < 3; a++) for (const sg of [-1, 1]) {
      const n: V3 = [0, 0, 0]; n[a] = sg;
      const wn = spin(n, ax, b.th), fc = spin(b.c.map((v, i) => v + n[i] * b.hf[i]), ax, b.th);
      if ((eye[0] - fc[0]) * wn[0] + (eye[1] - fc[1]) * wn[1] + (eye[2] - fc[2]) * wn[2] <= 0) continue;
      const cn = this.cam(wn), lit = Math.max(0, cn[0] * L[0] + cn[1] * L[1] + cn[2] * L[2]);
      const shade = (f: string) => mix(f, "#000000", 0.21 * (1 - lit));
      const quad = (k: number) => [[-k, -k], [k, -k], [k, k], [-k, k]].map((u) => {
        const o = [...u]; o.splice(a, 0, sg);
        return this.proj(spin(o.map((v, i) => b.c[i] + v * b.hf[i] * (i === a ? 1 : 1)), ax, b.th));
      });
      this.poly(quad(1), shade(b.fill), true);
      if (!b.p) continue;
      const st = by[key(b.p)]?.find((s) => key(s.n) === key(n));
      if (!st) continue;
      let col = !this.focus || this.focus(st) ? PAINT[st.c] : PAINT.x;
      if (this.hi !== null && this.hi !== kind(b.p)) col = mix(col, this.ground, 0.8);
      const q = quad(0.86);
      this.poly(q, shade(col), false, 0.2);
      this.hits.push({ s: st, q: quad(1) });
      if (this.letters && kind(b.p) === 1 && !b.th) {
        const m = this.proj(fc), size = Math.hypot(q[0][0] - q[2][0], q[0][1] - q[2][1]) * 0.42;
        g.fillStyle = "#111111"; g.font = `800 ${size}px "M PLUS Rounded 1c",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(NAMES[a + "," + sg], m[0], m[1] + size * 0.04);
      }
    }
  }
  private hit(x: number, y: number) {
    for (let i = this.hits.length - 1; i >= 0; i--) {
      const q = this.hits[i].q; let inside = false;
      for (let a = 0, b = 3; a < 4; b = a++) if (q[a][1] > y !== q[b][1] > y && x < ((q[b][0] - q[a][0]) * (y - q[a][1])) / (q[b][1] - q[a][1]) + q[a][0]) inside = !inside;
      if (inside) return this.hits[i].s;
    }
    return null;
  }
  private pointer() {
    const cv = this.cv;
    let st: { x: number; y: number; s: Sticker | null; yaw: number; pitch: number; done: boolean } | null = null;
    const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", (e) => {
      const [x, y] = pos(e);
      cv.setPointerCapture(e.pointerId);
      if (this.zoom.pinching) { st = null; return; }
      st = { x, y, s: this.busy ? null : this.hit(x, y), yaw: this.yaw.value, pitch: this.pitch.value, done: false };
    });
    cv.addEventListener("pointermove", (e) => {
      if (this.zoom.pinching) return;
      const [x, y] = pos(e);
      if (!st) { cv.style.cursor = this.hit(x, y) ? "grab" : "move"; return; }
      if (st.done) return;
      const dx = x - st.x, dy = y - st.y;
      if (!st.s) {
        this.yaw.jump(st.yaw + dx * 0.009);
        this.pitch.jump(Math.max(-1.35, Math.min(1.35, st.pitch + dy * 0.009)));
        return;
      }
      if (Math.hypot(dx, dy) < 12) return;
      const { p, n } = st.s, o = this.proj(p);
      let best = { v: 0, t: [0, 0, 0] as V3 };
      for (let a = 0; a < 3; a++) {
        if (n[a]) continue;
        const t: V3 = [0, 0, 0]; t[a] = 1;
        const q = this.proj([p[0] + t[0], p[1] + t[1], p[2] + t[2]]), ux = q[0] - o[0], uy = q[1] - o[1];
        const v = (dx * ux + dy * uy) / (Math.hypot(ux, uy) || 1);
        if (Math.abs(v) > Math.abs(best.v)) best = { v, t: t.map((k) => k * Math.sign(v)) as V3 };
      }
      const t = best.t, wv = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
      const axis = wv.findIndex((v) => Math.abs(v) > 0.5) as 0 | 1 | 2;
      st.done = true;
      if (axis < 0) return;
      const q = -Math.sign(wv[axis]), l = p[axis], name = NAMES[axis + "," + l], base = l === 0 ? (axis === 2 ? 1 : -1) : l;
      this.onDragTurn?.({ id: name + (q === base ? "" : "'"), axis, layers: [l], q });
    });
    const up = () => { st = null; };
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("dblclick", () => this.home());
  }
}
export const still = prefersReducedMotion;
