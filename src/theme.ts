// Nền sáng hoặc tối: theo lựa chọn đã lưu, chưa chọn thì theo trang chứa hoặc theo máy.
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { transitionTheme, type Point } from "@/registry/knowns/ui/knowns/theme-toggle";
import { save, store } from "./ui";
const root = document.documentElement, mq = matchMedia("(prefers-color-scheme: dark)"), subs = new Set<() => void>();
const wanted = () => { const t = store<string | null>("theme", null) ?? root.dataset.theme; return t === "dark" || t === "light" ? t === "dark" : mq.matches; };
const isDark = () => root.classList.contains("dark");
function apply() {
  const d = wanted();
  root.classList.toggle("dark", d);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", d ? "#262626" : "#f1f1f1");
  subs.forEach((f) => f());
}
export function startTheme() {
  apply();
  mq.addEventListener("change", apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
}
export function flipTheme(origin: Point) { const next = isDark() ? "light" : "dark"; void transitionTheme(() => flushSync(() => { save("theme", next); apply(); }), { origin }); }
export const useDark = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, isDark);
