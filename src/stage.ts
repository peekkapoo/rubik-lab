// Sân khấu: một khối duy nhất mà mọi bài học cùng dùng.
import { useSyncExternalStore } from "react";
import { alg, invert, invMove, isSolved, run, solved, turn, type Cube, type Move, type Scheme, type Sticker } from "./engine";
import type { Scene } from "./scene";
import { setActive } from "./active";

export type Item = { id: string; title: string; note?: string; start: Cube; moves: Move[]; focus?: (s: Sticker) => boolean; letters?: boolean; hidden?: boolean; goal?: number; view?: { explode?: number; hi?: number | null } };
export type State = { item: Item; pos: number; playing: boolean; free: Move[]; cube: Cube; won: boolean; speed: number; explode: number; hi: number | null };

export const mk = (id: string, title: string, a: string, o: Partial<Item> & { scheme?: Scheme } = {}): Item => {
  const moves = alg(a);
  return { id, title, moves, start: run(solved(o.scheme ?? "Y"), invert(moves)), ...o };
};
export const freeItem = (id: string, title: string, note: string, start = solved("W"), o: Partial<Item> = {}): Item => ({ id, title, note, start, moves: [], ...o });

class Stage {
  s: State = { item: freeItem("co-che", "Khối Rubik tách rời", "Kéo nền để xoay góc nhìn, kéo ô màu để xoay lớp."), pos: 0, playing: false, free: [], cube: solved("W"), won: false, speed: 1, explode: 0, hi: null };
  scene: Scene | null = null;
  private subs = new Set<() => void>();
  private timer = 0;
  sub = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.s;
  private set(p: Partial<State>) { this.s = { ...this.s, ...p }; this.subs.forEach((f) => f()); }
  attach(sc: Scene) {
    this.scene = sc;
    sc.onDragTurn = (m) => this.free(m);
    this.dress(); sc.jump(this.s.cube); sc.explode(this.s.explode);
  }
  detach() { this.scene = null; }
  private dress() {
    const sc = this.scene; if (!sc) return;
    sc.focus = this.s.free.length ? null : this.s.item.focus ?? null;
    sc.letters = !!this.s.item.letters; sc.hi = this.s.hi; sc.mark();
  }
  load(item: Item, play = false) {
    clearTimeout(this.timer); setActive("c3");
    const explode = item.view?.explode ?? 0;
    this.set({ item, pos: 0, playing: false, free: [], cube: item.start, won: false, explode, hi: item.view?.hi ?? null });
    this.dress(); this.scene?.jump(item.start); this.scene?.explode(explode);
    if (play) { this.set({ playing: true }); this.timer = window.setTimeout(() => this.next(), 420); }
  }
  view(p: { explode?: number; hi?: number | null }) { this.set(p); this.dress(); if (p.explode !== undefined) this.scene?.explode(p.explode); }
  setCube(c: Cube) { clearTimeout(this.timer); this.set({ cube: c, playing: false }); this.scene?.jump(c); }
  speed(v: number) { this.set({ speed: v }); }
  private go(m: Move, p: Partial<State>, cb?: () => void) {
    const cube = turn(this.s.cube, m);
    this.set({ ...p, cube }); this.dress();
    this.scene?.animate(m, cube, this.s.speed, cb);
  }
  private next() {
    const { pos, item, playing } = this.s;
    if (!playing) return;
    if (pos >= item.moves.length) { this.set({ playing: false }); return; }
    this.go(item.moves[pos], { pos: pos + 1, playing: pos + 1 < item.moves.length }, () => { this.timer = window.setTimeout(() => this.next(), 170 / this.s.speed); });
  }
  play() {
    if (this.s.playing) { clearTimeout(this.timer); this.set({ playing: false }); return; }
    if (this.s.free.length || this.s.pos >= this.s.item.moves.length) this.load(this.s.item);
    this.set({ playing: true }); clearTimeout(this.timer); this.next();
  }
  step(d: 1 | -1) {
    clearTimeout(this.timer);
    if (this.s.free.length) { this.load(this.s.item); return; }
    const { pos, item } = this.s;
    if (d > 0 && pos < item.moves.length) this.go(item.moves[pos], { pos: pos + 1, playing: false });
    else if (d < 0 && pos > 0) this.go(invMove(item.moves[pos - 1]), { pos: pos - 1, playing: false });
    else this.set({ playing: false });
  }
  seek(i: number) {
    if (!this.s.free.length && Math.abs(i - this.s.pos) === 1) return this.step(i > this.s.pos ? 1 : -1);
    clearTimeout(this.timer);
    const cube = run(this.s.item.start, this.s.item.moves.slice(0, i));
    this.set({ pos: i, playing: false, free: [], cube }); this.dress(); this.scene?.jump(cube);
  }
  free(m: Move) {
    clearTimeout(this.timer);
    if (this.s.won) return;
    const free = [...this.s.free, m], cube = turn(this.s.cube, m);
    this.go(m, { free, playing: false, won: !!this.s.item.goal && isSolved(cube) });
  }
  undo() {
    const f = this.s.free; if (!f.length) return;
    this.go(invMove(f[f.length - 1]), { free: f.slice(0, -1), won: false });
  }
  many(ms: Move[]) { ms.forEach((m) => this.free(m)); }
  reset() { this.load(this.s.item); this.scene?.home(); }
  reveal() { this.set({ item: { ...this.s.item, hidden: false } }); }
}
export const stage = new Stage();
export const useStage = () => useSyncExternalStore(stage.sub, stage.get);
