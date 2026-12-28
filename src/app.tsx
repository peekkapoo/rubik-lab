import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@/registry/knowns/ui/knowns/button";
import { SegmentedControl } from "@/registry/knowns/ui/knowns/segmented-control";
import { Tabs, TabsList, TabsTrigger, TabPanelTransition } from "@/registry/knowns/ui/knowns/tabs";
import { TimelineScrubber } from "@/registry/knowns/ui/knowns/timeline-scrubber/timeline-scrubber";
import { MotionStyle, SwapText, prefersReducedMotion } from "@/registry/knowns/lib/knowns/motion";
import { AnimatedNumber } from "@/registry/knowns/ui/knowns/animated-number";
import { parseMove, solved } from "./engine";
import { Scene } from "./scene";
import { freeItem, mk, stage, useStage } from "./stage";
import { getActive, useActive } from "./active";
import { PScene } from "./pscene";
import { pstage, usePStage } from "./pstage";
import { GROUPS, nameOf, ORDER, STAGES, tagOf, TINT, type StageId } from "./levels";
import { loadPuzzle, Roadmap, StageBody, StagePage, Thumb } from "./course";
import { Menu } from "@/registry/knowns/ui/knowns/menu";
import { f2l, STEPS } from "./steps";
import { F2L } from "./f2l";
import { I, Icon, Pause, Play, save, store } from "./ui";
import { setZoom, useZoom, ZMAX, ZMIN, zoomBy } from "./zoom";
import { cheer, Mascot } from "./mascot";
import { flipTheme, startTheme, useDark } from "./theme";
import { originFromEvent, SunMoonIcon } from "@/registry/knowns/ui/knowns/theme-toggle";
import { START, Thinking } from "./chapters";

type Route = { v: "lo-trinh" | "hoc" | "tu-duy"; p: string; s: StageId };
const OLD: Record<string, [string, StageId]> = { "co-che": ["c3", "hieu"], "ky-hieu": ["c3", "ky-hieu"], "co-ban": ["c3", "co-ban"], "trung-cap": ["c3", "trung-cap"], "nang-cao": ["c3", "nang-cao"], "luyen-tap": ["c3", "luyen-tap"] };
/** Địa chỉ dạng #c4-trung-cap. Địa chỉ của bản cũ vẫn mở đúng chỗ. */
function read(): Route {
  const h = location.hash.slice(1), last = store<[string, StageId]>("last", ["c3", "hieu"]);
  if (h === "tu-duy") return { v: "tu-duy", p: last[0], s: last[1] };
  const [p, s] = OLD[h] ?? [h.split("-")[0], h.split("-").slice(1).join("-") as StageId];
  if (ORDER.includes(p) && STAGES.some((x) => x.id === s)) return { v: "hoc", p, s };
  return { v: "lo-trinh", p: last[0], s: last[1] };
}
/** Bài mở đầu trên sân khấu cho các chặng của 3×3 và các trang chung. Khối khác tự nạp trong từng bài. */
function opening(r: Route) {
  if (r.v === "lo-trinh") return stage.load(START());
  if (r.v === "tu-duy") return stage.load(mk("idea2", "Giao hoán tử: A B A' B'", "U R U' L' U R' U' L", { note: "Chỉ ba góc đổi chỗ", start: solved() }));
  if (r.p !== "c3") { if (r.s === "hieu" || r.s === "ky-hieu") loadPuzzle(r.p); return; }
  if (r.s === "hieu") stage.load(START());
  if (r.s === "ky-hieu") stage.load(freeItem("ky-hieu", "Đọc ký hiệu", "Trắng ở trên, xanh lá phía trước.", solved("W"), { letters: true }));
  if (r.s === "co-ban") { const s = STEPS[0]; stage.load(mk("b10", s.cases[0].name, s.cases[0].alg, { note: "Bước 1: " + s.title, focus: s.focus })); }
  if (r.s === "trung-cap") stage.load(mk("oll27", "OLL 27, Sune", "R U R' U R U2 R'", { note: "2-look OLL, lượt 2", focus: (s) => f2l(s) || s.c === "Y" }));
  if (r.s === "nang-cao") stage.load(mk("f2l0", "F2L ca 1", F2L[0][1], { note: "F2L", focus: (s) => f2l(s) }));
}

