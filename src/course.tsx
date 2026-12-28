import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/knowns/ui/knowns/accordion";
import { AnimatedNumber } from "@/registry/knowns/ui/knowns/animated-number";
import { Button } from "@/registry/knowns/ui/knowns/button";
import { SegmentedControl } from "@/registry/knowns/ui/knowns/segmented-control";
import { SwapText } from "@/registry/knowns/lib/knowns/motion";
import { Advanced, Basics, Challenges, Mechanism, Middle, Notation, Recall, Timer } from "./chapters";
import { GROUPS, LEVELS, lvKey, nameOf, ORDER, STAGES, tagOf, TINT, type Lesson, type StageId } from "./levels";
import { INFO, infoOf, puzzleOf, type OCase } from "./others";
import { cam, paintOf } from "./pscene";
import { caseItem, freeP, pstage, recolorOf, usePStage } from "./pstage";
import { libOf, marks, parts, passed, progress, toggleIn } from "./progress";
import { back, fresh, kinds, pieceOf, play as run, seq, type P3 } from "./twisty";
import { cheer, Mascot, MascotHero } from "./mascot";
import { Alg, I, Icon, Play, save, store, useSaves } from "./ui";
export type Go = (p: string, s: StageId) => void;

/** Hình nhỏ của một khối, ở trạng thái đã giải hoặc trước khi làm công thức a. */
export function Thumb({ id, a, cols }: { id: string; a?: string; cols?: string }) {
  const v = useMemo(() => {
    const p = puzzleOf(id), { yaw, pitch, fit } = p.view, tilt = a ? Math.max(pitch, 0.62) : pitch, k = 100 / fit, P = (q: P3) => { const c = cam(q, yaw, tilt); return [50 + c[0] * k, (id === "pyra" ? 58 : 50) - c[1] * k].map((t) => t.toFixed(1)).join(); };
    const st = a ? run(p, fresh(p), back(seq(p, a))) : fresh(p), r = recolorOf(p, st, cols);
    return p.cells.map((c, i) => (cam(c.n, yaw, tilt)[2] > 0.02 ? <polygon key={i} points={c.st.map(P).join(" ")} fill={paintOf(p.colors[r ? r[p.cells[st[i]].face] : p.cells[st[i]].face])} stroke="var(--edge)" strokeWidth={id === "c7" || id === "c6" ? 1 : 1.6} strokeLinejoin="round" /> : null));
  }, [id, a, cols]);
  return <svg viewBox="0 0 100 100" aria-hidden="true">{v}</svg>;
}
export const loadPuzzle = (id: string) => pstage.load(freeP(id, nameOf(id), "Kéo ô màu để xoay, kéo nền để đổi góc nhìn."));

