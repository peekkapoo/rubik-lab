import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/knowns/ui/knowns/accordion";
import { AnimatedNumber } from "@/registry/knowns/ui/knowns/animated-number";
import { Badge } from "@/registry/knowns/ui/knowns/badge";
import { Button } from "@/registry/knowns/ui/knowns/button";
import { Kbd } from "@/registry/knowns/ui/knowns/kbd";
import { Progress } from "@/registry/knowns/ui/knowns/progress";
import { QuestionCard } from "@/registry/knowns/ui/knowns/question-card/question-card";
import { SegmentedControl } from "@/registry/knowns/ui/knowns/segmented-control";
import { Slider } from "@/registry/knowns/ui/knowns/slider";
import { Fold, SwapText } from "@/registry/knowns/lib/knowns/motion";
import { at, alg, invariants, invert, order, parseAlg, parseMove, run, sabotage, scramble, solved, type Move } from "./engine";
import { OLL, PLL } from "./cases";
import { F2L, type F2LGroup } from "./f2l";
import { f2l as f2lFocus, OLL_NAMES, STEPS, TWO_OLL, TWO_OLL_IDS } from "./steps";
import { freeItem, mk, stage, useStage, type Item } from "./stage";
import { INFO, puzzleOf } from "./others";
import { freeP, pstage } from "./pstage";
import { mix } from "./twisty";
import { Alg, AlgRow, I, Icon, IsoView, Play, save, store, TopView } from "./ui";

const quiz = (id: string, prompt: string, choices: string[], right: number, explanation: string) => <QuestionCard key={id} question={{ id, kind: "single", prompt, explanation, choices: choices.map((label, i) => ({ id: String(i), label })), answer: [String(right)] }} submitLabel="Kiểm tra" />;
const H = ({ t, children }: { t: string; children?: ReactNode }) => <header className="lead"><h2>{t}</h2>{children && <p>{children}</p>}</header>;

