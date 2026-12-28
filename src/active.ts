// Sân khấu nào đang mở: khối 3×3 hay các khối khác.
import { useSyncExternalStore } from "react";
let cur: "c3" | "other" = "c3";
const subs = new Set<() => void>();
export const setActive = (v: typeof cur) => { if (cur === v) return; cur = v; subs.forEach((f) => f()); };
export const getActive = () => cur;
export const useActive = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, getActive);