/* ---------- Khuôn chung của một chặng ---------- */
const GENERIC: Record<string, { goal: (n: string) => string; check: string[] }> = {
  hieu: { goal: (n) => `Biết ${n} gồm những viên nào, cái gì làm mốc, và phần nào dùng lại được từ khối đã học.`, check: ["Kể được có mấy loại viên và mỗi loại di chuyển ra sao.", "Nói được bạn dùng gì làm mốc để biết màu của một mặt."] },
  "ky-hieu": { goal: (n) => `Đọc một chuỗi ký hiệu và làm đúng trên ${n}.`, check: ["Làm đúng một chuỗi năm lượt mà không dừng lại nghĩ.", "Viết được chuỗi đảo ngược của nó."] },
  "luyen-tap": { goal: (n) => `Giải ${n} đều tay và nhớ công thức khi chỉ nhìn hình.`, check: ["Có ít nhất năm lần giải được ghi lại.", "Mở mười ca ngẫu nhiên và nhớ đúng phần lớn."] },
};
export function StagePage({ p, s, go, children }: { p: string; s: StageId; go: Go; children: ReactNode }) {
  useSaves();
  const i = STAGES.findIndex((x) => x.id === s), st = STAGES[i], k = lvKey(s), lv = k ? LEVELS[p][k] : null, n = nameOf(p), id = `${p}-${s}`, ok = passed().includes(id), pr = progress(p, s), next = STAGES[i + 1];
  const goal = lv?.goal ?? GENERIC[s].goal(n), check = lv?.check ?? GENERIC[s].check, need = lv?.need ?? (i ? [{ p, s: STAGES[i - 1].id, why: STAGES[i - 1].d.toLowerCase() }] : p === "c3" ? [] : [{ p: "c3", s: "co-ban" as StageId, why: "để thấy điểm giống và khác" }]);
  const m = marks(), done = (q: { p: string; s: StageId }) => passed().includes(`${q.p}-${q.s}`) || (parts(q.p, q.s).length > 0 && parts(q.p, q.s).every((x) => m.has(x)));
  return (
    <>
      <header className="lead"><h2>{n}: {st.t.toLowerCase()}</h2><p>{goal}</p>
        <div className="meta">{need.length > 0 && <div><span>Cần trước</span>{need.map((q) => <button key={q.p + q.s} type="button" onClick={() => go(q.p, q.s)} title={q.why}>{done(q) && <Icon d={I.check} />}{nameOf(q.p)}, {STAGES.find((x) => x.id === q.s)!.t.toLowerCase()}</button>)}</div>}
          {pr.of > 1 && <div><span>Tiến độ</span><b><AnimatedNumber value={pr.n} /> trên {pr.of}</b></div>}</div>
      </header>
      {children}
      <section className="gate" data-ok={ok || undefined}>
        <div className="gate-h">{ok && <Mascot size={64} mood="happy" />}<h3>{ok ? "Bạn đã đạt chặng này" : "Tự kiểm trước khi đi tiếp"}</h3></div>
        <ul>{check.map((c) => <li key={c}><Icon d={I.check} />{c}</li>)}</ul>
        <div className="row"><Button size="lg" variant={ok ? "ghost" : "primary"} onClick={() => { toggleIn("passed", id); if (!ok) cheer(); }}>{ok ? "Bỏ đánh dấu" : "Tôi làm được cả"}</Button>
          {next ? <Button size="lg" variant={ok ? "primary" : "secondary"} iconRight={<Icon d={I.next} />} onClick={() => go(p, next.id)}>Chặng sau: {next.t}</Button> : (() => { const q = ORDER[ORDER.indexOf(p) + 1]; return q ? <Button size="lg" variant={ok ? "primary" : "secondary"} iconRight={<Icon d={I.next} />} onClick={() => go(q, "hieu")}>Khối tiếp theo: {nameOf(q)}</Button> : null; })()}</div>
      </section>
    </>
  );
}