function ThemeButton() {
  const dark = useDark(), t = dark ? "Chuyển sang nền sáng" : "Chuyển sang nền tối";
  return <Button size="lg" variant="secondary" className="theme" icon={<SunMoonIcon dark={dark} />} aria-label={t} title={t} onClick={(e) => flipTheme(originFromEvent(e))} />;
}
function ZoomButtons() {
  const z = useZoom();
  return <div className="zoom" role="group" aria-label="Phóng to, thu nhỏ khối">
    <Button size="lg" variant="secondary" icon={<Icon d="M8 3.5v9M3.5 8h9" />} aria-label="Phóng to" title="Phóng to" onClick={() => zoomBy(z >= ZMAX ? 1 : 1.25)} />
    <button type="button" className="pct" aria-label={`Đang ở ${Math.round(z * 100)} phần trăm. Về cỡ gốc`} title="Về cỡ gốc" onClick={() => setZoom(1)}>{Math.round(z * 100)}%</button>
    <Button size="lg" variant="secondary" icon={<Icon d="M3.5 8h9" />} aria-label="Thu nhỏ" title="Thu nhỏ" onClick={() => zoomBy(z <= ZMIN ? 1 : 0.8)} />
  </div>;
}
const useBoth = (other: boolean) => { const a = useStage(), b = usePStage(); return other ? b : a; };
function StageView({ other }: { other: boolean }) {
  const s = useBoth(other), st = other ? pstage : stage, cv = useRef<HTMLCanvasElement>(null), strip = useRef<HTMLDivElement>(null), root = useRef<HTMLElement>(null);
  useEffect(() => {
    const sc = other ? new PScene(cv.current!) : new Scene(cv.current!);
    const paint = () => { sc.ground = getComputedStyle(root.current!).getPropertyValue("--ground").trim(); sc.mark(); };
    paint(); st.attach(sc as never);
    const mo = new MutationObserver(paint); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    document.fonts?.ready.then(() => sc.mark());
    return () => { mo.disconnect(); st.detach(); sc.dispose(); };
  }, []); // eslint-disable-line
  useEffect(() => {
    const el = strip.current, b = el?.children[Math.max(0, s.pos - 1)] as HTMLElement | undefined;
    if (el && b) el.scrollTo({ left: b.offsetLeft - el.clientWidth / 2 + 20, behavior: prefersReducedMotion() ? "instant" : "smooth" });
  }, [s.pos, s.item]);
  useEffect(() => { if (s.won) cheer(); }, [s.won]);
  const n = s.item.moves.length, free = s.free.length;
  return (
    <aside className="stage" ref={root} aria-label="Khối Rubik mô phỏng">
      <header><div className="ttl"><h1><a href="#lo-trinh"><Mascot size={44} />Rubic Lab</a></h1><p><SwapText value={s.item.id + s.item.hidden}><b>{s.item.hidden ? "Ca này là gì?" : s.item.title}</b>{s.item.note && !s.item.hidden && <span>{s.item.note}</span>}</SwapText></p></div>
        <div className="acts">{free > 0 && <Button size="lg" variant="ghost" icon={<Icon d={I.undo} />} onClick={() => st.undo()}>Hoàn tác</Button>}<Button size="lg" variant="ghost" icon={<Icon d={I.reset} />} onClick={() => st.reset()}>Đặt lại</Button><ThemeButton /></div></header>
      <div className="view"><canvas ref={cv} role="img" aria-label={`${s.item.hidden ? "Ca ẩn tên" : s.item.title}. ${n ? `Lượt ${s.pos} trên ${n}.` : ""} ${free ? `Đã tự xoay ${free} lượt.` : ""}`} /><ZoomButtons /></div>
      <footer>
        {n > 0 && !s.item.hidden ? <>
          <div className="strip" ref={strip}>{(s.item.moves as { id: string }[]).map((m, i) => <button key={i} type="button" data-s={free ? undefined : i === s.pos - 1 ? "now" : i < s.pos ? "done" : undefined} onClick={() => st.seek(i + 1)} aria-label={`Đến lượt ${i + 1}: ${m.id}`}>{m.id}</button>)}</div>
          <div className="scrub"><TimelineScrubber min={0} max={n} step={1} tickEvery={Math.max(1, Math.ceil(n / 8))} value={s.pos} onValueChange={(v) => st.seek(v)} label="Vị trí trong công thức" formatValue={(v) => `Lượt ${v} trên ${n}`} /></div>
          <div className="ctl">
            <Button size="lg" variant="secondary" icon={<Icon d={I.prev} />} aria-label="Lùi một lượt" onClick={() => st.step(-1)} />
            <Button size="lg" icon={s.playing ? <Pause /> : <Play />} onClick={() => st.play()}>{s.playing ? "Dừng" : "Chạy"}</Button>
            <Button size="lg" variant="secondary" icon={<Icon d={I.next} />} aria-label="Tiến một lượt" onClick={() => st.step(1)} />
            <SegmentedControl aria-label="Tốc độ" value={String(s.speed)} onValueChange={(v) => st.speed(+v)} options={[{ value: "0.5", label: "Chậm" }, { value: "1", label: "Vừa" }, { value: "2", label: "Nhanh" }]} />
          </div>
        </> : <p className="count1">{s.item.hidden ? "Nhớ lại trước, rồi mở đáp án" : free ? <>Đã xoay <b><AnimatedNumber value={free} /></b> lượt</> : "Kéo ô màu để xoay một lớp"}</p>}
      </footer>
    </aside>
  );
}