/* ================= Cơ chế ================= */
export const START = (): Item => freeItem("co-che", "Bên trong khối Rubik", "Kéo nền để đổi góc nhìn, kéo ô màu để xoay lớp.", solved("W"), { view: { explode: 0.62 } });
const PIECES = [
  { v: "0", l: "Tất cả", n: 26, t: "Khối có 26 viên nhìn thấy được, gắn quanh một trục hình chữ thập ở giữa. Không có viên thứ 27." },
  { v: "1", l: "Tâm", n: 6, t: "Tâm gắn thẳng vào trục nên chỉ xoay tại chỗ. Vàng luôn đối diện trắng, xanh lá luôn đối diện xanh dương. Tâm cho biết mặt đó phải là màu gì." },
  { v: "2", l: "Cạnh", n: 12, t: "Cạnh có 2 màu. Chân của nó được tâm giữ lại, nên nó trượt quanh tâm khi mặt xoay. Cạnh luôn đến chỗ của cạnh khác, không bao giờ vào chỗ của góc." },
  { v: "3", l: "Góc", n: 8, t: "Góc có 3 màu, được ba cạnh kề giữ lại. Mỗi góc có 3 cách xoay tại một chỗ." },
];
function Laws() {
  const s = useStage(), v = useMemo(() => invariants(s.cube), [s.cube]);
  const ready = () => { if (stage.s.item.id !== "co-che") stage.load(START()); if (stage.s.explode > 0.1) stage.view({ explode: 0, hi: null }); };
  const mess = () => { ready(); stage.many(scramble(6)); };
  const hack = (h: "twist" | "flip" | "swap") => { ready(); stage.setCube(sabotage(stage.s.cube, h)); };
  const cells = [
    { t: "Tổng độ xoay các góc", n: v.twist, u: "phần ba vòng", ok: v.twist % 3 === 0, r: "Phải chia hết cho 3" },
    { t: "Số cạnh bị lật", n: v.flip, u: "cạnh", ok: v.flip % 2 === 0, r: "Phải là số chẵn" },
    { t: "Số lần tráo, góc và cạnh", n: null, u: v.cp === v.ep ? "cùng chẵn lẻ" : "lệch chẵn lẻ", ok: v.cp === v.ep, r: "Phải cùng chẵn hoặc cùng lẻ" },
  ];
  return (
    <section>
      <h3>Ba luật mà không lượt xoay nào phá được</h3>
      <p>Hãy xoay khối tùy thích và nhìn ba ô dưới đây. Con số thay đổi, nhưng luật vẫn giữ nguyên. Đại lượng như vậy gọi là <b>bất biến</b>.</p>
      <div className="laws">
        {cells.map((c) => <div key={c.t} data-bad={!c.ok || undefined}><small>{c.t}</small><strong>{c.n === null ? <SwapText value={c.u}>{c.u}</SwapText> : <><AnimatedNumber value={c.n} /> <em>{c.u}</em></>}</strong><span>{c.r}</span></div>)}
      </div>
      <p className="verdict" aria-live="polite" data-bad={!v.ok || undefined}>{v.ok ? "Khối này giải được." : "Khối này không thể giải bằng cách xoay. Ai đó đã tháo ra lắp sai."}</p>
      <div className="row">
        <Button size="lg" onClick={mess}>Xoay ngẫu nhiên 6 lượt</Button>
        <Button size="lg" variant="secondary" onClick={() => hack("twist")}>Vặn một góc</Button>
        <Button size="lg" variant="secondary" onClick={() => hack("flip")}>Lật một cạnh</Button>
        <Button size="lg" variant="secondary" onClick={() => hack("swap")}>Tráo hai cạnh</Button>
        <Button size="lg" variant="ghost" onClick={() => { stage.load(START()); stage.view({ explode: 0 }); }}>Về khối đã giải</Button>
      </div>
      <p>Lắp 20 viên bừa vào trục, bạn chỉ có 1 phần 12 cơ hội được một khối giải được: 3 (góc) × 2 (cạnh) × 2 (tráo) = 12.</p>
    </section>
  );
}
export function Mechanism() {
  const s = useStage(), [p, setP] = useState("0"), info = PIECES.find((x) => x.v === p)!;
  const ensure = () => { if (stage.s.item.id !== "co-che") stage.load(START()); };
  return (
    <>
      <section>
        <Slider label="Tách các viên ra" min={0} max={100} value={Math.round(s.explode * 100)} formatValue={(v) => v + "%"} onValueChange={(v) => { ensure(); stage.view({ explode: (v as number) / 100 }); }} />
        <SegmentedControl aria-label="Loại viên" tone="accent" value={p} onValueChange={(v) => { setP(v); ensure(); stage.view({ hi: v === "0" ? null : +v, explode: Math.max(stage.s.explode, 0.45) }); }} options={PIECES.map((x) => ({ value: x.v, label: x.l, count: x.n }))} />
        <p className="swap"><SwapText value={p}>{info.t}</SwapText></p>
        <p>Vậy nên giải Rubik không phải là tô từng mặt. Bạn đang <b>đưa 20 viên về đúng chỗ và đúng chiều</b>. Người mới hay làm xong một mặt rồi mắc kẹt vì chỉ nhìn màu, không nhìn viên.</p>
      </section>
      <section>
        <h3>Vì sao có hơn 43 tỷ tỷ trạng thái?</h3>
        <ol className="count">
          <li><b>8!</b><span>cách xếp 8 góc vào 8 chỗ</span></li>
          <li><b>× 3⁷</b><span>chiều của góc. Góc thứ tám bị 7 góc kia quyết định</span></li>
          <li><b>× 12!</b><span>cách xếp 12 cạnh</span></li>
          <li><b>× 2¹¹</b><span>chiều của cạnh. Cạnh cuối cũng bị quyết định</span></li>
          <li><b>÷ 2</b><span>vì góc và cạnh phải cùng chẵn lẻ</span></li>
        </ol>
        <p className="huge">43.252.003.274.489.856.000</p>
        <p>Dù nhiều đến vậy, mọi trạng thái đều giải được trong tối đa <b>20 lượt</b>, tính xoay 180° là một lượt. Con số này được chứng minh bằng máy tính vào năm 2010. Người chơi thường cần 50 đến 100 lượt, vì ta giải theo từng phần để não theo kịp.</p>
      </section>
      <Laws />
      <section className="quiz">
        <h3>Kiểm tra cách hiểu</h3>
        {quiz("q1", "Bạn giải gần xong thì chỉ còn đúng một góc bị xoay lệch. Điều gì đã xảy ra?", ["Bạn dùng sai công thức ở bước cuối", "Góc đó đã bị vặn hoặc lắp sai bằng tay", "Bạn cần lặp công thức thêm vài lần"], 1, "Tổng độ xoay của tám góc luôn chia hết cho 3. Chỉ một góc lệch thì tổng là 1 hoặc 2, không lượt xoay nào tạo ra được.")}
        {quiz("q2", "Khối bị xáo rất rối. Làm sao biết mặt trước phải có màu gì?", ["Nhìn màu xuất hiện nhiều nhất", "Nhìn một viên góc bất kỳ", "Nhìn viên tâm của mặt đó"], 2, "Tâm gắn vào trục nên không đổi chỗ. Màu của tâm là màu của cả mặt khi giải xong.")}
      </section>
    </>
  );
}