/* ---------- Hiểu khối ---------- */
const KT: Record<string, { l: string; t: Record<string, string>; d: string }> = {
  "1": { l: "Tâm", d: "Tâm có một màu.", t: { c2: "", c4: "Bốn ô mỗi mặt, đều di chuyển được. Không có mốc màu sẵn, bạn phải nhớ thứ tự các mặt.", c5: "Ô chính giữa mỗi mặt cố định, tám ô quanh nó di chuyển. Ô góc và ô cạnh của tâm không đổi vai cho nhau.", c6: "16 ô mỗi mặt, đều di chuyển được.", c7: "Ô chính giữa cố định, 24 ô còn lại di chuyển.", skewb: "Sáu tâm vuông, đổi chỗ thật sự sau mỗi lượt.", mega: "12 tâm gắn vào trục, chỉ xoay tại chỗ. Tâm cho biết màu của mặt." } },
  "2": { l: "Cạnh", d: "Cạnh có hai màu.", t: { c4: "Mỗi cạnh dài gồm hai mảnh. Ghép hai mảnh cùng màu là một nửa công việc.", c5: "Mỗi cạnh dài gồm ba mảnh. Mảnh giữa luôn ở giữa.", c6: "Mỗi cạnh dài gồm bốn mảnh: hai mảnh giữa và hai mảnh ngoài.", c7: "Mỗi cạnh dài gồm năm mảnh.", pyra: "Sáu cạnh là phần duy nhất đổi chỗ. Đây là toàn bộ bài toán.", mega: "30 cạnh, di chuyển giống cạnh của 3×3." } },
  "3": { l: "Góc", d: "Góc có ba màu.", t: { c2: "Toàn bộ khối chỉ là tám góc, giống hệt góc của 3×3.", c4: "Tám góc, giống hệt góc của 3×3.", c5: "Tám góc, giống hệt góc của 3×3.", c6: "Tám góc, giống hệt góc của 3×3.", c7: "Tám góc, giống hệt góc của 3×3.", skewb: "Tám góc. Mỗi lượt xoay một góc tại chỗ và hoán vị ba góc khác.", mega: "20 góc, mỗi góc nằm giữa ba mặt." } },
  t: { l: "Đỉnh nhỏ", d: "", t: { pyra: "Bốn đỉnh nhỏ chỉ xoay tại chỗ. Khớp chúng chỉ mất nhiều nhất bốn lượt." } },
  a: { l: "Viên trục", d: "", t: { pyra: "Bốn viên ngay dưới đỉnh, cũng chỉ xoay tại chỗ. Chúng là mốc màu, đóng vai trò của tâm." } },
};
export function Understand({ p }: { p: string }) {
  const x = infoOf(p), z = puzzleOf(p), ks = useMemo(() => { const k = kinds(z), s = pieceOf(z), c: Record<string, number> = {}; new Set(s).forEach((q) => { const t = k[s.indexOf(q)]; c[t] = (c[t] ?? 0) + 1; }); return { k, c }; }, [z]), [v, setV] = useState("*");
  const list = ["t", "a", "1", "2", "3"].filter((q) => ks.c[q]);
  const pick = (q: string) => { setV(q); if (pstage.s.item.id !== "free-" + p) loadPuzzle(p); pstage.look(q === "*" ? undefined : (h) => ks.k[h] === q); };
  return (
    <>
      <section><h3>Các loại viên</h3>
        <SegmentedControl aria-label="Loại viên" tone="accent" value={v} onValueChange={pick} options={[{ value: "*", label: "Tất cả", count: Object.values(ks.c).reduce((a, b) => a + b, 0) }, ...list.map((q) => ({ value: q, label: KT[q].l, count: ks.c[q] }))]} />
        <p className="swap"><SwapText value={v}>{v === "*" ? x.mech : `${KT[v].d} ${KT[v].t[p] ?? ""}`.trim()}</SwapText></p></section>
      <section><h3>So với 3×3</h3><dl><dt>Dùng lại được</dt><dd>{x.same}</dd><dt>Khác ở đâu</dt><dd>{x.diff}</dd></dl></section>
      <section><h3>Có bao nhiêu trạng thái?</h3><p>{x.name} có {x.count} trạng thái. {x.worst ?? ""} Độ dài thanh là số chữ số của con số đó: thêm một chữ số là gấp mười lần.</p>
        <ol className="bars">{[...INFO, { id: "c3", name: "3×3", digits: 20 }].sort((a, b) => a.digits - b.digits).map((o) => <li key={o.id} data-on={o.id === p || undefined}><span>{o.name}</span><i><b style={{ width: `${(o.digits / 161) * 100}%` }} /></i><em>{o.digits} chữ số</em></li>)}</ol></section>
    </>
  );
}

