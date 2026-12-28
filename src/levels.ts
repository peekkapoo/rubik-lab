// Giáo trình: mọi khối đi cùng sáu chặng, mỗi chặng cùng một khuôn.
import { INFO, type OCase } from "./others";
import { L2C, L2E, L3E } from "./libs";
export const STAGES = [
  { id: "hieu", t: "Hiểu khối", d: "Khối gồm những viên nào, cái gì cố định, cái gì di chuyển" },
  { id: "ky-hieu", t: "Ký hiệu", d: "Đọc và viết lại một lượt xoay" },
  { id: "co-ban", t: "Cơ bản", d: "Giải trọn khối bằng ít công thức nhất" },
  { id: "trung-cap", t: "Trung cấp", d: "Gộp bước, ít lần dừng lại nhìn hơn" },
  { id: "nang-cao", t: "Nâng cao", d: "Nhận ra mẫu, đi đường ngắn" },
  { id: "luyen-tap", t: "Luyện tập", d: "Bấm giờ, nhớ lại, tự giải" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];
export type LibName = "CLL" | "L4E" | "SK" | "MF2L";
export type Lesson = { t: string; d: string; think?: string; cases?: OCase[]; lib?: { k: LibName; f: [string, string][] } };
export type Need = { p: string; s: StageId; why: string };
export type Level = { goal: string; need: Need[]; lessons: Lesson[]; check: string[] };
export const TINT: Record<string, string> = { c3: "#cdbdff", c2: "#ffc4d8", pyra: "#ffd9a8", skewb: "#d8eca0", c4: "#b9efd2", c5: "#b5dcff", c6: "#c9d0ff", c7: "#fbe58f", mega: "#ffc9b5" };
export const GROUPS: { t: string; d: string; ids: string[] }[] = [
  { t: "Nền tảng", d: "Bắt đầu ở đây. Mọi khối khác đều dùng lại ý tưởng từ 3×3.", ids: ["c3"] },
  { t: "Khối nhỏ", d: "Ít trạng thái, học nhanh. Chọn khối nào trước cũng được sau khi giải được 3×3.", ids: ["c2", "pyra", "skewb"] },
  { t: "Khối nhiều lớp", d: "Học theo đúng thứ tự: mỗi khối chỉ thêm một hai ý so với khối trước.", ids: ["c4", "c5", "c6", "c7"] },
  { t: "Khối mười hai mặt", d: "Nên học sau khi quen F2L của 3×3.", ids: ["mega"] },
];
export const ORDER = GROUPS.flatMap((g) => g.ids);
export const nameOf = (id: string) => (id === "c3" ? "3×3" : INFO.find((x) => x.id === id)!.name);
export const tagOf = (id: string) => (id === "c3" ? "Khối nền tảng" : INFO.find((x) => x.id === id)!.tag);
const rep = (a: string, n: number) => Array(n).fill(a).join(" ");
const base = (id: string): Lesson[] => INFO.find((x) => x.id === id)!.steps;
const NIK = "U R U' L' U R' U' L", TW = "R' D' R D", S = "R U R' U'", DR = "R' DR' R DR";
const swap = (a: string, b: string) => { const iv = (t: string) => (t.endsWith("'") ? t.slice(0, -1) : t + "'"); return `${a} U ${iv(b)} U' ${iv(a)} U ${b} U'`; };
const flip = (k: number) => "2R' U2 2L F2 2L' F2 2R2 U2 2R U2 2R' U2 F2 2R2 F2".replace(/2([RL])/g, k + "$1");
const L2 = L2C.map((a, i): OCase => ({ name: ["Lệch một ô", "Hai ô, ca 1", "Hai ô, ca 2", "Hai ô, ca 3", "Hai ô, ca 4", "Lệch ba ô", "Hai tâm tráo hẳn nhau"][i], alg: a, when: "Tâm trên và tâm trước. Xoay U và F cho giống hình trên khối" }));

type Trio = { cb: Level; tc: Level; nc: Level };
export const LEVELS: Record<string, Trio> = {
  c3: {
    cb: { goal: "Tự giải khối 3×3 từ trạng thái bất kỳ, bằng 7 bước.", need: [{ p: "c3", s: "ky-hieu", why: "đọc được công thức" }], lessons: [], check: ["Giải xong ba lần liên tiếp mà không nhìn trang.", "Nói được vì sao không thể chỉ còn một góc bị lật."] },
    tc: { goal: "Giải tầng cuối trong bốn lượt nhìn, thay cho bốn bước lặp đi lặp lại.", need: [{ p: "c3", s: "co-ban", why: "làm xong hai tầng dưới" }], lessons: [], check: ["Nhận ra ca trong vài giây trước khi xoay.", "Nhớ đủ 16 công thức của 2-look OLL và 2-look PLL."] },
    nc: { goal: "Dùng CFOP: ghép cặp F2L, rồi xong tầng cuối trong hai công thức.", need: [{ p: "c3", s: "trung-cap", why: "đã biết 7 ca OLL và 6 ca PLL" }], lessons: [], check: ["Tự nghĩ ra cách ghép một cặp F2L mà không cần bảng.", "Thuộc 21 ca PLL.", "Xoay chậm mà không dừng giữa các cặp F2L."] },
  },
  c2: {
    cb: { goal: "Giải trọn 2×2 bằng đúng ba bước của 3×3.", need: [{ p: "c3", s: "co-ban", why: "dùng lại bước 2, 6 và 7" }], check: ["Giải xong ba lần liên tiếp.", "Giải thích được vì sao không cần bước nào về cạnh."], lessons: [
      { t: "Tầng trắng khớp màu hông", think: "2×2 không có tâm. Vậy bạn lấy gì làm mốc để biết góc nào nằm cạnh góc nào?", d: "Chọn một góc trắng làm mốc, đặt nó ở đáy. Đưa ba góc trắng còn lại vào sao cho màu hông của hai góc cạnh nhau trùng nhau.", cases: [{ name: "Trắng nhìn sang phải", alg: S, when: "Lặp 1 lần" }, { name: "Trắng ngửa lên trên", alg: rep(S, 3), when: "Lặp 3 lần" }, { name: "Trắng nhìn ra trước", alg: rep(S, 5), when: "Lặp 5 lần" }] },
      { t: "Đưa góc vàng về đúng chỗ", d: "Xoay U đến khi đúng một góc ở đúng chỗ, dù còn lệch màu. Đặt góc đó ở phía trước bên phải rồi làm công thức, tối đa hai lần. Nếu không vị trí U nào cho đúng một góc hoặc cả bốn góc, làm công thức một lần rồi tìm lại.", cases: [{ name: "Hoán vị ba góc", alg: NIK, when: "Góc đúng ở phía trước bên phải" }] },
      { t: "Lật góc vàng", d: "Lặp R' D' R D cho góc phía trước bên phải đến khi vàng ngửa lên, rồi chỉ xoay U để đưa góc tiếp theo vào. Tầng dưới tự về chỗ khi xong góc cuối.", cases: [{ name: "Lật hai góc", alg: `${rep(TW, 2)} U ${rep(TW, 4)} U'`, when: "Hai góc sai kề nhau ở bên phải" }] }] },
    tc: { goal: "Phương pháp Ortega: một mặt, một công thức cho mặt vàng, một công thức cho cả hai tầng.", need: [{ p: "c2", s: "co-ban", why: "hiểu tầng và góc" }], lessons: base("c2"), check: ["Làm mặt trắng mà không cần khớp hông.", "Nhận ra 7 ca mặt vàng và 5 ca hai tầng."] },
    nc: { goal: "CLL: xong tầng trắng rồi giải toàn bộ tầng vàng bằng một công thức.", need: [{ p: "c2", s: "trung-cap", why: "đã quen 7 hình mặt vàng" }], check: ["Thuộc trọn ít nhất hai nhóm, ví dụ Sune và Anti-Sune.", "Nghĩ trọn tầng trắng trước khi xoay lượt đầu."], lessons: [
      { t: "Cách nhận ca", d: "Trước hết nhìn hình ô vàng để biết nhóm, giống Ortega. Sau đó nhìn các cặp màu ở hông để chọn một trong sáu ca của nhóm (nhóm H chỉ có bốn). Học trọn từng nhóm, đừng học rải rác." },
      { t: "42 ca CLL", d: "Mỗi lời giải dưới đây được chọn từ phép tìm kiếm trên toàn bộ trạng thái: ngắn, ưu tiên R và U, tránh F khi có thể. Bảng của người chơi khác có thể dùng lời giải dài hơn nhưng thuận tay hơn.", lib: { k: "CLL", f: [["sune", "Sune"], ["anti", "Anti-Sune"], ["t", "Chữ T"], ["den", "Đèn pha"], ["cheo", "Chéo"], ["h", "H"], ["pi", "Pi"], ["xong", "Vàng đã xong"]] } },
      { t: "Nhìn trước cả tầng đầu", think: "Mọi trạng thái 2×2 giải được trong 11 lượt. Tầng đầu thường chỉ cần vài lượt. Bạn có theo dõi được bốn góc trong đầu không?", d: "Trước khi bấm giờ, tìm trọn cách làm tầng trắng rồi nhắm mắt làm thử. Khi quen, thử đoán luôn hình ô vàng sẽ hiện ra." }] },
  },
  pyra: {
    cb: { goal: "Giải trọn Pyraminx theo tầng.", need: [{ p: "c3", s: "co-ban", why: "quen chèn cạnh mà không phá phần đã xong" }], lessons: base("pyra"), check: ["Giải xong ba lần liên tiếp.", "Chỉ ra được sáu cạnh thật sự đổi chỗ."] },
    tc: { goal: "Ba cạnh cuối xong trong đúng một công thức.", need: [{ p: "pyra", s: "co-ban", why: "đã làm xong tầng đáy" }], check: ["Nhận ra năm ca từ mặt trước, không cần xoay khối để tìm.", "Đưa ba cạnh đáy vào liền mạch."], lessons: [
      { t: "Năm ca của ba cạnh cuối", think: "Ba cạnh có 6 cách xếp chỗ và 8 cách lật. Vì sao chỉ còn 12 trạng thái, tính cả ca đã xong?", d: "Số cạnh bị lật luôn chẵn, và ba cạnh chỉ hoán vị vòng được. Xoay khối quanh trục U thì 11 trạng thái chưa xong gộp lại còn năm ca.", cases: [
        { name: "Hoán vị vòng, chiều một", alg: "R' U' R U' R' U' R", when: "Không cạnh nào bị lật" }, { name: "Hoán vị vòng, chiều kia", alg: "R' U R U R' U R", when: "Không cạnh nào bị lật" }, { name: "Lật hai cạnh", alg: "R' L R L' U L' U' L", when: "Hai cạnh bị lật ở mặt trước" },
        ...L3E.filter((x) => /\/4/.test(x[0]) && !x[0].startsWith("0")).map(([, alg], i): OCase => ({ name: `Hoán vị kèm lật, chiều ${i ? "kia" : "một"}`, alg, when: "Hai trong ba cạnh vừa sai chỗ vừa lật" }))] },
      { t: "Hai cách đưa cạnh đáy vào", d: "Học cả hai chiều để không phải đưa vào rồi lấy ra khi cạnh bị ngược màu. Trước khi đưa cạnh thứ hai vào, tìm cạnh thứ ba.", cases: [{ name: "Từ bên phải", alg: "R' L R L'", when: "Cạnh ở trên bên phải" }, { name: "Từ bên trái", alg: "L R' L' R", when: "Cạnh ở trên bên trái" }] }] },
    nc: { goal: "Để lại bốn cạnh cuối và xử lý chúng bằng một công thức (L4E).", need: [{ p: "pyra", s: "trung-cap", why: "đã thuộc năm ca ba cạnh cuối" }], check: ["Làm xong phần đầu mà không dừng.", "Thuộc nhóm cạnh đáy lật tại chỗ."], lessons: [
      { t: "Chỉ làm hai cạnh đáy", d: "Khớp các viên trục, đặt đúng hai cạnh đáy phía sau, và để trống cạnh đáy phía trước. Còn lại bốn cạnh: ba cạnh quanh đỉnh và cạnh đáy trước. Bạn tiết kiệm được một lần chèn cạnh so với cách theo tầng." },
      { t: "84 ca bốn cạnh cuối", d: "Tìm cạnh đáy trước đang nằm ở đâu để chọn nhóm. Nhiều ca là ảnh gương của nhau: hiểu một bên rồi tự suy ra bên kia. Lời giải lấy từ bảng khoảng cách của toàn bộ 933.120 trạng thái.", lib: { k: "L4E", f: [["lat", "Lật tại chỗ"], ["trai", "Đang ở trên trái"], ["phai", "Đang ở trên phải"], ["sau", "Đang ở trên sau"]] } }] },
  },
  skewb: {
    cb: { goal: "Giải trọn Skewb chỉ với một công thức.", need: [{ p: "c3", s: "co-ban", why: "quen làm tầng đáy trước" }], lessons: base("skewb"), check: ["Tự ghép được tầng đáy.", "Giải xong ba lần liên tiếp."] },
    tc: { goal: "Khi bốn góc trên đã đúng, xong mọi tâm bằng một công thức.", need: [{ p: "skewb", s: "co-ban", why: "đã làm xong góc" }], check: ["Nhận ra số tâm sai trước khi xoay.", "Thuộc các ca ba tâm và hai cặp tâm."], lessons: [
      { t: "Đọc ca tâm", think: "Năm tâm trên có 120 cách xếp, nhưng chỉ một nửa xảy ra được. Luật chẵn lẻ nào ở 3×3 giống như vậy?", d: "Chỉ có thể sai ba, bốn hoặc năm tâm. Không bao giờ chỉ có hai tâm tráo nhau. Từ đây công thức dùng ký hiệu R, U, L, B; khi giải xong khối có thể nằm ở hướng khác, đó là bình thường." },
      { t: "16 ca tâm", d: "Lời giải ngắn nhất, lấy từ phép duyệt toàn bộ trạng thái.", lib: { k: "SK", f: [["tam", "Chỉ còn tâm"]] } }] },
    nc: { goal: "Xong tầng đáy rồi giải cả góc lẫn tâm bằng một công thức.", need: [{ p: "skewb", s: "trung-cap", why: "đã quen đọc tâm" }], check: ["Thuộc ít nhất 20 ca hay gặp khi bạn tự luyện.", "Nghĩ trọn tầng đáy trước khi xoay."], lessons: [
      { t: "Nhìn trước tầng đáy", d: "Mọi trạng thái giải được trong 11 lượt, và tầng đáy thường chỉ cần vài lượt. Tập nghĩ trọn tầng đáy trước khi chạm vào khối." },
      { t: "120 ca tầng trên", d: "Nhìn bốn ô vàng của các góc trên để chọn nhóm, rồi nhìn tâm. Đừng học hết một lần: giải bình thường, gặp ca nào thì tra và học ca đó.", lib: { k: "SK", f: [["hai", "Hai ô vàng đã ngửa"], ["khong", "Không ô nào ngửa"]] } }] },
  },
  c4: {
    cb: { goal: "Thu gọn 4×4 về 3×3 rồi giải.", need: [{ p: "c3", s: "co-ban", why: "chặng cuối là giải 3×3" }], lessons: base("c4"), check: ["Ghép xong sáu tâm đúng thứ tự màu.", "Nhận ra hai kiểu chẵn lẻ khi gặp."] },
    tc: { goal: "Làm hai tâm cuối và chẵn lẻ mà không phải lần từng ô.", need: [{ p: "c4", s: "co-ban", why: "đã quen thu gọn" }], check: ["Xong hai tâm cuối bằng một công thức.", "Ghép ít nhất ba cạnh mà không dừng."], lessons: [
      { t: "Bảy ca của hai tâm cuối", d: "Chỉ còn tâm trên và tâm trước chưa xong. Xoay U và F để khớp hình, rồi làm một công thức. Các tâm khác giữ nguyên, còn cạnh chưa ghép nên bị xáo cũng không sao.", cases: L2 },
      { t: "Ghép cạnh liên tiếp", think: "Sau khi ghép một cặp, cạnh đó nằm ở tầng trên. Làm sao để lần ghép sau không phải xoay cả khối?", d: "Giữ các tầng giữa lệch nhau trong lúc ghép, thay vì trả về sau mỗi cặp. Mỗi lần: ghép một cặp ở phía trước, thay nó bằng một cạnh chưa ghép, xoay tầng giữa để ghép cặp tiếp theo, cuối cùng mới trả về.", cases: [{ name: "Đổi cạnh phía trước bên phải", alg: "R U R' F R' F' R", when: "Lõi của mọi công thức ghép cạnh" }] },
      { t: "Lật một cạnh mà không đụng gì khác", d: "Công thức ở chặng Cơ bản còn xáo các viên khác ở tầng trên. Công thức này chỉ lật đúng một cạnh, nên dùng được cả khi tầng cuối gần xong.", cases: [{ name: "Lật riêng cạnh trên trước", alg: flip(2), when: "Chỉ một cạnh sai" }] }] },
    nc: { goal: "Phương pháp Yau: làm chữ thập trắng ngay trong lúc thu gọn.", need: [{ p: "c4", s: "trung-cap", why: "làm nhanh hai tâm cuối" }, { p: "c3", s: "nang-cao", why: "dùng F2L, OLL và PLL ở chặng cuối" }], check: ["Làm bốn tâm còn lại mà không phá ba cạnh trắng.", "Giải thích được vì sao chỉ dùng Rw và U ở bước ba."], lessons: [
      { t: "Hai tâm đối diện", d: "Làm tâm trắng và tâm vàng trước. Đặt trắng ở bên trái." },
      { t: "Ba cạnh trắng", d: "Ghép ba trong bốn cạnh trắng và đặt quanh tâm trắng, chừa một chỗ trống. Chỗ trống là khoảng tự do cho bước sau." },
      { t: "Bốn tâm còn lại", think: "Ba cạnh trắng nằm ở mặt trái. Những lượt nào không đụng tới mặt trái?", d: "Chỉ dùng Rw, U và xoay quanh trục x, đưa chỗ trống về phía bạn khi cần xoay lớp trái. Hai tâm cuối dùng lại bảy ca ở chặng Trung cấp.", cases: [L2[0], L2[2], L2[5]] },
      { t: "Cạnh trắng cuối và các cạnh còn lại", d: "Ghép cạnh trắng thứ tư để xong chữ thập. Đưa chữ thập xuống đáy rồi ghép tám cạnh còn lại theo nhịp: ba cạnh, hai cạnh, ba cạnh.", cases: [{ name: "Ghép hai nửa cạnh", alg: "Uw' R U R' F R' F' R Uw", when: "Hai nửa ở trước trái và trước phải", focus: "pair" }] },
      { t: "Chặng 3×3", d: "Chữ thập đã có, bắt đầu ngay từ F2L. Gặp chẵn lẻ thì xử lý ở OLL và PLL.", cases: [{ name: "Hai cạnh đối diện bị tráo", alg: "2R2 U2 2R2 Uw2 2R2 Uw2 U2", when: "Lộ ra ở bước PLL" }] }] },
  },
  c5: {
    cb: { goal: "Thu gọn 5×5 về 3×3 rồi giải.", need: [{ p: "c4", s: "co-ban", why: "cùng quy trình ghép tâm và ghép cạnh" }], lessons: base("c5"), check: ["Ghép xong 6 tâm và 12 cạnh.", "Phân biệt được hai loại ô tâm."] },
    tc: { goal: "Hai cạnh cuối xong trong một lần, và ba kiểu tráo tâm.", need: [{ p: "c5", s: "co-ban", why: "đã quen thu gọn" }], check: ["Nhận ra mảnh nào lệch ở hai cạnh cuối.", "Tráo đúng một ô tâm ở bất kỳ vị trí nào."], lessons: [
      { t: "Hai cạnh cuối", think: "Bốn công thức ngắn đều có dạng A B A'. Phần A làm gì, phần B làm gì?", d: "Hai cạnh chưa xong nằm ở trước trái và trước phải. Lượt đầu làm lệch tầng, đoạn giữa đổi cạnh bên phải hoặc bên trái, lượt cuối trả tầng về. Bảy ca dài hơn là hai công thức ngắn nối nhau.", cases: L2E.map((alg, i): OCase => ({ name: `Ca ${i + 1}`, alg, when: i < 4 ? "Một cặp mảnh đổi chỗ" : i < 8 ? "Hai cặp mảnh lệch, kèm lật" : "Hai cặp mảnh lệch", focus: "pair" })) },
      { t: "Ba kiểu tráo tâm", d: "Tâm có ô góc và ô cạnh. Đổi lớp trong giao hoán tử là đổi loại ô được tráo.", cases: [{ name: "Ô góc với ô góc", alg: swap("2R", "2L"), when: "Trên: trước phải. Trước: dưới phải" }, { name: "Ô cạnh bên phải", alg: swap("2R", "M"), when: "Trên: giữa phải. Trước: giữa phải" }, { name: "Ô cạnh phía trước", alg: swap("M'", "2L"), when: "Trên: giữa trước. Trước: giữa dưới" }] },
      { t: "Lật hai mảnh hông", d: "Chẵn lẻ duy nhất của 5×5. Công thức này chỉ lật hai mảnh hông của một cạnh, mọi thứ khác đứng yên.", cases: [{ name: "Lật riêng hai mảnh hông", alg: flip(2), when: "Cạnh ở phía trên trước" }] }] },
    nc: { goal: "Giảm số lần dừng: tâm theo thanh, cạnh theo nhịp, chữ thập từ sớm.", need: [{ p: "c5", s: "trung-cap", why: "xử lý hai cạnh cuối" }, { p: "c4", s: "nang-cao", why: "đã biết ý tưởng Yau" }], check: ["Làm tâm bằng thanh ba ô thay vì từng ô.", "Ghép tám cạnh đầu mà không xoay cả khối quá nhiều."], lessons: [
      { t: "Tâm theo thanh ba ô", d: "Ghép sẵn thanh 1×3 ở một mặt rồi đưa cả thanh vào. Hai tâm cuối dùng Rw như 4×4.", cases: [{ name: "Tráo hai thanh", alg: "Rw U2 Rw'", when: "Lõi của bước hai tâm cuối" }, { name: "Đưa thanh vào rồi trả về", alg: "Rw U Rw' U2 Rw U Rw'", when: "Tâm trên và tâm trước" }] },
      { t: "Ghép tám cạnh trước, bốn cạnh sau", d: "Tám cạnh đầu: để các tầng giữa lệch và ghép liên tục, cất cạnh xong lên trên hoặc xuống dưới. Bốn cạnh sau: ghép từng cạnh và trả tầng về ngay, rồi dùng bảng hai cạnh cuối.", cases: [{ name: "Ghép ở phía trước phải", alg: L2E[1], when: "Mảnh cần ghép ở trước trái và trước phải", focus: "pair" }] },
      { t: "Đưa ý tưởng Yau sang 5×5", d: "Làm hai tâm đối diện, ghép ba cạnh trắng rồi mới làm bốn tâm còn lại bằng Rw và U. Nhịp giống hệt 4×4, chỉ khác mỗi cạnh có ba mảnh." }] },
  },
  c6: {
    cb: { goal: "Giải 6×6 bằng quy trình của 4×4.", need: [{ p: "c5", s: "co-ban", why: "quen tâm nhiều ô và cạnh nhiều mảnh" }], check: ["Ghép xong một tâm 16 ô.", "Ghép xong một cạnh bốn mảnh."], lessons: [
      { t: "Sáu tâm 4×4 ô", d: "Làm từng thanh 1×4. Thứ tự màu các mặt phải tự nhớ, giống 4×4. Ô sai cuối cùng dùng giao hoán tử.", cases: INFO.find((x) => x.id === "c6")!.steps[0].cases },
      { t: "Mười hai cạnh bốn mảnh", d: "Ghép hai mảnh giữa trước như cạnh 4×4, rồi ghép hai mảnh ngoài vào hai bên.", cases: [{ name: "Ghép mảnh ngoài", alg: "Uw' R U R' F R' F' R Uw", when: "Mảnh ở trước trái và trước phải", focus: "pair" }, { name: "Ghép mảnh trong", alg: "3Uw' R U R' F R' F' R 3Uw", when: "Cùng ý tưởng, xoay ba lớp", focus: "pair" }] },
      { t: "Giải như 3×3", d: "Chỉ xoay lớp ngoài cùng. Gặp chẵn lẻ thì sang chặng Trung cấp." }] },
    tc: { goal: "Tráo đúng ô tâm bất kỳ và sửa mọi kiểu chẵn lẻ.", need: [{ p: "c6", s: "co-ban", why: "đã giải được một lần" }], check: ["Tự viết được giao hoán tử cho một ô bất kỳ.", "Biết cặp mảnh nào đang bị lật."], lessons: [
      { t: "Bốn vị trí ô tâm", think: "Số đứng trước R quyết định cột ở mặt trên. Số đứng trước L quyết định điều gì?", d: "Hai số trong giao hoán tử chọn cột và hàng của ô được tráo. Thử cả bốn rồi tự rút ra quy tắc.", cases: [["2R", "2L"], ["2R", "3L"], ["3R", "2L"], ["3R", "3L"]].map(([a, b]): OCase => ({ name: `Lớp ${a[0]} và lớp ${b[0]}`, alg: swap(a, b), when: "Tráo một ô tâm trên với một ô tâm trước" })) },
      { t: "Chẵn lẻ", d: "Mỗi cặp mảnh có thể bị lật riêng. Nếu cả bốn mảnh bị lật, làm hai công thức nối tiếp.", cases: [{ name: "Lật cặp mảnh ngoài", alg: flip(2), when: "Hai mảnh ngoài ngược màu" }, { name: "Lật cặp mảnh trong", alg: flip(3), when: "Hai mảnh giữa ngược màu" }, { name: "Hai cạnh đối diện bị tráo", alg: "2R2 3R2 U2 2R2 3R2 3Uw2 2R2 3R2 3Uw2 U2", when: "Lộ ra ở bước PLL" }] }] },
    nc: { goal: "Đi đều tay qua cả ván mà không mất dấu.", need: [{ p: "c6", s: "trung-cap", why: "không còn sợ chẵn lẻ" }, { p: "c5", s: "nang-cao", why: "đã ghép cạnh theo nhịp" }], check: ["Tìm được thanh tiếp theo trong lúc đang đưa thanh này vào."], lessons: [
      { t: "Tâm: gom trước, đưa vào sau", d: "Gom sẵn các thanh 1×4 ở những mặt chưa làm rồi mới đưa vào. Giao hoán tử từng ô chỉ dành cho vài ô cuối, vì mỗi lần mất tám lượt." },
      { t: "Cạnh: dùng lại nhịp của 5×5", d: "Tám cạnh đầu để lệch tầng, bốn cạnh sau ghép từng cạnh. Kiểm tra chẵn lẻ ngay ở cạnh cuối, đừng để đến tầng vàng mới phát hiện.", cases: [{ name: "Sửa ngay khi ghép cạnh cuối", alg: flip(3), when: "Hai mảnh giữa ngược so với hai mảnh ngoài" }] }] },
  },
  c7: {
    cb: { goal: "Giải 7×7 bằng quy trình của 5×5.", need: [{ p: "c5", s: "co-ban", why: "tâm cố định, cạnh có mảnh giữa" }, { p: "c6", s: "co-ban", why: "quen số lượng ô lớn" }], check: ["Ghép xong một tâm 25 ô.", "Ghép xong một cạnh năm mảnh."], lessons: [
      { t: "Sáu tâm 5×5 ô", d: "Ô giữa cho biết màu của mặt. Làm lõi 3×3 ô trước, rồi thêm vòng ngoài.", cases: INFO.find((x) => x.id === "c7")!.steps[0].cases },
      { t: "Mười hai cạnh năm mảnh", d: "Lấy mảnh giữa làm chuẩn. Ghép hai mảnh sát bên, rồi hai mảnh ngoài cùng.", cases: [{ name: "Ghép mảnh sát giữa", alg: "3Uw' R U R' F R' F' R 3Uw", when: "Xoay ba lớp", focus: "pair" }, { name: "Ghép mảnh ngoài cùng", alg: "Uw' R U R' F R' F' R Uw", when: "Xoay hai lớp", focus: "pair" }] },
      { t: "Giải như 3×3", d: "Số lớp lẻ nên không gặp ca hai cạnh tráo nhau ở bước PLL." }] },
    tc: { goal: "Tráo được mọi loại ô tâm và sửa chẵn lẻ của từng cặp mảnh.", need: [{ p: "c7", s: "co-ban", why: "đã giải được một lần" }], check: ["Chọn đúng số lớp mà không cần thử.", "Biết cặp mảnh nào đang bị lật."], lessons: [
      { t: "Tám vị trí ô tâm", think: "Tâm 5×5 ô có 24 ô rời. Vì sao tám giao hoán tử là đủ, sau khi được xoay U và F?", d: "Cùng một câu, đổi hai con số. M là lớp chính giữa.", cases: [["2R", "2L"], ["2R", "3L"], ["2R", "M"], ["3R", "2L"], ["3R", "3L"], ["3R", "M"], ["M'", "2L"], ["M'", "3L"]].map(([a, b]): OCase => ({ name: `Lớp ${a[0] === "M" ? "giữa" : a[0]} và lớp ${b[0] === "M" ? "giữa" : b[0]}`, alg: swap(a, b), when: "Tráo một ô tâm trên với một ô tâm trước" })) },
      { t: "Chẵn lẻ của từng cặp mảnh", d: "Cặp mảnh sát giữa và cặp mảnh ngoài cùng bị lật độc lập với nhau.", cases: [{ name: "Lật cặp ngoài cùng", alg: flip(2), when: "Hai mảnh ngoài cùng ngược màu" }, { name: "Lật cặp sát giữa", alg: flip(3), when: "Hai mảnh sát mảnh giữa ngược màu" }] }] },
    nc: { goal: "Giữ nhịp trong một ván rất dài.", need: [{ p: "c7", s: "trung-cap", why: "không còn vướng ô lẻ" }], check: ["Giải trọn một ván mà không mất dấu phần đang làm."], lessons: [
      { t: "Chia ván thành các đoạn", d: "Tâm chiếm phần dài nhất, nên cải thiện tâm trước. Bấm giờ riêng cho tâm, cạnh và chặng 3×3 để biết đoạn nào đang chậm." },
      { t: "Tìm trước một thanh", d: "Khi đưa một thanh vào, mắt tìm thanh kế tiếp. Đây là look-ahead của 3×3 áp dụng cho tâm." }] },
  },
  mega: {
    cb: { goal: "Giải trọn Megaminx bằng các ý tưởng của 3×3.", need: [{ p: "c3", s: "co-ban", why: "cùng cơ chế tâm, cạnh, góc" }], lessons: base("mega"), check: ["Đi được từ sao trắng lên đến mặt cuối.", "Giải thích được vì sao không có ca hai viên tráo nhau."] },
    tc: { goal: "Mặt cuối trong bốn lượt nhìn: lật cạnh, xếp cạnh, xếp góc, lật góc.", need: [{ p: "mega", s: "co-ban", why: "đã đến được mặt cuối" }, { p: "c3", s: "trung-cap", why: "quen chia tầng cuối thành từng lượt" }], check: ["Lật cạnh xong trong một công thức.", "Xếp cạnh xong trong nhiều nhất ba lần Sune."], lessons: [
      { t: "Lật cạnh: ba ca", d: "Hai cạnh kề, hai cạnh cách nhau, hoặc bốn cạnh. Mỗi ca một công thức.", cases: [{ name: "Hai cạnh kề nhau", alg: "F U R U' R' F'", when: "Đặt khối giống hình" }, { name: "Hai cạnh cách nhau", alg: "F R U R' U' F'", when: "Đặt ở phía trước và sau phải" }, { name: "Bốn cạnh", alg: "R U BR U' BR' R' F R U R' U' F'", when: "Đặt khối giống hình" }] },
      { t: "Xếp cạnh: ba ca", think: "Năm cạnh chỉ hoán vị chẵn. Vì sao sau khi được xoay U, còn lại ít ca đến vậy?", d: "Mọi ca đều là Sune hoặc Sune gương, làm một đến ba lần.", cases: [{ name: "Một lần Sune", alg: "R U R' U R U2' R'", when: "Hai cạnh đúng ở phía trước và bên trái" }, { name: "Sune gương rồi Sune", alg: "L' U' L U' L' U2 L R U R' U R U2' R'", when: "Đặt khối giống hình" }, { name: "Ba lần", alg: "R U R' U R U2' R' L' U' L U' L' U2 L R U R' U R U2' R'", when: "Đặt khối giống hình" }] },
      { t: "Xếp góc", d: "Hai chiều của cùng một giao hoán tử. Ca khó hơn thì nối hai hoặc ba lần, mỗi lần nhắm đưa thêm góc về đúng chỗ.", cases: [{ name: "Ba góc, chiều một", alg: "U R U' BL' U R' U' BL", when: "Hai góc phía trước đứng yên" }, { name: "Ba góc, chiều kia", alg: "U' F' U BL U' F U BL'", when: "Đặt khối giống hình" }] },
      { t: "Lật góc theo cặp", d: "Tìm hai góc xoay ngược chiều nhau và xử lý cùng lúc. Ba góc xoay cùng chiều cũng hợp lệ vì tổng chia hết cho 3.", cases: [{ name: "Hai góc kề", alg: `${rep(DR, 2)} U ${rep(DR, 4)} U'`, when: "Hai góc ở bên phải" }, { name: "Hai góc kề, chiều kia", alg: `${rep(DR, 4)} U ${rep(DR, 2)} U'`, when: "Hai góc ở bên phải" }, { name: "Hai góc cách nhau", alg: `${rep(DR, 2)} U2 ${rep(DR, 4)} U2'`, when: "Cách nhau một góc" }] }] },
    nc: { goal: "Ghép cặp góc và cạnh như F2L, đi qua các tầng giữa không dừng.", need: [{ p: "mega", s: "trung-cap", why: "mặt cuối đã gọn" }, { p: "c3", s: "nang-cao", why: "đã hiểu F2L" }], check: ["Ghép cặp mà không cần tra bảng.", "Không xoay cả khối khi tìm cặp tiếp theo."], lessons: [
      { t: "Các tầng giữa", d: "Sau sao trắng, đi vòng quanh khối và luôn chọn cặp dễ nhất đang thấy. Phần lớn thời gian của ván nằm ở đây, nên tìm viên nhanh quan trọng hơn thuộc công thức." },
      { t: "47 ca ghép cặp", d: "Giống 41 ca F2L của 3×3, thêm sáu ca vì tầng trên có năm vị trí. Tất cả chỉ dùng R, U, F.", lib: { k: "MF2L", f: [["side", "Trắng nhìn ngang"], ["up", "Trắng ngửa lên"], ["edge", "Cạnh trong rãnh"], ["corner", "Góc trong rãnh"], ["slot", "Cả hai trong rãnh"]] } }] },
  },
};
export const lvKey = (s: StageId) => (s === "co-ban" ? "cb" : s === "trung-cap" ? "tc" : s === "nang-cao" ? "nc" : null);
