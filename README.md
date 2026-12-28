<img src="src/favicon.svg" width="72" alt="Logo Rubic Lab: khối có lớp trên là cái đầu đang mỉm cười">

# Rubic Lab

*Plot twist: You solve it*  
From beginner to professional

Trang học giải Rubik bằng tiếng Việt cho chín loại khối: 3×3, 2×2, 4×4, 5×5, 6×6, 7×7, Pyraminx, Skewb và Megaminx. Một khối 3D luôn hiện cạnh bài học: kéo để xoay, hoặc bấm một công thức để xem nó chạy từng lượt.

Mở trang: https://peekkapoo.github.io/rubik-lab/

## Cấu trúc khóa học

Mỗi khối đi qua cùng sáu chặng:

1. **Hiểu khối**: các loại viên, cái gì cố định, cái gì di chuyển
2. **Ký hiệu**: đọc và viết một lượt xoay
3. **Cơ bản**: giải trọn khối bằng ít công thức nhất
4. **Trung cấp**: gộp bước, ít lần dừng lại nhìn hơn
5. **Nâng cao**: nhận ra mẫu, đi đường ngắn
6. **Luyện tập**: bấm giờ, nhớ lại công thức, tự giải

Trang **Lộ trình** cho biết nên học khối nào trước và bạn đã đi đến đâu. Trang **Tư duy** gồm các ý tưởng dùng chung: chia nhỏ, liên hợp, giao hoán tử, chu kỳ và bất biến.

Tiến độ và thời gian giải lưu trong trình duyệt của người học, không gửi đi đâu.

## Chạy trên máy

Cần Node.js 20 trở lên.

```bash
npm install
npm run build   # đóng gói vào docs/
npm start       # mở trang trên máy
npm test        # chạy mọi công thức trên bộ mô phỏng
```

## Mã nguồn

| Tệp | Nội dung |
|---|---|
| `src/levels.ts`, `src/others.ts`, `src/steps.ts` | Giáo trình: mục tiêu, bài học, công thức |
| `src/cases.ts`, `src/f2l.ts`, `src/libs.ts` | Thư viện các ca (OLL, PLL, F2L, CLL, L4E...) |
| `src/twisty.ts` | Bộ mô phỏng chung: cắt khối đa diện bằng mặt phẳng |
| `src/engine.ts` | Bộ mô phỏng 3×3 và các đại lượng bất biến |
| `src/scene.ts`, `src/pscene.ts` | Vẽ 3D trên canvas |
| `src/course.tsx`, `src/chapters.tsx`, `src/app.tsx` | Giao diện |
| `docs/` | Bản đóng gói, dùng cho GitHub Pages |

Sửa nội dung xong, chạy `npm test` rồi `npm run build` và commit cả thư mục `docs/`.

## Ghi công

Component và chuyển động lấy từ bản miễn phí của [Knowns UI](https://knowns-ui.com/), giấy phép MIT, © 2026 Knowns Lab. Mã nguồn và giấy phép nằm trong `vendor/knowns-ui/`.
