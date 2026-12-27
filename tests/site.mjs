// Browser checks against dist/. Needs Playwright with Chromium. Run `npm run build` first. SHOTS=dir saves screenshots.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const axe = readFileSync("node_modules/axe-core/axe.min.js", "utf8"), SHOTS = process.env.SHOTS;
const type = { html: "text/html", js: "text/javascript", css: "text/css", svg: "image/svg+xml", webp: "image/webp", pdf: "application/pdf", woff2: "font/woff2", png: "image/png", xml: "text/xml" };
// Same lookup order as GitHub Pages: file, file.html, 404.html.
const srv = createServer((q, r) => {
  const p = "dist" + decodeURI(q.url.split("?")[0]), f = [p, p + ".html", p + "index.html"].find(x => existsSync(x) && statSync(x).isFile());
  r.writeHead(f ? 200 : 404, { "content-type": type[(f ?? ".html").split(".").pop()] ?? "text/plain" }); r.end(readFileSync(f ?? "dist/404.html"));
}).listen(4300);
const U = "http://localhost:4300", routes = [...readFileSync("dist/sitemap.xml", "utf8").matchAll(/<loc>https:\/\/[^/]+([^<]*)/g)].map(m => m[1]);
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log("FAIL", m); } };
const b = await chromium.launch(), seen = new Set();
const views = [[1440, "dark"], [1440, "light"], [1280, "dark"], [768, "light"], [390, "dark"], [360, "light"]];
if (!process.env.QUICK) await Promise.all(views.map(async ([w, t]) => {
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: t }); let at = "";
  p.on("pageerror", e => ok(false, `${w} ${t} ${at} ${e.message}`)); p.on("console", m => m.type() === "error" && ok(false, `${w} ${t} ${at} ${m.text()}`));
  for (const r of routes) {
    at = r; await p.goto(U + r); await p.waitForTimeout(w === 1440 ? 1100 : 500);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo({ top: y, behavior: "instant" }); await new Promise(f => setTimeout(f, 40)); } scrollTo({ top: 0, behavior: "instant" }); });
    const s = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, imgs: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), h1: document.querySelectorAll("h1").length, links: [...document.links].map(a => a.href), todo: /TODO/.test(document.body.innerText) }));
    ok(s.over <= 0, `${w} ${r} overflows by ${s.over}`); ok(!s.imgs.length, `${w} ${r} broken ${s.imgs}`); ok(s.h1 === 1, `${r} has ${s.h1} h1`); ok(!s.todo, `${r} shows TODO`); s.links.forEach(l => seen.add(l));
    if (w === 1440 || w === 390) { await p.emulateMedia({ reducedMotion: "reduce" }); await p.evaluate(axe); const v = await p.evaluate(() => window.axe.run().then(x => x.violations.map(i => `${i.id}: ${i.nodes[0].target} ${i.nodes[0].any[0]?.message ?? ""}`))); ok(!v.length, `${w} ${t} ${r} ${v.join(" | ")}`); await p.emulateMedia({ reducedMotion: null }); }
    if (SHOTS) await p.screenshot({ path: `${SHOTS}/${r.slice(1).replace("/", "_") || "home"}-${w}-${t}.png`, fullPage: true });
  }
  await p.close();
}));
for (const l of seen) if (l.startsWith(U)) { const x = await fetch(l); ok(x.status === 200, "dead link " + l); }
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, colorScheme: "dark" }); await p.goto(U); await p.waitForTimeout(600);
await p.keyboard.press("/"); await p.keyboard.type("exp"); await p.keyboard.press("Enter"); await p.waitForURL(U + "/experience"); 
await p.keyboard.press("Control+k"); ok(await p.locator("dialog[open]").count() === 1, "Ctrl+K opens commands"); await p.keyboard.type("res"); await p.keyboard.press("Tab"); ok((await p.inputValue("#cmd-input")).startsWith("/res"), "Tab completes"); await p.keyboard.press("Escape"); ok(await p.locator("dialog[open]").count() === 0, "Escape closes");
for (const [c, k, v] of [["/theme", "theme", "light"], ["/animations", "motion", "off"], ["/recruiter", "recruiter", "on"]]) { await p.keyboard.press("/"); await p.keyboard.type(c.slice(1)); await p.keyboard.press("Enter"); await p.waitForTimeout(700); ok(await p.evaluate(k => document.documentElement.dataset[k], k) === v, c); }
await p.goto(U); await p.waitForTimeout(400); ok(await p.locator(".dossier").count() === 1, "recruiter view persists"); ok(await p.locator(".ascii,.cursor,.air").count() === 0, "recruiter view drops effects");
await p.evaluate(axe); const v = await p.evaluate(() => window.axe.run().then(x => x.violations.map(i => i.id + i.nodes[0].target))); ok(!v.length, "recruiter axe " + v); if (SHOTS) await p.screenshot({ path: SHOTS + "/recruiter.png", fullPage: true });
await p.goto(U + "/resume?v=general"); ok(await p.locator(".sheet-page img").count() === 3, "resume pages"); await p.click("text=+"); ok(await p.textContent("output") === "125%", "zoom");
const [dl] = await Promise.all([p.waitForEvent("download"), p.click("text=Download PDF")]); ok(dl.suggestedFilename().endsWith(".pdf"), "PDF downloads");
await p.goto(U + "/nope/x"); await p.waitForTimeout(300); ok((await p.textContent("h1")).includes("no page"), "404 page");
const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.goto(U); await m.click(".menu"); await m.click("nav >> text=Contact"); await m.waitForURL(U + "/contact"); await m.waitForTimeout(200); ok(!(await m.locator("nav.open").count()), "menu closes");
const n = await (await b.newContext({ javaScriptEnabled: false })).newPage(); await n.goto(U); ok(await n.locator("h1").isVisible(), "name without JavaScript");
await b.close(); srv.close(); console.log(bad ? `${bad} failed` : `All checks passed: ${routes.length} routes, ${views.length} views, ${seen.size} links`); process.exit(bad ? 1 : 0);