/* ================= Ký hiệu ================= */
const LETTERS = (t = "Đọc ký hiệu") => freeItem("ky-hieu", t, "Trắng ở trên, xanh lá phía trước.", solved("W"), { letters: true });
const KEYS: { t: string; d: string; m: string[] }[] = [
  { t: "Sáu mặt", d: "Chữ đứng một mình: 90° theo chiều kim đồng hồ, khi nhìn thẳng vào mặt đó. Dấu ' là ngược chiều, số 2 là 180°.", m: ["R", "R'", "L", "L'", "U", "U'", "D", "D'", "F", "F'", "B", "B'"] },
  { t: "Hai lớp cùng lúc", d: "Chữ thường, có sách viết là Rw. Lớp ngoài và lớp giữa xoay chung.", m: ["r", "r'", "l", "l'", "u", "u'", "d", "d'", "f", "f'", "b", "b'"] },
  { t: "Lớp giữa", d: "M đi theo chiều của L, E theo D, S theo F.", m: ["M", "M'", "E", "E'", "S", "S'"] },
  { t: "Xoay cả khối", d: "Đổi cách cầm, không đổi trạng thái: x theo R, y theo U, z theo F.", m: ["x", "x'", "y", "y'", "z", "z'"] },
];
const MEAN: Record<string, string> = { R: "mặt phải", L: "mặt trái", U: "mặt trên", D: "mặt dưới", F: "mặt trước", B: "mặt sau" };
function Drill() {
  const [q, setQ] = useState<{ m: string; o: string[] } | null>(null), [got, setGot] = useState<string | null>(null), [run_, setRun] = useState(0), [best, setBest] = useState(() => store("drill", 0));
  const ask = () => {
    const f = ["R", "L", "U", "F"], m = f[Math.floor(Math.random() * 4)] + ["", "'"][Math.floor(Math.random() * 2)];
    const set = new Set([m, m.length > 1 ? m[0] : m + "'"]);
    while (set.size < 4) set.add(f[Math.floor(Math.random() * 4)] + ["", "'"][Math.floor(Math.random() * 2)]);
    stage.load(LETTERS("Lượt vừa rồi là gì?")); setQ({ m, o: [...set].sort() }); setGot(null);
    setTimeout(() => stage.free(parseMove(m)!), 450);
  };
  const pick = (o: string) => { if (!q || got) return; setGot(o); const n = o === q.m ? run_ + 1 : 0; setRun(n); if (n > best) { setBest(n); save("drill", n); } };
  return (
    <section>
      <h3>Luyện phản xạ: khối vừa xoay lượt nào?</h3>
      <p>Đọc được ký hiệu không cần nghĩ thì mới học công thức nhanh. Nhắm tới 10 câu đúng liên tiếp.</p>
      <div className="drill">
        <div className="row">{q ? q.o.map((o) => <Button key={o} size="lg" variant={got && o === q.m ? "primary" : got === o ? "destructive" : "secondary"} onClick={() => pick(o)} className="key">{o}</Button>) : null}<Button size="lg" variant={q && !got ? "ghost" : "primary"} onClick={ask}>{q ? (got ? "Lượt tiếp" : "Đổi lượt khác") : "Bắt đầu"}</Button></div>
        <p aria-live="polite">{got && q ? (got === q.m ? `Đúng: ${q.m} là ${MEAN[q.m[0]]}, ${q.m.length > 1 ? "ngược" : "theo"} chiều kim đồng hồ.` : `Chưa đúng. Đó là ${q.m}: ${MEAN[q.m[0]]}, ${q.m.length > 1 ? "ngược" : "theo"} chiều kim đồng hồ.`) : ""}</p>
        <p className="streak">Chuỗi đúng <b><AnimatedNumber value={run_} /></b>, tốt nhất <b><AnimatedNumber value={best} /></b></p>
      </div>
    </section>
  );
}
export function Notation() {
  return (
    <>
      {KEYS.map((k) => <section key={k.t}><h3>{k.t}</h3><p>{k.d}</p><div className="keys">{k.m.map((m) => <Button key={m} size="lg" variant="secondary" className="key" onClick={() => { if (!stage.s.item.letters) stage.load(LETTERS()); stage.free(parseMove(m)!); }}>{m}</Button>)}</div></section>)}
      <section className="note"><p>Trên máy tính, bạn có thể gõ thẳng <Kbd>R</Kbd> <Kbd>L</Kbd> <Kbd>U</Kbd> <Kbd>D</Kbd> <Kbd>F</Kbd> <Kbd>B</Kbd> để xoay khối, giữ <Kbd>Shift</Kbd> để xoay ngược, <Kbd>Z</Kbd> để hoàn tác.</p></section>
      <Drill />
      <section className="quiz">{quiz("q3", "Bạn vừa làm R U F'. Chuỗi nào đưa khối về như cũ?", ["F U' R'", "R' U' F", "F' U R"], 0, "Muốn đảo một chuỗi, viết ngược thứ tự rồi đảo từng lượt. Giống như cởi giày trước rồi mới cởi tất.")}</section>
    </>
  );
}