function App() {
  const other = useActive() === "other", [r, setR] = useState(read), panel = useRef<HTMLElement>(null), first = useRef(true), id = r.v === "hoc" ? `${r.p}-${r.s}` : r.v;
  useEffect(() => { const f = () => setR(read()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useLayoutEffect(() => { opening(r); }, [id]); // eslint-disable-line
  useEffect(() => {
    if (r.v === "hoc") save("last", [r.p, r.s]);
    if (first.current) { first.current = false; return; }
    const m = panel.current!, top = m.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(m).scrollMarginTop);
    if (scrollY > top) scrollTo({ top, behavior: "instant" });
  }, [id]); // eslint-disable-line
  const to = (n: Route) => { setR(n); location.hash = n.v === "hoc" ? `${n.p}-${n.s}` : n.v; }, go = (p: string, s: StageId) => to({ v: "hoc", p, s });
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.("input,textarea,[role=menu]") || document.querySelector('.pad[data-st="run"]')) return;
      const c = e.key.toUpperCase();
      if (c === "+" || c === "=") return zoomBy(1.25);
      if (c === "-") return zoomBy(0.8);
      if (getActive() === "other") { if (c === "Z") pstage.undo(); else if (/^[RLUDFB]$/.test(c)) pstage.key(c + (e.shiftKey ? "'" : "")); return; }
      if (c === "Z") return stage.undo();
      if (/^[RLUDFB]$/.test(c)) stage.free(parseMove(c + (e.shiftKey ? "'" : ""))!);
    };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, []);
  const tint = r.v === "hoc" ? TINT[r.p] : r.v === "tu-duy" ? "#fbe58f" : "#cdbdff";
  return (
    <div className="shell" style={{ "--tint": tint } as CSSProperties}>
      <MotionStyle />
      <StageView key={other ? "o" : "c"} other={other} />
      <main ref={panel}>
        <nav aria-label="Điều hướng">
          <SegmentedControl aria-label="Khu vực" value={r.v} onValueChange={(v) => to({ ...r, v: v as Route["v"] })} options={[{ value: "lo-trinh", label: "Lộ trình" }, { value: "hoc", label: "Học" }, { value: "tu-duy", label: "Tư duy" }]} />
          {r.v === "hoc" && <Menu aria-label="Chọn khối" align="end" width={270} trigger={<button type="button" className="which" aria-label={`Đang học ${nameOf(r.p)}. Đổi khối`}><Thumb id={r.p} /><b>{nameOf(r.p)}</b><Icon d="M4.5 6.5 8 10l3.5-3.5" /></button>}
            items={GROUPS.map((g) => ({ id: g.t, label: g.t, items: g.ids.map((p) => ({ id: p, label: nameOf(p), description: tagOf(p), icon: <Thumb id={p} />, kind: "radio" as const, checked: p === r.p })) }))} onSelect={(it) => go((it as { id: string }).id, r.s)} />}
          {r.v === "hoc" && <Tabs value={r.s} onValueChange={(s) => go(r.p, s as StageId)}><TabsList aria-label="Sáu chặng" flush>{STAGES.map((s) => <TabsTrigger key={s.id} value={s.id}>{s.t}</TabsTrigger>)}</TabsList></Tabs>}
        </nav>
        <TabPanelTransition value={r.v === "hoc" ? r.s : r.v} order={["lo-trinh", ...STAGES.map((s) => s.id), "tu-duy"]}><div className="body" key={id}>
          {r.v === "lo-trinh" ? <Roadmap go={go} /> : r.v === "tu-duy" ? <Thinking /> : <StagePage p={r.p} s={r.s} go={go}><StageBody p={r.p} s={r.s} /></StagePage>}
          <p className="credit">Component và chuyển động từ <a href="https://knowns-ui.com/">Knowns UI</a>, bản miễn phí, giấy phép MIT, © 2026 Knowns Lab. Mỗi công thức trên trang đã được chạy thử trên bộ mô phỏng.</p>
        </div></TabPanelTransition>
      </main>
    </div>
  );
}
startTheme();
createRoot(document.getElementById("root")!).render(<App />);