/* ---------- Ký hiệu ---------- */
const big = (n: number) => [["Sáu mặt", "Giống 3×3: chỉ xoay lớp ngoài cùng.", ["R", "L", "U", "D", "F", "B"]], ["Hai lớp cùng lúc", "Thêm chữ w: Rw xoay hai lớp bên phải.", ["Rw", "Lw", "Uw", "Dw", "Fw", "Bw"]], ["Một lớp bên trong", "Số đứng trước là thứ tự lớp tính từ mặt đó: 2R chỉ xoay lớp thứ hai.", ["2R", "2L", "2U", "2D", ...(n > 5 ? ["3R", "3L"] : [])]], ...(n > 5 ? [["Ba lớp cùng lúc", "Số trước chữ w cho biết số lớp.", ["3Rw", "3Lw", "3Uw", "3Dw"]]] : []), ...(n % 2 ? [["Lớp chính giữa", "M đi theo chiều của L.", ["M", "E", "S"]]] : [])] as [string, string, string[]][];
const KEYS: Record<string, [string, string, string[]][]> = {
  c2: [["Ba mặt là đủ", "R, U, F. Xoay L thực ra giống xoay R rồi xoay cả khối, nên công thức 2×2 thường chỉ dùng ba chữ này.", ["R", "U", "F"]], ["Ba mặt còn lại", "Vẫn dùng khi tiện tay.", ["L", "D", "B"]]],
  c4: big(4), c5: big(5), c6: big(6), c7: big(7),
  pyra: [["Bốn lớp lớn", "U là đỉnh trên, L đỉnh trái, R đỉnh phải, B đỉnh sau. Nhìn thẳng vào đỉnh, xoay 120° theo chiều kim đồng hồ.", ["U", "L", "R", "B"]], ["Bốn đỉnh nhỏ", "Chữ thường: chỉ xoay riêng đỉnh.", ["u", "l", "r", "b"]]],
  skewb: [["Bốn góc trục", "R là góc dưới sau phải, U là trên sau trái, L là dưới trước trái, B là dưới sau trái. Nhìn thẳng vào góc, xoay 120° theo chiều kim đồng hồ.", ["R", "U", "L", "B"]], ["Góc gần bạn nhất", "F là góc trên, trước, phải. Trang này dùng F cho công thức cơ bản. Từ chặng Trung cấp chỉ dùng bốn góc ở trên.", ["F"]]],
  mega: [["Mặt trên và năm mặt quanh nó", "U ở trên. Đi vòng quanh: F phía trước, R bên phải, BR, BL ở sau, L bên trái. Mỗi lượt 72°.", ["U", "F", "R", "BR", "BL", "L"]], ["Nửa dưới", "D ở đáy, DR và DL nằm dưới mặt trước.", ["D", "DR", "DL"]]],
};
const inv = (m: string) => (m.endsWith("'") ? m.slice(0, -1) : m + "'");
export function NotationOther({ p }: { p: string }) {
  const [q, setQ] = useState<{ m: string; o: string[] } | null>(null), [got, setGot] = useState<string | null>(null), [n, setN] = useState(0);
  const pool = KEYS[p][0][2].concat(p[0] === "c" && +p[1] > 3 ? KEYS[p][1][2].slice(0, 3) : []);
  const ask = () => { const r = () => pool[Math.floor(Math.random() * pool.length)] + ["", "'"][Math.floor(Math.random() * 2)], m = r(), o = new Set([m, inv(m)]); while (o.size < 4) o.add(r()); loadPuzzle(p); setQ({ m, o: [...o].sort() }); setGot(null); setTimeout(() => pstage.key(m), 450); };
  return (
    <>
      <section><p>Dấu ' là ngược chiều kim đồng hồ, số 2 ở sau là xoay hai lần. Bấm để xem trên khối.</p></section>
      {KEYS[p].map(([t, d, k]) => <section key={t}><h3>{t}</h3><p>{d}</p><div className="keys">{k.flatMap((m) => [m, m + "'"]).map((m) => <Button key={m} size="lg" variant="secondary" className="key" onClick={() => pstage.key(m)}>{m}</Button>)}</div></section>)}
      <section><h3>Khối vừa xoay lượt nào?</h3><div className="drill">
        <div className="row">{q?.o.map((o) => <Button key={o} size="lg" className="key" variant={got && o === q.m ? "primary" : got === o ? "destructive" : "secondary"} onClick={() => { if (got) return; setGot(o); setN(o === q.m ? n + 1 : 0); }}>{o}</Button>)}<Button size="lg" variant={q && !got ? "ghost" : "primary"} onClick={ask}>{q ? (got ? "Lượt tiếp" : "Đổi lượt khác") : "Bắt đầu"}</Button></div>
        <p aria-live="polite">{got && q ? (got === q.m ? `Đúng, đó là ${q.m}.` : `Chưa đúng. Đó là ${q.m}.`) : ""}</p><p className="streak">Chuỗi đúng <b><AnimatedNumber value={n} /></b></p></div></section>
    </>
  );
}

