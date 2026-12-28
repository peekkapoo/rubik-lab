// Phóng to, thu nhỏ khối: lăn chuột, chụm hai ngón tay, nút bấm hoặc phím + và -.
import { useSyncExternalStore } from "react";
import { createSpring } from "@/registry/knowns/lib/knowns/motion";
export const ZMIN = 0.5, ZMAX = 2.5;
let target = 1; // dùng chung cho mọi khối, nên đổi bài không mất mức phóng
const subs = new Set<() => void>(), live = new Set<(v: number, instant: boolean) => void>();
export function setZoom(v: number, instant = false) { target = Math.min(ZMAX, Math.max(ZMIN, v)); live.forEach((f) => f(target, instant)); subs.forEach((f) => f()); }
export const zoomBy = (f: number) => setZoom(Math.abs(target * f - 1) < 0.04 ? 1 : target * f);
export const useZoom = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => target);
export class Zoom {
  pinching = false;
  private sp; private pts = new Map<number, [number, number]>(); private base = { d: 1, z: 1 };
  constructor(cv: HTMLCanvasElement, mark: () => void, signal: AbortSignal) {
    this.sp = createSpring(target, { config: { stiffness: 260, damping: 28, rest: 0.001 } as never, onUpdate: mark });
    const apply = (v: number, now: boolean) => (now ? this.sp.jump(v) : this.sp.set(v));
    live.add(apply); signal.addEventListener("abort", () => { live.delete(apply); this.sp.stop(); });
    cv.addEventListener("wheel", (e) => {
      const next = Math.min(ZMAX, Math.max(ZMIN, target * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : e.deltaMode ? 0.05 : 0.0016))));
      if (next === target && !e.ctrlKey) return; // đã hết cỡ thì để trang cuộn bình thường
      e.preventDefault(); setZoom(next);
    }, { passive: false, signal });
    const gap = () => { const [a, b] = [...this.pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    cv.addEventListener("pointerdown", (e) => { this.pts.set(e.pointerId, [e.clientX, e.clientY]); if (this.pts.size === 2) { this.pinching = true; this.base = { d: gap(), z: target }; } }, { signal });
    cv.addEventListener("pointermove", (e) => { if (!this.pts.has(e.pointerId)) return; this.pts.set(e.pointerId, [e.clientX, e.clientY]); if (this.pinching && this.pts.size === 2) setZoom((this.base.z * gap()) / this.base.d, true); }, { signal });
    for (const t of ["pointerup", "pointercancel"] as const) cv.addEventListener(t, (e) => { this.pts.delete(e.pointerId); if (!this.pts.size) this.pinching = false; }, { signal });
  }
  get value() { return this.sp.value; }
}
