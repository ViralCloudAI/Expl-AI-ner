import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [comp, outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const opts = { serveUrl, id: comp, browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "swangle" } };
const composition = await selectComposition(opts);
for (const f of frames) {
  await renderStill({ ...opts, composition, frame: Number(f), output: `${outDir}/f${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", scale: 0.5 });
  process.stdout.write(f + " ");
}
