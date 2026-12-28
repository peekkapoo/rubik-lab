// Xuất src/favicon.svg từ cùng hình với nhân vật trong trang. Chạy: npm run logo
import esbuild from "esbuild"; import fs from "fs"; import os from "os"; import path from "path"; import { pathToFileURL } from "url";
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "logo-")), "s.mjs");
await esbuild.build({ entryPoints: ["src/mascot-shape.ts"], bundle: true, format: "esm", outfile: out, logLevel: "warning" });
const { mascotMarkup } = await import(pathToFileURL(out).href);
const [deg = "36", mood = "awake", top = "#cdbdff", file = "src/favicon.svg"] = process.argv.slice(2);
fs.writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Rubic Lab">${mascotMarkup(+deg, mood, top)}</svg>\n`);
