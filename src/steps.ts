import { kind, type Sticker } from "./engine";
export const cen = (s: Sticker) => kind(s.hp) === 1;
const edge = (s: Sticker) => kind(s.hp) === 2;
const crossDown = (s: Sticker) => cen(s) || (edge(s) && s.hp[1] === -1);
const layer1 = (s: Sticker) => cen(s) || s.hp[1] === -1;
export const f2l = (s: Sticker) => cen(s) || s.hp[1] < 1;
const yEdges = (s: Sticker) => f2l(s) || (edge(s) && s.c === "Y");
const upEdges = (s: Sticker) => f2l(s) || edge(s);
const S = "R U R' U'", X = "F R U R' U' F'", T = "R' D' R D";
const rep = (a: string, n: number) => Array(n).fill(a).join(" ");

export type Case = { name: string; alg: string; when: string };
export type Step = { id: string; title: string; goal: string; think: string; how: string[]; cases: Case[]; why: string; trap: string; focus?: (s: Sticker) => boolean };
export const STEPS: Step[] = [
  { id: "b1", title: "Chữ thập trắng", goal: "Bốn cạnh trắng nằm ở đáy, màu bên hông khớp với tâm của từng mặt.",
    think: "Tâm không bao giờ đổi chỗ. Vậy cạnh trắng–xanh lá chỉ có thể nằm đúng ở đâu?",
    how: ["Cầm tâm vàng ở trên, tâm trắng ở dưới.", "Đưa một cạnh trắng lên tầng trên, xoay U để nó đứng trên tâm cùng màu với màu còn lại của nó, rồi quay mặt đó về phía bạn.", "Nếu ô trắng ngửa lên trên, làm F2. Nếu ô trắng nhìn ra trước, dùng công thức thứ hai.", "Lặp lại cho đủ bốn cạnh."],
    cases: [{ name: "Ô trắng ngửa lên trên", alg: "F2", when: "Màu bên hông đã khớp tâm trước" }, { name: "Ô trắng nhìn ra trước", alg: "U' R' F R", when: "Màu ở mặt trên là màu của tâm trước" }],
    why: "Bạn chỉ di chuyển một cạnh mỗi lần. Ở công thức thứ hai, lượt R' tạm đẩy một cạnh trắng khác ra và lượt R cuối cùng trả nó về chỗ cũ.",
    trap: "Có đủ bốn ô trắng ở đáy vẫn chưa xong. Màu bên hông cũng phải khớp với tâm.", focus: crossDown },
  { id: "b2", title: "Bốn góc trắng", goal: "Hoàn thành tầng dưới cùng.",
    think: "Bạn cần đưa một góc xuống mà không làm hỏng chữ thập. Có thể nhấc lớp phải lên, xếp góc vào rồi hạ xuống không?",
    how: ["Tìm góc có ô trắng ở tầng trên, xoay U để đưa nó lên ngay trên vị trí cần vào.", "Cầm khối sao cho góc đó ở phía trước bên phải.", "Lặp lại R U R' U' đến khi góc vào đúng chỗ và ô trắng úp xuống."],
    cases: [{ name: "Trắng nhìn sang phải", alg: S, when: "Lặp 1 lần" }, { name: "Trắng ngửa lên trên", alg: rep(S, 3), when: "Lặp 3 lần" }, { name: "Trắng nhìn ra trước", alg: rep(S, 5), when: "Lặp 5 lần" }],
    why: "R U R' U' có chu kỳ 6: làm sáu lần thì khối trở về như cũ. Mỗi hai lần lặp, góc này về cùng một chỗ nhưng đã xoay thêm một phần ba vòng.",
    trap: "Góc trắng kẹt sai chỗ ở tầng dưới: làm công thức một lần để đẩy nó lên, rồi xử lý như bình thường.", focus: layer1 },
  { id: "b3", title: "Bốn cạnh tầng giữa", goal: "Hoàn thành hai tầng dưới.",
    think: "Bốn cạnh cần tìm đều không có màu vàng. Vì sao điều đó đủ để nhận ra chúng?",
    how: ["Tìm một cạnh ở tầng trên không có màu vàng.", "Xoay U cho màu bên hông trùng với tâm mặt trước.", "Nhìn màu ở mặt trên của cạnh: nó trùng với tâm bên phải hay bên trái thì đưa sang bên đó."],
    cases: [{ name: "Đưa sang phải", alg: "U R U' R' U' F' U F", when: "Màu mặt trên trùng tâm phải" }, { name: "Đưa sang trái", alg: "U' L' U L U F U' F'", when: "Màu mặt trên trùng tâm trái" }],
    why: "Nửa đầu lấy góc trắng ra và ghép nó với cạnh thành một cặp. Nửa sau đưa cả cặp trở lại. Đây chính là ý tưởng của F2L ở phần nâng cao.",
    trap: "Tầng trên không còn cạnh nào phù hợp nhưng tầng giữa vẫn sai: dùng một trong hai công thức để đẩy cạnh sai ra.", focus: f2l },
  { id: "b4", title: "Chữ thập vàng", goal: "Bốn cạnh vàng cùng ngửa lên. Chưa cần khớp màu bên hông.",
    think: "Bạn luôn thấy 0, 2 hoặc 4 cạnh vàng ngửa lên, không bao giờ là 1 hay 3. Luật nào ở phần Cơ chế giải thích điều này?",
    how: ["Chỉ nhìn bốn cạnh ở mặt trên, bỏ qua các góc.", "Xoay U để đặt hình đúng tư thế.", "Làm công thức theo bảng bên dưới."],
    cases: [{ name: "Thanh ngang", alg: X, when: "Đặt thanh nằm ngang" }, { name: "Chữ L", alg: rep(X, 2), when: "Đặt hai cạnh vàng ở phía sau và bên trái" }, { name: "Chỉ có tâm vàng", alg: `${X} U2 ${rep(X, 2)}`, when: "Làm một lần sẽ ra chữ L" }],
    why: "Công thức có dạng F (R U R' U') F'. Lượt F đưa tầng trên vào chỗ mà bạn đã biết cách tác động, lượt F' đưa mọi thứ về.",
    trap: "Thấy 1 hoặc 3 cạnh vàng nghĩa là có một viên cạnh bị lắp ngược. Bạn phải tháo ra lắp lại.", focus: yEdges },
  { id: "b5", title: "Khớp cạnh vàng", goal: "Màu bên hông của bốn cạnh vàng khớp với bốn tâm.",
    think: "Chỉ xoay U, bạn luôn làm khớp được ít nhất hai cạnh. Hãy thử tự kiểm tra.",
    how: ["Xoay U đến khi có hai cạnh khớp với tâm.", "Nếu hai cạnh đó kề nhau, đặt chúng ở phía sau và bên phải rồi làm công thức.", "Nếu chúng đối diện nhau, làm công thức một lần ở tư thế bất kỳ rồi tìm lại."],
    cases: [{ name: "Đổi cạnh trước và cạnh trái", alg: "R U R' U R U2 R' U", when: "Hai cạnh đúng ở phía sau và bên phải" }],
    why: "Công thức gốc R U R' U R U2 R' chỉ hoán vị vòng ba cạnh. Thêm một lượt U, kết quả thành đổi chỗ hai cạnh kề nhau.",
    trap: "Quên lượt U cuối cùng nên tưởng là làm sai.", focus: upEdges },
  { id: "b6", title: "Đưa góc vàng về đúng chỗ", goal: "Mỗi góc nằm đúng vị trí, dù ô vàng còn bị xoay lệch.",
    think: "Một góc đúng chỗ khi ba màu của nó là ba màu của ba tâm xung quanh, bất kể đang xoay hướng nào.",
    how: ["Tìm một góc đã đúng chỗ, đặt nó ở phía trước bên phải.", "Làm công thức. Nếu ba góc còn lại chưa đúng, làm thêm một lần.", "Nếu chưa có góc nào đúng, làm một lần ở tư thế bất kỳ rồi tìm lại."],
    cases: [{ name: "Hoán vị ba góc", alg: "U R U' L' U R' U' L", when: "Góc đúng ở phía trước bên phải" }],
    why: "Đây là một giao hoán tử: A = U R U' và B = L'. Làm A, B rồi đảo A, đảo B thì gần như mọi thứ triệt tiêu, chỉ còn ba góc đổi chỗ.",
    trap: "Nhầm góc đúng chỗ với góc đã lật đúng. Ở bước này chỉ xét vị trí." },
  { id: "b7", title: "Lật góc vàng", goal: "Giải xong khối.",
    think: "Tổng độ xoay của các góc luôn chia hết cho 3. Vậy có thể chỉ còn đúng một góc bị lật không?",
    how: ["Đặt một góc sai ở phía trước bên phải.", "Lặp R' D' R D đến khi ô vàng ngửa lên, 2 hoặc 4 lần.", "Giữ nguyên khối, chỉ xoay U để đưa góc sai tiếp theo vào vị trí đó rồi lặp lại.", "Khi góc cuối xong, xoay U cho khớp màu."],
    cases: [{ name: "Lật hai góc", alg: `${rep(T, 2)} U ${rep(T, 4)} U'`, when: "Hai góc sai kề nhau" }],
    why: "R' D' R D cũng có chu kỳ 6. Tổng số lần lặp ở bước này luôn là bội của 6, nên hai tầng dưới tự về chỗ cũ khi góc cuối xong.",
    trap: "Thấy tầng dưới rối nên dừng lại hoặc xoay cả khối. Hãy làm trọn cả bốn lượt R' D' R D mỗi lần." },
];

export const TWO_OLL: Case[] = [
  { name: "Thanh ngang", alg: "F R U R' U' F'", when: "Đặt thanh nằm ngang" },
  { name: "Chữ L", alg: "f R U R' U' f'", when: "Hai cạnh vàng ở phía trước và bên phải" },
  { name: "Chỉ có tâm", alg: "F R U R' U' F' f R U R' U' f'", when: "Tư thế bất kỳ" },
];
export const TWO_OLL_IDS = [27, 26, 21, 22, 23, 24, 25];
export const OLL_NAMES: Record<number, string> = { 21: "H", 22: "Pi", 23: "Đèn pha", 24: "Chữ T", 25: "Nơ", 26: "Anti-Sune", 27: "Sune", 45: "T", 33: "T dài", 44: "P", 43: "P ngược", 57: "H cạnh", 28: "Góc xong", 37: "Cá", 35: "Cá lớn", 20: "X" };
