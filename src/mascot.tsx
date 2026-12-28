// Nhân vật của trang: nhìn theo con trỏ, chớp mắt, ngủ khi nền tối, vui khi người học đạt một chặng.
import { useEffect, useMemo, useRef, useState } from "react";
import { createSpring, prefersReducedMotion, type SpringHandle } from "@/registry/knowns/lib/knowns/motion";
import { SwapText } from "@/registry/knowns/lib/knowns/motion";
import { BODY, mascot, type Mood } from "./mascot-shape";
import { useDark } from "./theme";

const REST = 36, fans = new Set<() => void>();
/** Gọi khi người học làm được điều gì đó: mọi nhân vật đang hiện sẽ quay đầu một vòng và cười. */
export const cheer = () => fans.forEach((f) => f());

function useHead(follow: boolean) {
  const ref = useRef<SVGSVGElement>(null), [pose, setPose] = useState({ deg: REST, x: 0, y: 0 }), turns = useRef(0), sp = useRef<Record<"deg" | "x" | "y", SpringHandle> | null>(null);
  // Con ngươi nhanh hơn đầu: mắt liếc trước, đầu quay theo sau.
  const mk = (k: "deg" | "x" | "y", v: number, stiffness: number, damping: number, rest: number) => createSpring(v, { config: { stiffness, damping, rest } as never, onUpdate: (n) => setPose((p) => ({ ...p, [k]: n })) });
  sp.current ??= { deg: mk("deg", REST, 90, 14, 0.05), x: mk("x", 0, 420, 32, 0.004), y: mk("y", 0, 420, 32, 0.004) };
  const aim = (d: number) => sp.current!.deg.set(d + turns.current * -90), look = (x: number, y: number) => { sp.current!.x.set(x); sp.current!.y.set(y); };
  useEffect(() => () => Object.values(sp.current!).forEach((s) => s.stop()), []);
  useEffect(() => {
    if (!follow || prefersReducedMotion()) return;
    const f = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r || turns.current % 4) return;
      const dx = e.clientX - r.left - r.width / 2, dy = r.top + r.height * 0.48 - e.clientY, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 90); // con trỏ ở gần thì mắt chỉ liếc nhẹ
      look((dx / l) * k, (dy / l) * k); aim(45 + Math.max(-1, Math.min(1, dx / 420)) * 26);
    };
    const away = () => { look(0, 0); if (turns.current % 4 === 0) aim(REST); };
    addEventListener("pointermove", f, { passive: true }); addEventListener("pointerdown", f, { passive: true }); document.documentElement.addEventListener("pointerleave", away);
    return () => { removeEventListener("pointermove", f); removeEventListener("pointerdown", f); document.documentElement.removeEventListener("pointerleave", away); };
  }, [follow]); // eslint-disable-line
  return { ref, ...pose, turn: (n = 1) => { turns.current += n; aim(turns.current % 4 ? 45 : REST); return turns.current % 4; } };
}
export function Mascot({ size, top = "var(--tint)", mood: forced, head, awake }: { size: number; top?: string; mood?: Mood; head?: ReturnType<typeof useHead>; awake?: boolean }) {
  const dark = useDark(), own = useHead(!head && !dark && !forced), h = head ?? own, [blink, setBlink] = useState(false), [joy, setJoy] = useState(false), was = useRef(dark);
  useEffect(() => { // chớp mắt không đều cho tự nhiên
    if (prefersReducedMotion()) return;
    let t = 0; const loop = () => { t = window.setTimeout(() => { setBlink(true); t = window.setTimeout(() => { setBlink(false); loop(); }, 130); }, 2600 + Math.random() * 3800); };
    loop(); return () => clearTimeout(t);
  }, []);
  const smile = (ms: number) => { setJoy(true); return window.setTimeout(() => setJoy(false), ms); };
  useEffect(() => { let t = 0; const f = () => { clearTimeout(t); t = smile(2200); h.turn(4); }; fans.add(f); return () => { fans.delete(f); clearTimeout(t); }; }, []); // eslint-disable-line
  useEffect(() => { if (was.current && !dark) { was.current = dark; const t = smile(1100); return () => clearTimeout(t); } was.current = dark; }, [dark]); // vừa bật đèn: tỉnh dậy
  const mood: Mood = forced ?? (joy ? "happy" : dark && !awake ? "sleep" : blink ? "blink" : "awake"), shapes = useMemo(() => mascot(h.deg, mood, "T", [h.x, h.y]), [h.deg, h.x, h.y, mood]);
  return (
    <svg ref={h.ref} viewBox="0 0 64 64" width={size} height={size} className="mascot" aria-hidden="true">
      {shapes.map((s, i) => { const c = s.c === "T" ? top : s.c === BODY ? "var(--mbody)" : s.c; return s.k === "poly" ? <polygon key={i} points={s.pts} fill={c} stroke={c} strokeWidth={s.w} strokeLinejoin="round" /> : <polyline key={i} points={s.pts} fill="none" stroke={c} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />; })}
    </svg>
  );
}
const SAY = ["Bốn lượt U thì đầu mình về như cũ.", "Mình vừa quay đầu một lượt U.", "Hai lượt rồi, viết gọn là U2.", "Ba lượt U cũng bằng một lượt U'."];
/** Nhân vật cỡ lớn ở trang Lộ trình: mỗi lần bấm là một lượt U thật. */
export function MascotHero() {
  const dark = useDark(), [near, setNear] = useState(false), head = useHead(!dark || near), [n, setN] = useState(0), said = dark && !near && n % 4 === 0 ? "Đang ngủ. Bấm để gọi mình dậy." : n ? SAY[n % 4] : "Bấm vào đầu mình thử xem.";
  return (
    <div className="hero-m">
      <button type="button" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)} onFocus={() => setNear(true)} onBlur={() => setNear(false)} onClick={() => { head.turn(); setN(n + 1); }} aria-label="Quay đầu nhân vật một lượt U"><Mascot size={148} head={head} awake={near || n % 4 !== 0} />{dark && !near && n % 4 === 0 && <span className="zz" aria-hidden="true"><i>z</i><i>z</i></span>}</button>
      <p aria-live="polite"><SwapText value={said}>{said}</SwapText></p>
    </div>
  );
}
