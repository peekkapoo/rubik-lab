import { getPuzzle, type Puzzle } from "./twisty";
export type OCase = { name: string; alg: string; when: string; focus?: "pair"; cols?: string };
export type OStep = { t: string; d: string; cases: OCase[] };
export type Info = { id: string; name: string; tag: string; digits: number; count: string; worst?: string; mech: string; same: string; diff: string; scr: number; steps: OStep[] };
const rep = (a: string, n: number) => Array(n).fill(a).join(" ");
const S = "R U' R' F", DR = "R' DR' R DR", OP = "Rw U2 x Rw U2 Rw U2 Rw' U2 Lw U2 Rw' U2 Rw U2 Rw' U2 Rw'";
const PAIR = "Uw' R U R' F R' F' R Uw";

export const INFO: Info[] = [
  { id: "c2", name: "2×2", tag: "Chỉ có góc", digits: 7, count: "3.674.160", worst: "Mọi trạng thái giải được trong tối đa 11 lượt.", scr: 9,
    mech: "2×2 chỉ có 8 viên góc, không có tâm và không có cạnh. Vì không có tâm, không mặt nào có màu cố định: bạn tự chọn một góc làm mốc.",
    same: "Mọi công thức chỉ động đến góc của 3×3 đều dùng được: bước 2, 6 và 7 ở chương Cơ bản là đủ để giải xong.",
    diff: "Không có cạnh nên không còn ràng buộc chẵn lẻ giữa góc và cạnh. Vì vậy 2×2 có thể chỉ còn hai góc cần đổi chỗ, điều không thể thấy trên 3×3.",
    steps: [
      { t: "Làm xong một mặt trắng", d: "Cách Ortega: chỉ cần mặt trắng cùng màu, chưa cần khớp hông. Đặt mặt trắng xuống đáy.", cases: [{ name: "Đưa một góc vào", alg: "R U R' U'", when: "Góc ở phía trước bên phải, ô trắng nhìn sang phải" }] },
      { t: "Làm vàng mặt trên", d: "Bảy ca, đúng bằng bảy ca Chữ thập trong OLL của 3×3.", cases: [
        { name: "Sune", alg: "R U R' U R U2 R'", when: "Một ô vàng ngửa, đặt ở phía trước bên trái" }, { name: "Anti-Sune", alg: "R U2 R' U' R U' R'", when: "Một ô vàng ngửa, đặt ở phía sau bên phải" },
        { name: "Chữ T", alg: "R U R' U' R' F R F'", when: "Hai ô vàng ngửa, đặt ở bên phải" }, { name: "Đèn pha", alg: "R2 D R' U2 R D' R' U2 R'", when: "Hai ô vàng ngửa, đặt ở phía sau" },
        { name: "Chéo", alg: "F R' F' R U R U' R'", when: "Hai ô vàng chéo nhau: trước phải và sau trái" }, { name: "H", alg: "R U2 R' U' R U R' U' R U' R'", when: "Không ô nào ngửa, vàng thành cặp ở hai mặt đối diện" }, { name: "Pi", alg: "R U2 R2 U' R2 U' R2 U2 R", when: "Không ô nào ngửa, chỉ một mặt bên có cặp vàng" }] },
      { t: "Đưa hai tầng về đúng chỗ", d: "Tìm “thanh”: hai ô cùng màu cạnh nhau ở hông. Số thanh ở mỗi tầng cho biết ca nào.", cases: [
        { name: "Hai tầng đều có một thanh", alg: "R2 U' R2 U2 F2 U' R2", when: "Đặt cả hai thanh ở phía sau" }, { name: "Không tầng nào có thanh", alg: "R2 F2 R2", when: "Tư thế bất kỳ" }, { name: "Chỉ tầng trên có một thanh", alg: "R U' R F2 R' U R'", when: "Đặt thanh ở phía trước" },
        { name: "Tầng dưới xong, trên có một thanh", alg: "R U R' U' R' F R2 U' R' U' R U R' F'", when: "Đặt thanh ở bên trái" }, { name: "Tầng dưới xong, trên không có thanh", alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'", when: "Tư thế bất kỳ" }] }] },
  { id: "c4", name: "4×4", tag: "Tâm di động", digits: 46, count: "khoảng 7,4 × 10⁴⁵", scr: 40,
    mech: "Mỗi mặt có 4 viên tâm rời, mỗi cạnh tách thành 2 nửa. Không viên nào gắn cố định vào trục, nên tâm cũng bị xáo.",
    same: "Ghép tâm và ghép cạnh xong thì khối trở thành một khối 3×3. Từ đó giải y như bạn đã biết. Đây là liên hợp ở quy mô lớn: đưa bài lạ về bài quen.",
    diff: "Hai tình huống lạ có thể xuất hiện ở cuối: một cạnh bị lật, hoặc chỉ hai cạnh cần đổi chỗ. Trên 3×3 cả hai đều bị luật chẵn lẻ cấm. Ở đây chúng xảy ra được vì các nửa cạnh giống màu nhau nên bạn không thấy chúng đã bị tráo.",
    steps: [
      { t: "Ghép sáu tâm", d: "Làm trắng, vàng đối diện nhau, rồi bốn mặt còn lại đúng thứ tự: xanh lá, cam, xanh dương, đỏ khi vàng ở trên. Khi chỉ còn một ô sai ở hai mặt kề nhau, dùng giao hoán tử dưới đây.", cases: [{ name: "Tráo một ô tâm trên và trước", alg: "2R U 2L' U' 2R' U 2L U'", when: "Ô sai ở mặt trên: trước phải. Ở mặt trước: dưới phải" }] },
      { t: "Ghép mười hai cạnh", d: "Đặt hai nửa cùng màu ở cạnh trước trái và trước phải, chéo tầng nhau. Các cạnh ở tầng trên có đổi chỗ, nhưng cạnh nào đã ghép thì không bị tách ra.", cases: [{ name: "Ghép hai nửa cạnh", alg: PAIR, when: "Hai nửa ở trước trái và trước phải", focus: "pair" }] },
      { t: "Giải như 3×3, xử lý chẵn lẻ", d: "Chỉ xoay lớp ngoài cùng. Nếu gặp tình huống mà 3×3 không thể có, dùng một trong hai công thức.", cases: [{ name: "Một cạnh bị lật (OLL parity)", alg: OP, when: "Cạnh bị lật ở phía trước" }, { name: "Hai cạnh đối diện bị tráo (PLL parity)", alg: "2R2 U2 2R2 Uw2 2R2 Uw2 U2", when: "Hai cạnh ở phía trước và phía sau" }] }] },
  { id: "c5", name: "5×5", tag: "Tâm cố định trở lại", digits: 75, count: "khoảng 2,8 × 10⁷⁴", scr: 60,
    mech: "Vì số lớp là lẻ, giữa mỗi mặt lại có một viên tâm gắn vào trục, xung quanh là 8 viên tâm rời. Mỗi cạnh gồm 3 mảnh.",
    same: "Vẫn là thu gọn về 3×3: ghép tâm, ghép cạnh, giải.", diff: "Màu mỗi mặt đã được viên giữa quyết định nên không sợ ghép tâm sai thứ tự. Chỉ còn một kiểu chẵn lẻ, xuất hiện khi ghép cặp cạnh cuối cùng.",
    steps: [
      { t: "Ghép tâm 3×3 ô", d: "Làm từng thanh 1×3 rồi đưa vào mặt. Ô góc của tâm và ô cạnh của tâm là hai loại khác nhau, không đổi chỗ cho nhau được.", cases: [{ name: "Tráo một ô tâm trên và trước", alg: "2R U 2L' U' 2R' U 2L U'", when: "Ô sai ở mặt trên: trước phải. Ở mặt trước: dưới phải" }] },
      { t: "Ghép cạnh ba mảnh", d: "Lấy mảnh giữa làm chuẩn, tìm hai mảnh hông cùng màu ghép vào hai bên. Cách ghép giống 4×4.", cases: [{ name: "Ghép mảnh cạnh", alg: PAIR, when: "Mảnh cần ghép ở trước trái và trước phải", focus: "pair" }] },
      { t: "Chẵn lẻ của cạnh cuối", d: "Cạnh cuối cùng có mảnh giữa ngược so với hai mảnh hông.", cases: [{ name: "Lật hai mảnh hông", alg: OP.replace("Rw' U2 Lw", "3Rw' U2 Lw"), when: "Cạnh đó ở phía trên trước" }] }] },
  { id: "c6", name: "6×6", tag: "4×4 phóng to", digits: 117, count: "khoảng 1,6 × 10¹¹⁶", scr: 80,
    mech: "16 viên tâm rời mỗi mặt, 4 mảnh mỗi cạnh, không có gì cố định.", same: "Cùng quy trình với 4×4. Nếu bạn giải được 4×4, thứ duy nhất cần thêm là kiên nhẫn.", diff: "Chẵn lẻ có thể xảy ra riêng ở từng cặp mảnh, nên bạn có thể gặp nhiều lần trong một ván.",
    steps: [{ t: "Tâm, cạnh, rồi 3×3", d: "Giao hoán tử cho tâm vẫn dùng được, chỉ thay số lớp: 3R là lớp thứ ba tính từ mặt phải.", cases: [{ name: "Tráo ô tâm trong cùng", alg: "3R U 3L' U' 3R' U 3L U'", when: "Ô gần tâm mặt nhất" }, { name: "Tráo ô tâm ngoài cùng", alg: "2R U 2L' U' 2R' U 2L U'", when: "Cùng ý tưởng, đổi 3 thành 2" }] }] },
  { id: "c7", name: "7×7", tag: "5×5 phóng to", digits: 161, count: "khoảng 2,0 × 10¹⁶⁰", scr: 100,
    mech: "Viên giữa mỗi mặt cố định, quanh nó là 24 viên tâm rời. Mỗi cạnh có 5 mảnh.", same: "Cùng quy trình với 5×5. Không có ý tưởng mới nào.", diff: "Phần lớn thời gian là ghép tâm. Người chơi giỏi nhìn trước nhiều ô cùng lúc thay vì làm từng ô.",
    steps: [{ t: "Một ý tưởng cho mọi kích thước", d: "Đổi số lớp, giao hoán tử vẫn chỉ tráo đúng một ô ở mỗi mặt. Đây là lợi thế của hiểu so với thuộc.", cases: [{ name: "Lớp thứ hai", alg: "2R U 2L' U' 2R' U 2L U'", when: "Ô góc ngoài của tâm" }, { name: "Lớp thứ ba", alg: "3R U 3L' U' 3R' U 3L U'", when: "Ô góc trong của tâm" }] }] },
  { id: "pyra", name: "Pyraminx", tag: "Tứ diện", digits: 8, count: "75.582.720", worst: "Bỏ qua bốn đỉnh thì còn 933.120 trạng thái, giải được trong tối đa 11 lượt.", scr: 9,
    mech: "Bốn trục đi qua bốn đỉnh, mỗi lượt xoay 120°. Có 4 đỉnh nhỏ chỉ xoay tại chỗ, 4 viên trục ngay dưới đỉnh, và 6 cạnh. Chỉ 6 cạnh thật sự đổi chỗ.",
    same: "Vẫn là chèn cạnh mà không phá phần đã xong, và vẫn là giao hoán tử ở bước cuối.", diff: "Mỗi lượt có chu kỳ 3 thay vì 4: R R bằng R'. Ký hiệu: U trên, L trái, R phải, B sau. Chữ thường là xoay riêng đỉnh nhỏ.",
    steps: [
      { t: "Đỉnh và viên trục", d: "Xoay bốn đỉnh nhỏ cho khớp viên ngay dưới nó. Rồi xoay bốn lớp lớn để ba viên trục trên mỗi mặt cùng màu. Không cần công thức.", cases: [] },
      { t: "Ba cạnh của tầng đáy", d: "Tìm cạnh thuộc tầng đáy đang ở phía trên, xoay U để đưa nó ra mặt trước. Nếu đưa vào mà bị ngược màu, lấy ra và đưa vào từ phía bên kia.", cases: [{ name: "Đưa xuống từ bên phải", alg: "R' L R L'", when: "Cạnh đang ở trên bên phải" }, { name: "Đưa xuống từ bên trái", alg: "L R' L' R", when: "Cạnh đang ở trên bên trái" }] },
      { t: "Ba cạnh cuối quanh đỉnh", d: "Chỉ còn ba kiểu: hoán vị theo một chiều, theo chiều kia, hoặc hai cạnh bị lật. Nếu vừa sai chỗ vừa bị lật, làm hai công thức nối tiếp.", cases: [{ name: "Hoán vị ba cạnh, chiều một", alg: "R' U' R U' R' U' R", when: "Tư thế bất kỳ" }, { name: "Hoán vị ba cạnh, chiều kia", alg: "R' U R U R' U R", when: "Tư thế bất kỳ" }, { name: "Lật hai cạnh", alg: "R' L R L' U L' U' L", when: "Hai cạnh bị lật ở mặt trước" }] }] },
  { id: "skewb", name: "Skewb", tag: "Cắt chéo qua tâm", digits: 7, count: "3.149.280", worst: "Mọi trạng thái giải được trong tối đa 11 lượt.", scr: 9,
    mech: "Bốn mặt phẳng cắt đều đi qua tâm khối, nên mỗi lượt xoay đúng một nửa khối quanh một góc, 120°. Có 8 góc và 6 tâm vuông.",
    same: "Ý tưởng làm tầng đáy trước rồi giữ nó khi xử lý phần trên. Công thức chính cũng có dạng làm rồi hoàn tác.", diff: "Tâm di chuyển thật sự, không dùng để nhận màu mặt được. Ký hiệu theo góc: R là góc dưới sau phải, U là trên sau trái, L là dưới trước trái, F là góc trên gần bạn nhất, B là dưới sau trái.",
    steps: [
      { t: "Tầng đáy", d: "Ghép tâm trắng với bốn góc trắng sao cho màu hông các góc khớp nhau. Ít viên nên tự tìm được bằng cách thử và hoàn tác. Đặt tầng này xuống đáy.", cases: [] },
      { t: "Bốn góc trên", d: "Chỉ một công thức cho tất cả. Nhìn bốn ô vàng của các góc trên.", cases: [{ name: "Hai ô vàng cùng ở một mặt bên", alg: S, when: "Đặt mặt đó ở bên trái" }, { name: "Hai ô vàng đã ngửa lên", alg: `${S} y' ${S}`, when: "Hai ô vàng còn lại ở phía trước và bên phải" }] },
      { t: "Các tâm", d: "Vẫn công thức đó, lặp lại ở các góc cầm khác nhau. Chọn ca gần giống nhất, làm rồi nhìn lại: nếu chọn đúng thì không quá ba vòng.", cases: [{ name: "Ba tâm: trên, trước, sau", alg: `${S} y2 ${S}`, when: "Tâm trái và phải đã đúng" }, { name: "Hai cặp tâm tráo nhau", alg: rep(S, 3), when: "Trên với trước, trái với phải" }, { name: "Ba tâm: trên, trước, trái", alg: `${S} y ${S} y ${S} y ${S}`, when: "Tâm phải và sau đã đúng" }, { name: "Ba tâm: trên, trước, phải", alg: `${S} y' ${S} y' ${S} y' ${S}`, when: "Tâm trái và sau đã đúng" }] }] },
  { id: "mega", name: "Megaminx", tag: "Khối 12 mặt", digits: 69, count: "khoảng 1,0 × 10⁶⁸", scr: 45,
    mech: "12 mặt ngũ giác, 12 tâm cố định, 20 góc và 30 cạnh. Cơ chế giống hệt 3×3: tâm gắn vào trục, cạnh và góc trượt quanh.",
    same: "Phần lớn ván giải là đưa góc và cạnh vào như F2L. Các công thức chỉ dùng hai mặt kề nhau vẫn chạy.", diff: "Mỗi lượt là 72° nên lặp 5 lần mới về như cũ. Mọi lượt đều là hoán vị chẵn, nên không bao giờ gặp ca chỉ có hai viên tráo nhau. L và R không kề nhau, vì vậy công thức dùng cả hai như ở bước 6 của 3×3 không còn tác dụng.",
    steps: [
      { t: "Sao trắng và các tầng dưới", d: "Làm ngôi sao trắng 5 cạnh, chèn 5 góc, rồi chèn cạnh như bước 3 của 3×3. Đi dần lên đến khi chỉ còn mặt trên.", cases: [{ name: "Chèn một cạnh sang phải", alg: "U R U' R' U' F' U F", when: "Cạnh ở phía trên trước, khớp màu mặt trước" }] },
      { t: "Ngôi sao mặt trên", d: "Lật các cạnh để màu mặt trên ngửa lên. Số cạnh bị lật luôn chẵn: 2 hoặc 4. Nếu là 4, làm một lần rồi nhìn lại.", cases: [{ name: "Hai cạnh lật không kề nhau", alg: "F R U R' U' F'", when: "Đặt chúng ở phía trước và sau phải" }, { name: "Hai cạnh lật kề nhau", alg: rep("F R U R' U' F'", 2), when: "Đặt chúng ở phía trước và bên phải" }] },
      { t: "Đưa năm cạnh về đúng chỗ", d: "Công thức hoán vị ba cạnh, giữ cạnh phía trước và bên trái. Lặp lại đến khi mọi cạnh khớp.", cases: [{ name: "Hoán vị ba cạnh", alg: "R U R' U R U2' R'", when: "Hai cạnh đúng ở phía trước và bên trái" }] },
      { t: "Đưa năm góc về đúng chỗ", d: "Cùng dạng giao hoán tử với bước 6 của 3×3, nhưng thay L bằng BL.", cases: [{ name: "Hoán vị ba góc phía sau", alg: "U R U' BL' U R' U' BL", when: "Hai góc phía trước đứng yên" }] },
      { t: "Lật góc", d: "Giống bước 7 của 3×3: lặp đến khi góc ngửa đúng, rồi chỉ xoay U để đưa góc tiếp theo vào.", cases: [{ name: "Lật hai góc", alg: `${rep(DR, 2)} U ${rep(DR, 4)} U'`, when: "Hai góc sai kề nhau ở bên phải" }] }] },
];
export const infoOf = (id: string) => INFO.find((x) => x.id === id)!;
export const puzzleOf = (id: string): Puzzle => getPuzzle(id);
