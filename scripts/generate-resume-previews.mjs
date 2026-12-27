// Renders every PDF in public/resumes to page images, plus link positions and text for src/data/resume-previews.json.
import { createCanvas } from "@napi-rs/canvas";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const src = await readFile("src/data/content.ts", "utf8"), block = src.slice(src.indexOf("export const resumes"));
const list = [...block.matchAll(/id: "([^"]+)"[^}]*?file: "([^"]+)"/g)].map(m => ({ id: m[1], file: m[2] }));
if (!list.length) throw new Error("No resumes listed in content.ts");
await rm("public/resume-previews", { recursive: true, force: true }); await mkdir("public/resume-previews", { recursive: true });
const out = {};
for (const { id, file } of list) {
  const buf = await readFile("public/" + file), hash = createHash("sha256").update(buf).digest("hex").slice(0, 8);
  const doc = await getDocument({ data: new Uint8Array(buf), standardFontDataUrl: "node_modules/pdfjs-dist/standard_fonts/", verbosity: 0 }).promise;
  out[id] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n), v1 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: 1700 / v1.width });
    const c = createCanvas(Math.round(v.width), Math.round(v.height)), g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvas: c, canvasContext: g, viewport: v }).promise;
    const to = `resume-previews/${id}-${n}-${hash}.webp`; await writeFile("public/" + to, await c.encode("webp", 88));
    const s = createCanvas(850, Math.round(c.height / 2)), sg = s.getContext("2d"); sg.imageSmoothingQuality = "high"; sg.drawImage(c, 0, 0, s.width, s.height);
    const small = to.replace(".webp", "-s.webp"); await writeFile("public/" + small, await s.encode("webp", 82));
    const pct = (a, b) => Math.round(a / b * 1e4) / 100;
    const links = (await page.getAnnotations()).filter(a => a.url).map(a => { const [x0, y0, x1, y1] = a.rect; return { url: a.url, x: pct(x0, v1.width), y: pct(v1.height - y1, v1.height), w: pct(x1 - x0, v1.width), h: pct(y1 - y0, v1.height) }; });
    out[id].push({ src: to, small, w: c.width, h: c.height, text: (await page.getTextContent()).items.map(i => i.str).join(" ").replace(/\s+/g, " ").trim(), links });
  }
  console.log(`${id}: ${out[id].length} pages`);
}
await writeFile("src/data/resume-previews.json", JSON.stringify(out));
