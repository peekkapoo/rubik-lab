import { useSyncExternalStore } from "react";
import { apply, back, done, fresh, mix, play as run, seq, undoOf, type Puzzle, type Turn } from "./twisty";
import { puzzleOf, type OCase } from "./others";
import { setActive } from "./active";
import type { PScene } from "./pscene";
export type PItem = { id: string; pid: string; title: string; note?: string; start: number[]; moves: Turn[]; hidden?: boolean; goal?: boolean; recolor?: number[]; focus?: (h: number) => boolean };
type State = { item: PItem; pos: number; playing: boolean; free: Turn[]; st: number[]; won: boolean; speed: number };

/** cols: màu thật của ca (a..f theo thứ tự mặt), dùng khi lời giải kết thúc ở hướng cầm khác. */
export const recolorOf = (p: Puzzle, start: number[], cols?: string) => { if (!cols) return undefined; const r: number[] = []; start.forEach((h, i) => { r[p.cells[h].face] = cols.charCodeAt(i) - 97; }); return r; };
export const caseItem = (pid: string, id: string, c: OCase, note: string): PItem => {
  const p = puzzleOf(pid), moves = seq(p, c.alg), start = run(p, fresh(p), back(moves));
  let focus: PItem["focus"];
  if (c.focus === "pair") { // chỉ giữ màu cho tâm và hai cạnh dọc phía trước
    const w = 1.5 - 3 / +pid.slice(1);
    focus = (h) => { const [x, y, z] = p.cells[h].c, big = [x, y, z].filter((v) => Math.abs(v) > w).length; return big === 1 || (big === 2 && Math.abs(y) < w && z > w); };
  }
  return { id, pid, title: c.name, note, start, moves, focus, recolor: recolorOf(p, start, c.cols) };
};
export const freeP = (pid: string, title: string, note: string, moves: Turn[] = [], goal = false): PItem => { const p = puzzleOf(pid); return { id: "free-" + pid, pid, title, note, start: run(p, fresh(p), moves), moves: [], goal }; };

class PStage {
  s: State = { item: { id: "", pid: "c2", title: "", start: [], moves: [] }, pos: 0, playing: false, free: [], st: [], won: false, speed: 1 };
  scene: PScene | null = null; private subs = new Set<() => void>(); private timer = 0;
  sub = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.s;
  get puz(): Puzzle { return puzzleOf(this.s.item.pid); }
  private set(p: Partial<State>) { this.s = { ...this.s, ...p }; this.subs.forEach((f) => f()); }
  attach(sc: PScene) { this.scene = sc; sc.onDragTurn = (t) => this.free(t); this.dress(); sc.show(this.puz, this.s.st); }
  detach() { this.scene = null; }
  private dress() { if (this.scene) { this.scene.focus = this.s.free.length ? null : this.s.item.focus ?? null; this.scene.recolor = this.s.item.recolor ?? null; this.scene.mark(); } }
  load(item: PItem, go = false) {
    clearTimeout(this.timer); this.set({ item, pos: 0, playing: false, free: [], st: item.start, won: false }); setActive("other"); this.dress(); this.scene?.show(this.puz, item.start);
    if (go) { this.set({ playing: true }); this.timer = window.setTimeout(() => this.next(), 420); }
  }
  speed(v: number) { this.set({ speed: v }); }
  private go(t: Turn, p: Partial<State>, cb?: () => void) { const st = apply(this.puz, this.s.st, t); this.set({ ...p, st }); this.dress(); this.scene?.animate(t, st, this.s.speed, cb); }
  private next() { const { pos, item, playing } = this.s; if (!playing) return; if (pos >= item.moves.length) { this.set({ playing: false }); return; } this.go(item.moves[pos], { pos: pos + 1, playing: pos + 1 < item.moves.length }, () => { this.timer = window.setTimeout(() => this.next(), 170 / this.s.speed); }); }
  play() { if (this.s.playing) { clearTimeout(this.timer); this.set({ playing: false }); return; } if (this.s.free.length || this.s.pos >= this.s.item.moves.length) this.load(this.s.item); this.set({ playing: true }); clearTimeout(this.timer); this.next(); }
  step(d: 1 | -1) { clearTimeout(this.timer); if (this.s.free.length) { this.load(this.s.item); return; } const { pos, item } = this.s; if (d > 0 && pos < item.moves.length) this.go(item.moves[pos], { pos: pos + 1, playing: false }); else if (d < 0 && pos > 0) this.go(undoOf(item.moves[pos - 1]), { pos: pos - 1, playing: false }); else this.set({ playing: false }); }
  seek(i: number) { if (!this.s.free.length && Math.abs(i - this.s.pos) === 1) return this.step(i > this.s.pos ? 1 : -1); clearTimeout(this.timer); const st = run(this.puz, this.s.item.start, this.s.item.moves.slice(0, i)); this.set({ pos: i, playing: false, free: [], st }); this.dress(); this.scene?.show(this.puz, st); }
  free(t: Turn) { clearTimeout(this.timer); if (this.s.won) return; const st = apply(this.puz, this.s.st, t); this.go(t, { free: [...this.s.free, t], playing: false, won: !!this.s.item.goal && done(this.puz, st) }); }
  key(name: string) { const t = this.puz.parse(name); if (t) this.free(t); }
  undo() { const f = this.s.free; if (f.length) this.go(undoOf(f[f.length - 1]), { free: f.slice(0, -1), won: false }); }
  reveal() { this.set({ item: { ...this.s.item, hidden: false } }); }
  look(focus?: (h: number) => boolean) { this.set({ item: { ...this.s.item, focus } }); this.dress(); }
  reset() { this.load(this.s.item); this.scene?.home(); }
  mix(n: number, title: string) { const p = this.puz; let m = mix(p, n); while (done(p, run(p, fresh(p), m))) m = mix(p, n); this.load(freeP(p.id, title, "Kéo ô màu để xoay. Đưa mỗi mặt về một màu.", m, true)); }
}
export const pstage = new PStage();
export const usePStage = () => useSyncExternalStore(pstage.sub, pstage.get);
