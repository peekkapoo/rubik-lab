import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { Button } from "@/registry/knowns/ui/knowns/button";
import { alg, at, invert, key, run, solved, turn, parseMove, type Cube, type V3 } from "./engine";
import { PAINT } from "./scene";
import { stage, useStage, type Item } from "./stage";

export const Play = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor" /></svg>;
export const Pause = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h2.6v10H4zM9.4 3H12v10H9.4z" fill="currentColor" /></svg>;
export const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const I = { prev: "M10 3.5 5.5 8l4.5 4.5", next: "M6 3.5 10.5 8 6 12.5", reset: "M3 8a5 5 0 1 0 1.6-3.7M3 2.8v2.7h2.7", undo: "M3 6.5h6.5a3.5 3.5 0 0 1 0 7H7M3 6.5 6 3.5M3 6.5l3 3", check: "M3.5 8.5 6.5 11.5 12.5 4.8", x: "M4 4l8 8M12 4l-8 8" };

/** Công thức dạng chữ, từng lượt tách rời để dễ đọc. */
export const Alg = ({ a }: { a: string }) => <span className="alg">{a.split(" ").map((m, i) => <span key={i}>{m}</span>)}</span>;

/** Hàng công thức: bấm là khối trên sân khấu chạy. */
export function AlgRow({ item, a, name, when }: { item: () => Item; a: string; name: string; when?: string }) {
  const id = useMemo(() => item().id, []); // eslint-disable-line
  const on = useStage().item.id === id;
  return (
    <div className="algrow" data-on={on || undefined}>
      <div><b>{name}</b>{when && <small>{when}</small>}<Alg a={a} /></div>
      <Button variant={on ? "primary" : "secondary"} size="lg" icon={<Play />} aria-label={`Chạy: ${name}`} onClick={() => stage.load(item(), true)}>Chạy</Button>
    </div>
  );
}

const Tile = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) * 0.22} fill={c} />;
/** Nhìn từ trên xuống: 9 ô mặt trên và dải màu bên hông, tính thẳng từ công thức. */
export function TopView({ a, mode }: { a: string; mode: "oll" | "pll" }) {
  const v = useMemo(() => {
    const c = run(solved(), invert(alg(a)));
    const cells: ReactNode[] = [], G = "var(--off)";
    const col = (s: { c: string }) => (mode === "pll" || s.c === "Y" ? PAINT[s.c] : G);
    for (let x = -1; x < 2; x++) for (let z = -1; z < 2; z++) cells.push(<Tile key={`${x}${z}`} x={13 + (x + 1) * 20} y={13 + (z + 1) * 20} w={18} h={18} c={col(at(c, [x, 1, z], [0, 1, 0]))} />);
    for (let i = -1; i < 2; i++) {
      const o = 13 + (i + 1) * 20;
      const sides: [V3, V3, number, number, number, number][] = [[[i, 1, 1], [0, 0, 1], o, 74, 18, 6], [[i, 1, -1], [0, 0, -1], o, 4, 18, 6], [[1, 1, i], [1, 0, 0], 74, o, 6, 18], [[-1, 1, i], [-1, 0, 0], 4, o, 6, 18]];
      sides.forEach(([p, n, x, y, w, h], k) => cells.push(<Tile key={`s${i}${k}`} x={x} y={y} w={w} h={h} c={col(at(c, p, n))} />));
    }
    const arrows: ReactNode[] = [];
    if (mode === "pll") {
      const mv = c.filter((s) => s.p[1] === 1 && s.n[1] === 1 && key(s.p) !== key(s.hp));
      mv.forEach((s, i) => {
        const X = (q: number) => 22 + (q + 1) * 20;
        const [x1, y1, x2, y2] = [X(s.p[0]), X(s.p[2]), X(s.hp[0]), X(s.hp[2])], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
        const ex = x2 - ux * 3, ey = y2 - uy * 3;
        arrows.push(<g key={i} stroke="#111111" fill="#111111"><line x1={x1} y1={y1} x2={ex - ux * 4} y2={ey - uy * 4} strokeWidth="1.9" /><path stroke="none" d={`M${ex} ${ey}L${ex - ux * 7 - uy * 3.6} ${ey - uy * 7 + ux * 3.6}L${ex - ux * 7 + uy * 3.6} ${ey - uy * 7 - ux * 3.6}Z`} /></g>);
      });
    }
    return <>{cells}{arrows}</>;
  }, [a, mode]);
  return <svg viewBox="0 0 84 84" className="thumb" aria-hidden="true">{v}</svg>;
}
/** Hình khối nhỏ cho F2L, chỉ tô cặp góc và cạnh cần xử lý. */
export function IsoView({ a, pick }: { a: string; pick: string[] }) {
  const v = useMemo(() => {
    const c: Cube = run(solved(), invert(alg(a)));
    const P = (x: number, y: number, z: number) => [42 + (x - z) * 12, 43 + (x + z) * 6.6 - y * 13.4];
    return c.filter((s) => s.n[0] + s.n[1] + s.n[2] > 0).map((s, i) => {
      const ax = s.n.findIndex(Boolean), k = 0.43;
      const q = [[-k, -k], [k, -k], [k, k], [-k, k]].map((u) => { const o = [...u]; o.splice(ax, 0, 0.5); const w = o.map((t, j) => t + s.p[j]); return P(w[0], w[1], w[2]).map((t) => t.toFixed(1)).join(); });
      return <polygon key={i} points={q.join(" ")} fill={pick.includes(key(s.hp)) ? PAINT[s.c] : key(s.p).split(",").filter((t) => t !== "0").length === 1 && s.p[1] !== 1 ? PAINT[s.c] : "var(--off)"} strokeLinejoin="round" />;
    });
  }, [a]); // eslint-disable-line
  return <svg viewBox="0 0 84 84" className="thumb" aria-hidden="true">{v}</svg>;
}
export const freeMove = (id: string) => stage.free(parseMove(id)!);
export { turn };