/* ---------- Bài học ---------- */
type LCase = { id: string; name: string; alg: string; g: string; cols?: string };
const LN: Record<string, string> = { CLL: "CLL", L4E: "L4E", SK: "Ca", MF2L: "Cặp" };
const libCases = (l: NonNullable<Lesson["lib"]>): LCase[] => libOf(l.k).flatMap((x, j) => (l.f.some((f) => f[0] === x[0]) ? [{ id: l.k + j, g: x[0], alg: x[1], cols: x[2], name: "" }] : [])).map((c, i) => ({ ...c, name: `${LN[l.k]} ${i + 1}` }));
function Library({ p, lib, note }: { p: string; lib: NonNullable<Lesson["lib"]>; note: string }) {
  useSaves();
  const all = useMemo(() => libCases(lib), [lib]), [g, setG] = useState(lib.f[0][0]), s = usePStage(), l = marks();
  return (
    <div className="libbox">
      {lib.f.length > 1 && <div className="chips" role="group" aria-label="Lọc theo hình">{lib.f.map(([v, t]) => { const a = all.filter((c) => c.g === v); return <Button key={v} size="lg" variant={g === v ? "primary" : "secondary"} aria-pressed={g === v} onClick={() => setG(v)}>{t} ({a.filter((c) => l.has(c.id)).length}/{a.length})</Button>; })}</div>}
      <ul className="lib">{all.filter((c) => c.g === g).map((c) => <li key={c.id} data-on={s.item.id === c.id || undefined}>
        <button type="button" className="case" aria-label={`Chạy ${c.name}`} onClick={() => pstage.load(caseItem(p, c.id, { name: c.name, alg: c.alg, when: "", cols: c.cols }, note), true)}><span className="pt"><Thumb id={p} a={c.alg} cols={c.cols} /></span><span><b>{c.name}</b><Alg a={c.alg} /></span></button>
        <button type="button" className="mark" aria-pressed={l.has(c.id)} aria-label={`Đã thuộc ${c.name}`} title="Đã thuộc" onClick={() => toggleIn("learned", c.id)}><Icon d={I.check} /></button></li>)}</ul>
    </div>
  );
}
export function Lessons({ p, s }: { p: string; s: StageId }) {
  useSaves();
  const lv = LEVELS[p][lvKey(s)!], [open, setOpen] = useState("0"), st = usePStage(), l = marks(), note = `${nameOf(p)}, ${STAGES.find((x) => x.id === s)!.t.toLowerCase()}`;
  const show = (i: number) => { const c = lv.lessons[i]?.cases?.[0]; if (c) pstage.load(caseItem(p, `${p}-${s}-${i}-0`, c, note)); };
  useEffect(() => { const i = lv.lessons.findIndex((x) => x.cases?.length), b = lv.lessons.find((x) => x.lib)?.lib; if (lv.lessons[0].cases?.length) show(0); else if (b) { const c = libCases(b)[0]; pstage.load(caseItem(p, c.id, { name: c.name, alg: c.alg, when: "", cols: c.cols }, note)); } else if (i >= 0) show(i); else loadPuzzle(p); }, []); // eslint-disable-line
  return (
    <Accordion value={open} onValueChange={(v) => { setOpen(v as string); if (v) show(+v); }}>
      {lv.lessons.map((x, i) => { const id = `${p}-${s}-${i}`, ok = l.has(id); return (
        <AccordionItem key={i} value={String(i)}><AccordionTrigger className="steph"><span className="stept"><i data-done={ok || undefined}>{ok ? <Icon d={I.check} /> : i + 1}</i>{x.t}</span></AccordionTrigger>
          <AccordionContent className="stepb">
            {x.think && <div className="think"><b>Nghĩ trước khi xem</b><p>{x.think}</p></div>}
            <p>{x.d}</p>
            {x.cases && x.cases.length > 0 && <div>{x.cases.map((c, k) => { const cid = `${id}-${k}`, on = st.item.id === cid; return <div className="algrow" data-on={on || undefined} key={cid}><span className="pt"><Thumb id={p} a={c.alg} /></span><div><b>{c.name}</b><small>{c.when}</small><Alg a={c.alg} /></div><Button size="lg" variant={on ? "primary" : "secondary"} icon={<Play />} aria-label={`Chạy: ${c.name}`} onClick={() => pstage.load(caseItem(p, cid, c, note), true)}>Chạy</Button></div>; })}</div>}
            {x.lib && open === String(i) && <Library p={p} lib={x.lib} note={note} />}
            <div className="row"><Button size="lg" variant={ok ? "ghost" : "primary"} onClick={() => { toggleIn("lessons", id); if (!ok && lv.lessons[i + 1]) { setOpen(String(i + 1)); show(i + 1); } }}>{ok ? "Đánh dấu chưa xong" : "Xong bài này"}</Button></div>
          </AccordionContent></AccordionItem>); })}
    </Accordion>
  );
}

