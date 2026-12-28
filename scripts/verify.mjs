import esbuild from "esbuild"; import fs from "fs"; import os from "os"; import path from "path"; import { pathToFileURL } from "url";
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rubik-")), "verify.mjs");
await esbuild.build({ entryPoints: ["scripts/verify.ts"], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "warning" });
await import(pathToFileURL(out).href);