export function store<T>(k: string, d: T): T { try { const v = localStorage.getItem("rubik-" + k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } }
let ver = 0; const watch = new Set<() => void>();
export function save(k: string, v: unknown) { try { localStorage.setItem("rubik-" + k, JSON.stringify(v)); } catch { /* trình duyệt chặn lưu */ } ver++; watch.forEach((f) => f()); }
/** Vẽ lại khi tiến độ đã lưu thay đổi. */
export const useSaves = () => useSyncExternalStore((f) => { watch.add(f); return () => { watch.delete(f); }; }, () => ver);

/** Logo: khối có lớp trên đang xoay. Cùng hình với src/favicon.svg. */
export const Logo = () => <svg viewBox="0 0 64 64" className="logo" aria-hidden="true"><polygon points="32.00,17.08 56.94,31.48 32.00,45.87 7.06,31.48" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="7.06,31.48 32.00,45.87 32.00,60.27 7.06,45.87" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="32.00,45.87 56.94,31.48 56.94,45.87 32.00,60.27" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="9.56,35.80 29.51,47.31 29.51,55.95 9.56,44.43" fill="#cdbdff" stroke="#cdbdff" strokeWidth="2.88" strokeLinejoin="round"/><polygon points="34.49,47.31 54.44,35.80 54.44,44.43 34.49,55.95" fill="#b9efd2" stroke="#b9efd2" strokeWidth="2.88" strokeLinejoin="round"/><polygon points="41.34,3.73 55.12,22.47 22.66,30.43 8.88,11.68" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="8.88,11.68 22.66,30.43 22.66,44.83 8.88,26.08" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="22.66,30.43 55.12,22.47 55.12,36.87 22.66,44.83" fill="#111111" stroke="#111111" strokeWidth="3.46" strokeLinejoin="round"/><polygon points="39.47,6.40 50.50,21.39 24.53,27.76 13.50,12.76" fill="#ffffff" stroke="#ffffff" strokeWidth="2.88" strokeLinejoin="round"/><polygon points="10.05,15.72 21.49,31.28 21.49,40.78 10.05,25.23" fill="#ffc4d8" stroke="#ffc4d8" strokeWidth="2.88" strokeLinejoin="round"/><polygon points="25.42,32.20 52.36,25.60 52.36,35.10 25.42,41.70" fill="#fbe58f" stroke="#fbe58f" strokeWidth="2.88" strokeLinejoin="round"/></svg>;