/* ---------- Luyện tập ---------- */
function RecallOther({ p }: { p: string }) {
  const s = usePStage(), lv = LEVELS[p], [k, setK] = useState<"cb" | "tc" | "nc">("tc");
  const pool = useMemo(() => { const out: { id: string; c: OCase }[] = []; lv[k].lessons.forEach((l, i) => { l.cases?.forEach((c, j) => out.push({ id: `r-${i}-${j}`, c })); if (l.lib) libCases(l.lib).forEach((c) => out.push({ id: "r-" + c.id, c: { name: c.name, alg: c.alg, when: "", cols: c.cols } })); }); return out; }, [p, k]); // eslint-disable-line
  const ask = () => { const x = pool[Math.floor(Math.random() * pool.length)]; pstage.load({ ...caseItem(p, x.id, x.c, "Nhớ lại"), hidden: true }); };
  const on = s.item.hidden !== undefined;
  return (
    <section><h3>Nhớ lại công thức</h3><p>Khối hiện một ca ngẫu nhiên. Tự nói ra công thức trước khi mở đáp án.</p>
      <SegmentedControl aria-label="Bộ công thức" value={k} onValueChange={(v) => setK(v as never)} options={[{ value: "cb", label: "Cơ bản" }, { value: "tc", label: "Trung cấp" }, { value: "nc", label: "Nâng cao" }]} />
      <div className="row"><Button size="lg" disabled={!pool.length} onClick={ask}>Ca ngẫu nhiên</Button>{on && s.item.hidden && <Button size="lg" variant="secondary" onClick={() => { pstage.reveal(); pstage.play(); }}>Hiện công thức</Button>}</div>
      {!pool.length && <p>Chặng này không có công thức riêng để nhớ.</p>}
      {on && !s.item.hidden && <p><b>{s.item.title}: </b><Alg a={s.item.moves.map((m) => m.id).join(" ")} /></p>}</section>
  );
}
export function PracticePage({ p }: { p: string }) {
  const s = usePStage(), chal = s.item.goal && s.item.pid === p;
  return (
    <>
      <Timer key={p} p={p} />
      {p === "c3" ? <><Recall /><Challenges /></> : <>
        <RecallOther key={"r" + p} p={p} />
        <section><h3>Tự giải trên màn hình</h3><p>Bắt đầu với vài lượt để tập suy luận ngược, rồi mới xáo kỹ.</p>
          <div className="row">{[2, 3, 5].map((n) => <Button key={n} size="lg" variant="secondary" onClick={() => pstage.mix(n, `Xáo ${n} lượt`)}>Xáo {n} lượt</Button>)}<Button size="lg" onClick={() => pstage.mix(infoOf(p).scr, "Xáo kỹ")}>Xáo kỹ</Button></div>
          {chal && <p className={s.won ? "verdict" : ""} aria-live="polite">{s.won ? `Xong trong ${s.free.length} lượt.` : `Đã đi ${s.free.length} lượt.`}</p>}</section></>}
    </>
  );
}
export function StageBody({ p, s }: { p: string; s: StageId }) {
  if (s === "luyen-tap") return <PracticePage p={p} />;
  if (p !== "c3") return s === "hieu" ? <Understand p={p} /> : s === "ky-hieu" ? <NotationOther p={p} /> : <Lessons p={p} s={s} />;
  return s === "hieu" ? <Mechanism /> : s === "ky-hieu" ? <Notation /> : s === "co-ban" ? <Basics /> : s === "trung-cap" ? <Middle /> : <Advanced />;
}

