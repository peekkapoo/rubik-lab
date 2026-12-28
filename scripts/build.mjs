// Đóng gói trang vào docs/ (GitHub Pages phục vụ thư mục này).
import esbuild from "esbuild"; import fs from "fs"; import { createHash } from "crypto"; import path from "path"; import { execFileSync } from "child_process"; import { fileURLToPath } from "url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), KUI = path.join(ROOT, "vendor/knowns-ui"), OUT = path.join(ROOT, "docs");
process.chdir(ROOT);
// QuestionCard gốc chỉ có tiếng Anh: dịch các chuỗi hiển thị khi build.
const VI = [['Pick one', 'Chọn một'], ['"Correct"', '"Chính xác"'], ['"Not quite"', '"Chưa đúng"'], ["`Question ${number}`", "`Câu ${number}`"], [': "Question"}', ': "Câu hỏi"}'], ['"Your answer, correct"', '"Câu trả lời của bạn, đúng"'], ['"Correct answer, not picked"', '"Đáp án đúng, bạn chưa chọn"'], ['"Your answer, wrong"', '"Câu trả lời của bạn, sai"'], ['"The right answer is"', '"Đáp án đúng là"'], ['"Right answer: "', '"Đáp án đúng: "'], ["`Press ${choices.length > 1 ? `1 to ${Math.min(choices.length, 9)}` : \"1\"}, then Enter`", "`Bấm ${choices.length > 1 ? `1 đến ${Math.min(choices.length, 9)}` : \"1\"}, rồi Enter`"]];
const plugin = { name: "knowns-ui", setup(b) {
  b.onResolve({ filter: /^@\/registry/ }, (a) => { const p = path.join(KUI, a.path.slice(2)); return { path: [".tsx", ".ts", "/index.ts"].map((e) => p + e).find(fs.existsSync) }; });
  b.onLoad({ filter: /question-card\.tsx$/ }, (a) => { let t = fs.readFileSync(a.path, "utf8"); for (const [x, y] of VI) { if (!t.includes(x)) console.warn("không thấy chuỗi", x); t = t.replaceAll(x, y); } return { contents: t, loader: "tsx" }; });
} };
fs.mkdirSync(OUT, { recursive: true });
const lic = fs.readFileSync(path.join(KUI, "LICENSE"), "utf8").split("---")[0].trim();
const r = await esbuild.build({ entryPoints: ["src/app.tsx"], bundle: true, outfile: "docs/app.js", format: "iife", jsx: "automatic", minifySyntax: true, charset: "utf8", define: { "process.env.NODE_ENV": '"production"' }, plugins: [plugin], metafile: true, target: "es2022", banner: { js: "/* Trang học Rubik. Gói kèm React (MIT) và các component Knowns UI, giấy phép:\n" + lic + "\n*/" }, logLevel: "warning" });
const src = Object.keys(r.metafile.inputs).map((f) => path.resolve(f)).filter((f) => !f.includes("node_modules"));
const css = (o) => Object.entries(o).map(([k, v]) => (typeof v === "string" ? `${k}:${v};` : `${k}{${css(v)}}`)).join("\n");
const tmp = "src/.build.css";
fs.writeFileSync(tmp, fs.readFileSync("src/style.css", "utf8").replace("/*SOURCES*/", src.map((f) => `@source "${f.replaceAll("\\", "/")}";`).join("\n")) + "\n" + css(JSON.parse(fs.readFileSync(path.join(KUI, "core-css.json"), "utf8"))));
execFileSync(process.execPath, [path.join(ROOT, "node_modules/@tailwindcss/cli/dist/index.mjs"), "-i", tmp, "-o", "docs/style.css"], { stdio: ["ignore", "ignore", "inherit"] });
fs.rmSync(tmp); for (const f of ["index.html", "favicon.svg", "apple-touch-icon.png", "og.png"]) fs.copyFileSync("src/" + f, "docs/" + f); fs.writeFileSync("docs/.nojekyll", "");
// Gắn mã nội dung vào tên file để trình duyệt không dùng lại bản cũ.
const ver = (f) => createHash("sha256").update(fs.readFileSync("docs/" + f)).digest("hex").slice(0, 10);
fs.writeFileSync("docs/index.html", fs.readFileSync("docs/index.html", "utf8").replace('href="style.css"', `href="style.css?v=${ver("style.css")}"`).replace('src="app.js"', `src="app.js?v=${ver("app.js")}"`));
console.log("Đã đóng gói vào docs/");