/* ================= Cơ bản ================= */
export function Basics() {
  const [done, setDone] = useState<string[]>(() => store("steps", [])), [open, setOpen] = useState("b1"), [seen, setSeen] = useState<string[]>([]);
  const toggle = (id: string) => { const n = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]; setDone(n); save("steps", n); if (!done.includes(id)) { const i = STEPS.findIndex((s) => s.id === id); if (STEPS[i + 1]) setOpen(STEPS[i + 1].id); } };
  return (
    <>
      <Progress value={done.length} max={7} label="Tiến độ" format={(v) => `${v} trên 7 bước`} size="lg" />
      <Accordion value={open} onValueChange={(v) => { setOpen(v as string); const s = STEPS.find((x) => x.id === v); if (s) stage.load(mk(s.id + 0, s.cases[0].name, s.cases[0].alg, { note: `Bước ${STEPS.indexOf(s) + 1}: ${s.title}`, focus: s.focus })); }}>
        {STEPS.map((s, i) => (
          <AccordionItem key={s.id} value={s.id}>
            <AccordionTrigger className="steph"><span className="stept"><i data-done={done.includes(s.id) || undefined}>{done.includes(s.id) ? <Icon d={I.check} /> : i + 1}</i>{s.title}</span></AccordionTrigger>
            <AccordionContent className="stepb">
              <p className="goal">{s.goal}</p>
              <div className="think"><b>Nghĩ trước khi xem</b><p>{s.think}</p>{!seen.includes(s.id) && <Button size="lg" variant="secondary" onClick={() => setSeen([...seen, s.id])}>Tôi đã nghĩ, xem cách làm</Button>}</div>
              <Fold open={seen.includes(s.id)}>
                <ol className="how">{s.how.map((h) => <li key={h}>{h}</li>)}</ol>
                {s.cases.map((c, k) => <AlgRow key={c.name} name={c.name} when={c.when} a={c.alg} item={() => mk(s.id + k, c.name, c.alg, { note: `Bước ${i + 1}: ${s.title}`, focus: s.focus })} />)}
                <dl><dt>Vì sao được</dt><dd>{s.why}</dd><dt>Lỗi hay gặp</dt><dd>{s.trap}</dd></dl>
                <Button size="lg" variant={done.includes(s.id) ? "ghost" : "primary"} onClick={() => toggle(s.id)}>{done.includes(s.id) ? "Đánh dấu chưa xong" : "Tôi làm được bước này"}</Button>
              </Fold>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}

/* ================= Thư viện ca ================= */
type Entry = { id: string; name: string; alg: string; g: string; kind: "f2l" | "oll" | "pll" };
const PAIR = ["1,-1,1", "1,0,1"];
const itemOf = (e: Entry): Item => mk(e.id, e.name, e.alg, { note: { f2l: "F2L", oll: "OLL: làm vàng mặt trên", pll: "PLL: đưa về đúng chỗ" }[e.kind], focus: e.kind === "f2l" ? (s) => s.hp.filter(Boolean).length === 1 || s.hp[1] === -1 || (s.hp[1] === 0) : e.kind === "oll" ? (s) => f2lFocus(s) || s.c === "Y" : undefined });
const ollGroup = (a: string) => { const c = run(solved(), invert(alg(a))), y = ([[0, -1], [1, 0], [0, 1], [-1, 0]] as const).map(([x, z]) => at(c, [x, 1, z], [0, 1, 0]).c === "Y"), n = y.filter(Boolean).length; return n === 4 ? "x" : n === 0 ? "dot" : y[0] === y[2] ? "line" : "l"; };
const E_OLL: Entry[] = OLL.map(([n, a]) => ({ id: "oll" + n, name: `OLL ${n}${OLL_NAMES[n] ? ", " + OLL_NAMES[n] : ""}`, alg: a, g: ollGroup(a), kind: "oll" }));
const pllGroup = (n: string) => (["Ua", "Ub", "H", "Z"].includes(n) ? "edge" : ["Aa", "Ab", "E"].includes(n) ? "corner" : ["Ja", "Jb", "T", "Ra", "Rb", "F", "Ga", "Gb", "Gc", "Gd"].includes(n) ? "adj" : "diag");
const E_PLL: Entry[] = PLL.map(([n, a]) => ({ id: "pll" + n, name: `PLL ${n}`, alg: a, g: pllGroup(n), kind: "pll" }));
const E_F2L: Entry[] = F2L.map(([g, a], i) => ({ id: "f2l" + i, name: `F2L ca ${i + 1}`, alg: a, g, kind: "f2l" }));
const FILTER: Record<string, { v: string; l: string }[]> = {
  f2l: [{ v: "side", l: "Trắng nhìn ngang" }, { v: "up", l: "Trắng ngửa lên" }, { v: "edge", l: "Cạnh trong rãnh" }, { v: "corner", l: "Góc trong rãnh" }, { v: "slot", l: "Cả hai trong rãnh" }] satisfies { v: F2LGroup; l: string }[],
  oll: [{ v: "x", l: "Chữ thập" }, { v: "l", l: "Chữ L" }, { v: "line", l: "Thanh ngang" }, { v: "dot", l: "Chỉ có tâm" }],
  pll: [{ v: "edge", l: "Chỉ cạnh" }, { v: "corner", l: "Chỉ góc" }, { v: "adj", l: "Hai góc kề" }, { v: "diag", l: "Hai góc chéo" }],
};
function useLearned() {
  const [l, setL] = useState<string[]>(() => store("learned", []));
  return [l, (id: string) => setL((o) => { const n = o.includes(id) ? o.filter((x) => x !== id) : [...o, id]; save("learned", n); return n; })] as const;
}
function Card({ e, on, learned, mark }: { e: Entry; on: boolean; learned: boolean; mark: () => void }) {
  return (
    <li data-on={on || undefined}>
      <button type="button" className="case" onClick={() => stage.load(itemOf(e), true)} aria-label={`Chạy ${e.name}`}>
        {e.kind === "f2l" ? <IsoView a={e.alg} pick={PAIR} /> : <TopView a={e.alg} mode={e.kind} />}
        <span><b>{e.name}</b><Alg a={e.alg} /></span>
      </button>
      <button type="button" className="mark" aria-pressed={learned} aria-label={`Đã thuộc ${e.name}`} title="Đã thuộc" onClick={mark}><Icon d={I.check} /></button>
    </li>
  );
}
function Library({ list }: { list: Entry[] }) {
  const s = useStage(), [l, mark] = useLearned();
  return <ul className="lib">{list.map((e) => <Card key={e.id} e={e} on={s.item.id === e.id} learned={l.includes(e.id)} mark={() => mark(e.id)} />)}</ul>;
}
const pick = (list: Entry[], ids: string[]) => ids.map((i) => list.find((e) => e.id === i)!);

export function Middle() {
  return (
    <>
      <section><h3>Lượt 1: tạo chữ thập vàng</h3>{TWO_OLL.map((c, i) => <AlgRow key={c.name} name={c.name} when={c.when} a={c.alg} item={() => mk("2o" + i, c.name, c.alg, { note: "2-look OLL, lượt 1", focus: STEPS[3].focus })} />)}</section>
      <section><h3>Lượt 2: vàng hết mặt trên</h3><p>Đếm số góc vàng ngửa lên trước: 0, 1 hoặc 2. Sau đó nhìn ô vàng ở hông để phân biệt.</p><Library list={pick(E_OLL, TWO_OLL_IDS.map((i) => "oll" + i))} /></section>
      <section><h3>Lượt 3: đưa bốn góc về đúng chỗ</h3><p>Tìm “đèn pha”: hai góc cùng màu ở một mặt bên. Có đèn pha thì đặt nó bên trái và dùng ca T. Không mặt nào có thì dùng ca Y.</p><Library list={pick(E_PLL, ["pllT", "pllY"])} /></section>
      <section><h3>Lượt 4: đưa bốn cạnh về đúng chỗ</h3><p>Nếu có một mặt đã xong, đặt nó ở phía sau và dùng Ua hoặc Ub. Nếu không có, dùng H hoặc Z.</p><Library list={pick(E_PLL, ["pllUa", "pllUb", "pllH", "pllZ"])} /></section>
      <section className="note"><h3>Cách học một công thức cho nhớ lâu</h3><ol className="how"><li>Chia thành cụm 3 đến 4 lượt. R U R' U' là một cụm, không phải bốn chữ cái.</li><li>Chạy chậm trên mô hình và theo dõi một viên duy nhất: nó đi đâu, vì sao quay lại?</li><li>Làm trên khối thật khi nhìn công thức, rồi che công thức đi.</li><li>Hôm sau thử nhớ lại trước khi mở trang. Tự nhớ lại có ích hơn đọc lại.</li></ol></section>
    </>
  );
}
export function Advanced() {
  const [k, setK] = useState<"f2l" | "oll" | "pll">("f2l"), [g, setG] = useState("side"), [l] = useLearned();
  const all = { f2l: E_F2L, oll: E_OLL, pll: E_PLL }[k], list = all.filter((e) => e.g === g);
  const text = { f2l: "Ghép một góc trắng với cạnh cùng màu ở tầng trên, rồi đưa cả cặp vào rãnh. Hãy hiểu bốn ca ngắn nhất trước, các ca khác chỉ là đường đi tới bốn ca đó. Số ca ở đây xếp theo nhóm và độ dài, không theo bảng nào khác.", oll: "Làm vàng cả mặt trên trong một lần. Học theo hình của các cạnh vàng, bắt đầu từ nhóm Chữ thập vì bạn đã biết 7 ca.", pll: "Hoán vị tầng cuối trong một lần. Mũi tên chỉ viên đó sẽ đi đâu. Nên học đủ 21 ca PLL trước khi học đủ OLL." }[k];
  return (
    <>
      <section><ol className="cfop">
        <li style={{ flexGrow: 7 }}><b>Cross</b><span>khoảng 7 lượt</span></li><li style={{ flexGrow: 28 }}><b>F2L</b><span>khoảng 28 lượt</span></li><li style={{ flexGrow: 10 }}><b>OLL</b><span>khoảng 10 lượt</span></li><li style={{ flexGrow: 12 }}><b>PLL</b><span>khoảng 12 lượt</span></li>
      </ol><p>F2L chiếm khoảng một nửa số lượt. Vì vậy cải thiện F2L thường giảm thời gian nhiều hơn học thêm OLL. Các số trên là ước lượng cho người chơi khá.</p></section>
      <section>
        <SegmentedControl aria-label="Nhóm công thức" tone="accent" value={k} onValueChange={(v) => { setK(v as never); setG(FILTER[v][0].v); }} options={[{ value: "f2l", label: "F2L", count: 41 }, { value: "oll", label: "OLL", count: 57 }, { value: "pll", label: "PLL", count: 21 }]} />
        <p>{text}</p>
        <Progress size="lg" label="Đã thuộc" value={all.filter((e) => l.includes(e.id)).length} max={all.length} format={(v) => `${v} trên ${all.length} ca`} />
        <div className="chips" role="group" aria-label="Lọc theo hình">{FILTER[k].map((f) => <Button key={f.v} size="lg" variant={g === f.v ? "primary" : "secondary"} aria-pressed={g === f.v} onClick={() => setG(f.v)}>{f.l} ({all.filter((e) => e.g === f.v).length})</Button>)}</div>
        <LibKey list={list} />
      </section>
      <section><h3>Sau khi thuộc công thức</h3>
        <dl className="pro"><dt>Tính trước Cross</dt><dd>Trước khi bấm giờ, nghĩ trọn đường đi của bốn cạnh trắng rồi nhắm mắt làm. Khi quen, cố nhìn luôn cặp F2L đầu tiên.</dd><dt>Nhìn trước (look-ahead)</dt><dd>Khi tay đang làm cặp này, mắt đã tìm cặp sau. Muốn vậy hãy xoay chậm và đều: không dừng quan trọng hơn xoay nhanh.</dd><dt>Ngón tay</dt><dd>Đẩy U bằng ngón trỏ phải, U' bằng ngón trỏ trái, giữ cổ tay cho R. Giảm số lần đổi tay cầm.</dd><dt>Phương pháp khác</dt><dd>Roux dựng hai khối 1×2×3 ở hai bên rồi dùng lớp M, ít lượt và cần tự suy luận nhiều. ZZ định hướng mọi cạnh ngay từ đầu để sau đó không cần xoay F và B.</dd></dl>
      </section>
    </>
  );
}
function LibKey({ list }: { list: Entry[] }) { return <Library key={list[0]?.id} list={list} />; }

/* ================= Tư duy ================= */
const IDEAS = [
  { t: "Chia nhỏ mà không phá phần đã xong", d: "Không ai giữ được 43 tỷ tỷ trạng thái trong đầu. Người giải đặt ra các mục tiêu trung gian, mỗi mục tiêu thu hẹp phần còn lại. Đây cũng là cách bạn tách một bài toán lớn thành các bước kiểm chứng được.", a: "R U R' U'", n: "Lấy ra, xếp lại, đưa vào" },
  { t: "Liên hợp: A B A'", d: "Chưa biết giải ca này? Làm A để đưa nó về ca bạn đã biết, giải bằng B, rồi A' để trả lại. F (R U R' U') F' chính là như vậy.", a: "F R U R' U' F'", n: "F là chuẩn bị, F' là trả lại" },
  { t: "Giao hoán tử: A B A' B'", d: "Nếu A và B chỉ chạm chung một ít viên, làm rồi hoàn tác cả hai sẽ triệt tiêu gần hết. Phần còn lại là thay đổi rất nhỏ: chính là thứ bạn cần ở cuối ván giải.", a: "U R U' L' U R' U' L", n: "Chỉ ba góc đổi chỗ" },
  { t: "Chu kỳ", d: "Lặp bất kỳ chuỗi nào đủ lâu, khối luôn trở về như cũ, vì số trạng thái là hữu hạn. Hãy thử ở phòng thí nghiệm bên dưới.", a: Array(6).fill("R U R' U'").join(" "), n: "Sáu lần thì về như cũ" },
];
const LEVELS: { n: string; m: string; h: string }[] = [
  { n: "Một lượt", m: "R", h: "Lớp nào đang lệch so với các tâm?" }, { n: "Hai lượt", m: "U R", h: "Lượt cuối cùng của người xáo là lượt bạn phải hoàn tác trước." }, { n: "Hai lượt, khó nhìn hơn", m: "F2 L'", h: "Tìm lớp duy nhất có thể xoay để mọi cặp ô cùng màu ghép lại nhiều hơn." },
  { n: "Ba lượt", m: "R U F'", h: "Tìm các cặp góc và cạnh còn dính liền nhau. Chúng cho biết lớp nào vừa xoay." }, { n: "Ba lượt, có mặt đối diện", m: "L D' R2", h: "Hai mặt đối diện xoay độc lập với nhau." }, { n: "Bốn lượt", m: "U F' R2 D", h: "Thử một lượt, đếm số cặp dính liền tăng hay giảm, rồi mới đi tiếp." },
];
function OrderLab() {
  const [t, setT] = useState("R U"), p = useMemo(() => parseAlg(t), [t]), n = useMemo(() => (p?.length ? order(p) : 0), [p]);
  const play = (times: number) => { if (!p) return; let ms: Move[] = []; for (let i = 0; i < times; i++) ms = ms.concat(p); stage.load({ id: "lab", title: `${p.map((m) => m.id).join(" ")}, lặp ${times} lần`, note: "Phòng thí nghiệm chu kỳ", start: solved(), moves: ms }, true); };
  const bad = !p || !p.length;
  return (
    <section>
      <h3>Phòng thí nghiệm: bao nhiêu lần thì về như cũ?</h3>
      <p>Đoán trước, rồi gõ một chuỗi bất kỳ. Thử R U, rồi R U R' U'. Vì sao chuỗi dài hơn lại có chu kỳ ngắn hơn?</p>
      <label htmlFor="order-alg">Chuỗi lượt xoay</label>
      <input id="order-alg" value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" aria-describedby="order-msg" aria-invalid={bad || undefined} />
      <p id="order-msg" aria-live="polite" className={bad ? "err" : "big"}>{bad ? "Chỉ dùng các ký hiệu như R, U', F2, M, cách nhau bằng dấu cách." : <>Lặp <b><AnimatedNumber value={n} /></b> lần thì khối trở về như cũ</>}</p>
      <div className="row"><Button size="lg" onClick={() => play(1)} disabled={bad}>Chạy một lần</Button><Button size="lg" variant="secondary" onClick={() => play(n)} disabled={bad || n * (p?.length ?? 0) > 60}>Chạy cả chu kỳ</Button>{["R U", "R U R' U'", "F R U R' U' F'", "M' U", "R U2 D' B D'"].map((x) => <Button key={x} size="lg" variant="ghost" onClick={() => setT(x)}>{x}</Button>)}</div>
    </section>
  );
}
export function Challenges() {
  const s = useStage(), [won, setWon] = useState<number[]>(() => store("won", [])), [hint, setHint] = useState(0);
  const cur = /^ch(\d+)$/.exec(s.item.id), i = cur ? +cur[1] : -1;
  const start = (k: number) => { setHint(0); const m = alg(LEVELS[k].m); stage.load(freeItem("ch" + k, LEVELS[k].n, "Đưa khối về một màu mỗi mặt. Kéo ô màu để xoay.", run(solved("W"), m), { goal: m.length })); };
  useEffect(() => { if (s.won && i >= 0 && !won.includes(i)) { const n = [...won, i]; setWon(n); save("won", n); } }, [s.won, i]); // eslint-disable-line
  const par = i >= 0 ? s.item.goal! : 0;
  return (
    <section>
      <h3>Thử thách: suy luận ngược</h3>
      <p>Khối bị xáo vài lượt. Không dùng công thức nào cả. Quan sát, nghĩ ra lượt cuối cùng đã bị xoay, rồi hoàn tác. Hãy quyết định trong đầu trước khi chạm vào khối.</p>
      <div className="levels">{LEVELS.map((l, k) => <Button key={k} size="lg" variant={k === i ? "primary" : "secondary"} iconRight={won.includes(k) ? <Icon d={I.check} /> : undefined} onClick={() => start(k)}>{k + 1}. {l.n}</Button>)}</div>
      {i >= 0 && <div className="chal" aria-live="polite">
        {s.won ? <p><b>Xong trong {s.free.length} lượt.</b> {s.free.length <= par ? "Bạn đã tìm được đường ngắn như đường xáo." : `Có đường chỉ ${par} lượt. Thử lại và nghĩ xa hơn một bước nhé.`}</p> : <p>Đã đi {s.free.length} lượt, có thể xong trong {par}.</p>}
        {hint > 0 && <p>{LEVELS[i].h}</p>}{hint > 1 && <p>Lời giải: <Alg a={invert(alg(LEVELS[i].m)).map((m) => m.id).join(" ")} /></p>}
        <div className="row"><Button size="lg" variant="secondary" onClick={() => start(i)}>Làm lại</Button>{hint < 2 && !s.won && <Button size="lg" variant="ghost" onClick={() => setHint(hint + 1)}>{hint ? "Xem lời giải" : "Gợi ý"}</Button>}{s.won && LEVELS[i + 1] && <Button size="lg" onClick={() => start(i + 1)}>Thử thách tiếp</Button>}</div>
      </div>}
    </section>
  );
}
export function Thinking() {
  return (
    <>
      <H t="Bốn ý tưởng đứng sau mọi công thức">Thuộc công thức giúp bạn giải được khối. Hiểu bốn ý này giúp bạn tự nghĩ ra công thức, và chúng dùng được cho mọi khối trên trang.</H>
      <section>{IDEAS.map((x, k) => <div key={x.t} className="idea"><h3>{x.t}</h3><p>{x.d}</p><AlgRow name={x.n} a={x.a} item={() => mk("idea" + k, x.t, x.a, { note: x.n, start: solved() })} /></div>)}</section>
      <OrderLab />
      <section className="note"><h3>Rubik có làm bạn thông minh hơn không?</h3>
        <p>Nói thẳng: chơi nhiều chắc chắn làm bạn giỏi Rubik hơn, còn việc nó nâng trí thông minh nói chung thì chưa có bằng chứng vững. Lợi ích thực tế đến từ <b>cách bạn chơi</b>:</p>
        <ul className="how"><li>Đoán kết quả trước khi xoay, rồi đối chiếu. Đây là tập hình dung không gian và kiểm tra giả thuyết.</li><li>Giải thích thành lời vì sao một công thức chạy được. Không giải thích được thì mới chỉ là thuộc lòng.</li><li>Khi kẹt, viết lại lượt đã đi và đảo ngược, đừng xáo lại từ đầu.</li><li>Mang ý tưởng ra ngoài: chia nhỏ, đưa về bài đã biết, tìm bất biến. Ba cách này dùng được cho lập trình và toán tối ưu.</li></ul>
      </section>
      <section className="quiz">{quiz("q4", "Bạn cần đổi chỗ ba góc nhưng công thức bạn biết chỉ dùng được khi cả ba ở tầng trên. Một góc đang ở tầng dưới. Cách nghĩ nào đúng?", ["Học thêm công thức cho riêng ca này", "Đưa góc đó lên, làm công thức, rồi hoàn tác lượt đưa lên", "Giải lại từ tầng đầu tiên"], 1, "Đó là liên hợp A B A'. Một công thức cộng với các bước chuẩn bị giải được rất nhiều ca khác nhau.")}</section>
    </>
  );
}

/* ================= Luyện tập ================= */
type Solve = { ms: number; s: string };
const fmt = (ms: number) => { const m = Math.floor(ms / 60000), s = ((ms % 60000) / 1000).toFixed(2).replace(".", ","); return m ? `${m}:${s.padStart(5, "0")}` : s; };
const avg = (a: Solve[], n: number) => { if (a.length < n) return null; const v = a.slice(0, n).map((x) => x.ms).sort((x, y) => x - y).slice(1, -1); return v.reduce((x, y) => x + y, 0) / v.length; };
const tkey = (p: string) => (p === "c3" ? "times" : "times-" + p);
const shuffle = (p: string): { id: string }[] => (p === "c3" ? scramble() : mix(puzzleOf(p), INFO.find((x) => x.id === p)!.scr));
export function Timer({ p }: { p: string }) {
  const [sc, setSc] = useState(() => shuffle(p)), [list, setList] = useState<Solve[]>(() => store(tkey(p), [])), [st, setSt] = useState<"idle" | "hold" | "ready" | "run">("idle"), [t, setT] = useState(0);
  const r = useRef({ st, t0: 0, hold: 0, raf: 0 }); r.current.st = st;
  const show = (m: { id: string }[]) => p !== "c3" ? pstage.load(freeP(p, "Khối sau khi xáo", "So với khối thật của bạn.", m as never)) : stage.load(freeItem("xao", "Khối sau khi xáo", "Trắng ở trên, xanh lá phía trước. So với khối thật của bạn.", run(solved("W"), m as Move[])));
  const text = sc.map((m) => m.id).join(" ");
  const fresh = () => { const n = shuffle(p); setSc(n); show(n); };
  useEffect(() => { show(sc); return () => cancelAnimationFrame(r.current.raf); }, []); // eslint-disable-line
  const go = (x: typeof st) => { r.current.st = x; setSt(x); };
  const down = () => {
    if (r.current.st === "run") { cancelAnimationFrame(r.current.raf); const ms = performance.now() - r.current.t0; setT(ms); const n = [{ ms, s: text }, ...list].slice(0, 200); setList(n); save(tkey(p), n); go("idle"); fresh(); return true; }
    if (r.current.st === "idle") { go("hold"); r.current.hold = window.setTimeout(() => { if (r.current.st === "hold") { setT(0); go("ready"); } }, 350); }
    return false;
  };
  const up = () => { clearTimeout(r.current.hold); if (r.current.st === "ready") { r.current.t0 = performance.now(); go("run"); const f = () => { setT(performance.now() - r.current.t0); r.current.raf = requestAnimationFrame(f); }; f(); } else if (r.current.st === "hold") go("idle"); };
  const h = useRef({ down, up }); h.current = { down, up };
  useEffect(() => {
    const typing = (e: KeyboardEvent) => (e.target as HTMLElement).closest?.("input,textarea,button,[role=slider],[role=tab],[role=radio]");
    const d = (e: KeyboardEvent) => { if (r.current.st === "run") { e.preventDefault(); if (!e.repeat) h.current.down(); return; } if (e.code !== "Space" || typing(e)) return; e.preventDefault(); if (!e.repeat) h.current.down(); };
    const u = (e: KeyboardEvent) => { if (e.code === "Space" && !typing(e)) { e.preventDefault(); h.current.up(); } };
    addEventListener("keydown", d); addEventListener("keyup", u); return () => { removeEventListener("keydown", d); removeEventListener("keyup", u); };
  }, []);
  const best = list.length ? Math.min(...list.map((x) => x.ms)) : null, a5 = avg(list, 5), a12 = avg(list, 12);
  return (
    <section>
      <div className="scr"><p aria-label="Chuỗi xáo"><Alg a={text} /></p><Button size="lg" variant="secondary" onClick={fresh}>Xáo khác</Button></div>
      <div className="pad" data-st={st} onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); down(); }} onPointerUp={up} onPointerCancel={up}>
        <strong>{fmt(t)}</strong><span>{{ idle: "Giữ phím cách hoặc giữ ngón tay ở đây, thả ra để bắt đầu", hold: "Giữ thêm một chút", ready: "Thả ra để bắt đầu", run: "Chạm hoặc bấm phím bất kỳ để dừng" }[st]}</span>
      </div>
      <dl className="stats">{([["Tốt nhất", best], ["Trung bình 5", a5], ["Trung bình 12", a12]] as const).map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v === null ? "Chưa có" : fmt(v)}</dd></div>)}</dl>
      {list.length ? <ol className="times">{list.slice(0, 12).map((x, i) => <li key={list.length - i} title={x.s}><span>{fmt(x.ms)}</span><button type="button" aria-label={`Xóa lần ${fmt(x.ms)}`} onClick={() => { const n = list.filter((_, k) => k !== i); setList(n); save(tkey(p), n); }}><Icon d={I.x} /></button></li>)}</ol> : <p>Lần giải đầu tiên sẽ hiện ở đây. Kết quả lưu trên trình duyệt này. Trung bình 5 bỏ lần nhanh nhất và chậm nhất. Mỗi loại khối có danh sách riêng.</p>}
    </section>
  );
}
export function Recall() {
  const [k, setK] = useState("2"), s = useStage(), two = [...TWO_OLL_IDS.map((i) => "oll" + i), "pllT", "pllY", "pllUa", "pllUb", "pllH", "pllZ"];
  const ask = () => { const p = k === "2" ? [...E_OLL, ...E_PLL].filter((e) => two.includes(e.id)) : k === "oll" ? E_OLL : k === "pll" ? E_PLL : E_F2L; const e = p[Math.floor(Math.random() * p.length)]; stage.load({ ...itemOf(e), hidden: true }); };
  const active = s.item.hidden !== undefined;
  return (
    <section>
      <h3>Nhớ lại công thức</h3><p>Khối hiện một ca ngẫu nhiên. Tự nói ra công thức trước khi mở đáp án.</p>
      <SegmentedControl aria-label="Bộ công thức" value={k} onValueChange={setK} options={[{ value: "2", label: "2-look" }, { value: "f2l", label: "F2L" }, { value: "oll", label: "OLL" }, { value: "pll", label: "PLL" }]} />
      <div className="row"><Button size="lg" onClick={ask}>Ca ngẫu nhiên</Button>{active && s.item.hidden && <Button size="lg" variant="secondary" onClick={() => { stage.reveal(); stage.play(); }}>Hiện công thức</Button>}</div>
      {active && !s.item.hidden && <p><b>{s.item.title}: </b><Alg a={s.item.moves.map((m) => m.id).join(" ")} /></p>}
    </section>
  );
}
export { Badge, Play, quiz };