/* ---------- Lộ trình ---------- */
export function Roadmap({ go }: { go: Go }) {
  useSaves();
  const m = marks(), ok = passed(), last = store<[string, StageId]>("last", ["c3", "hieu"]), seen = store("last", null) !== null, lt = STAGES.find((x) => x.id === last[1])!;
  const total = ORDER.length * STAGES.length, got = ok.length;
  return (
    <>
      <header className="lead home"><div><h2 lang="en">Plot twist: you solve it.</h2><p>Lộ trình học Rubik cho chín loại khối, mỗi khối sáu chặng. Học xong một chặng thì tự kiểm rồi mới đi tiếp.</p>
        <div className="row"><Button size="lg" onClick={() => go(last[0], last[1])}>{seen ? `Học tiếp: ${nameOf(last[0])}, ${lt.t.toLowerCase()}` : "Bắt đầu với 3×3"}</Button></div>
        <p className="tot"><b><AnimatedNumber value={got} /></b> trên {total} chặng đã đạt</p></div><MascotHero /></header>
      <section><h3>Bạn đang ở đâu?</h3>
        <ul className="where">{([["Chưa từng giải được khối nào", "c3", "hieu"], ["Giải được 3×3 nhưng còn chậm", "c3", "trung-cap"], ["Đã quen 3×3, muốn thử khối mới", "c2", "hieu"], ["Muốn học khối nhiều lớp", "c4", "hieu"]] as [string, string, StageId][]).map(([t, p, s]) => <li key={t}><button type="button" onClick={() => go(p, s)}><b>{t}</b><span>Bắt đầu ở {nameOf(p)}, {STAGES.find((x) => x.id === s)!.t.toLowerCase()}</span></button></li>)}</ul></section>
      {GROUPS.map((g) => <section key={g.t}><h3>{g.t}</h3><p>{g.d}</p>
        <ul className="map">{g.ids.map((p) => <li key={p} style={{ "--c": TINT[p] } as never}>
          <button type="button" className="who" onClick={() => go(p, "hieu")}><Thumb id={p} /><span><b>{nameOf(p)}</b><small>{tagOf(p)}</small></span></button>
          <ol>{STAGES.map((s) => { const r = progress(p, s.id, m, ok); return <li key={s.id}><button type="button" data-done={r.done || undefined} onClick={() => go(p, s.id)} aria-label={`${nameOf(p)}, ${s.t}: ${r.done ? "đã đạt" : r.of > 1 ? `${r.n} trên ${r.of}` : "chưa đạt"}`}><i style={{ width: `${r.done ? 100 : (r.n / r.of) * 100}%` }} /><span>{s.t}</span><small>{r.done ? <Icon d={I.check} /> : r.of > 1 ? `${r.n}/${r.of}` : ""}</small></button></li>; })}</ol></li>)}</ul></section>)}
      <section><h3>Ba cấp độ nghĩa là gì?</h3><dl><dt>Cơ bản</dt><dd>Giải trọn khối bằng ít công thức nhất, chấp nhận nhiều lượt.</dd><dt>Trung cấp</dt><dd>Gộp các bước lặp lại, giảm số lần dừng để nhìn.</dd><dt>Nâng cao</dt><dd>Nhận ra mẫu và chọn đường ngắn. Chỉ nên học khi chặng trước đã trôi chảy.</dd></dl></section>
    </>
  );
}
