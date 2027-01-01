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
await p.goto(U + "/resume?v=general"); ok(await p.locator(".sheet-page img").count() === 1, "resume pages"); await p.click("text=+"); ok(await p.textContent("output") === "125%", "zoom");
const [dl] = await Promise.all([p.waitForEvent("download"), p.click("text=Download PDF")]); ok(dl.suggestedFilename().endsWith(".pdf"), "PDF downloads");
await p.goto(U + "/nope/x"); await p.waitForTimeout(300); ok((await p.textContent("h1")).includes("no page"), "404 page");
// Home: track record, ticker, bars and sparkle, with motion on and off.
{
  const h = await b.newPage({ viewport: { width: 1280, height: 900 } }); await h.goto(U + "/"); await h.waitForTimeout(2200);
  const shot = () => h.evaluate(() => document.querySelector(".ascii").toDataURL()), tick = () => h.evaluate(() => getComputedStyle(document.querySelector(".ticker>div")).transform);
  const [s1, t1] = [await shot(), await tick()]; await h.waitForTimeout(400); ok(s1 !== await shot(), "name sparkles"); ok(t1 !== await tick(), "ticker scrolls");
  const spares = () => h.evaluate(() => { const c = document.querySelector(".ascii"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 200; return n; });
  const calm = await spares(), box = await h.locator(".ascii").boundingBox(); await h.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await h.waitForTimeout(250); ok(await spares() !== calm, "click throws sparks"); await h.mouse.move(5, 5);
  const steps = h.locator(".stairs button"); await steps.last().scrollIntoViewIfNeeded(); ok((await h.textContent(".record-what")).includes("AeroCorrect"), "record starts at the latest"); await steps.first().hover(); ok((await h.textContent(".record-what")).includes("TSA"), "record hover"); await steps.nth(3).focus(); ok((await h.textContent(".record-what")).includes("NASA"), "record focus");
  ok(await h.locator(".field .trip.wait").count() === 1, "bars wait off screen"); await h.locator(".field .trip").scrollIntoViewIfNeeded(); await h.waitForSelector(".field .trip.go");
  const cut = () => h.evaluate(() => getComputedStyle(document.querySelector(".field .after")).clipPath); await h.waitForTimeout(1000); ok(!/^inset\((0(px|%)? ?)+\)$/.test(await cut()), "bars still growing after 1 s"); await h.waitForTimeout(2300); ok(/^inset\((0(px|%)? ?)+\)$/.test(await cut()), "bars finish " + await cut());
  await h.click(".mo"); await h.evaluate(() => scrollTo(0, 0)); await h.waitForTimeout(300); const [s2, t2] = [await shot(), await tick()]; await h.waitForTimeout(400); ok(s2 === await shot() && t2 === await tick(), "motion off stops sparkle and ticker"); ok(await cut() === "none", "motion off shows bars");
}
// Summon: empty and bad input, then the email draft or the mocked send.
{
  const s = await b.newPage({ viewport: { width: 1280, height: 900 } }); let posted = null, fail = true;
  await s.route("https://api.web3forms.com/**", r => { posted = r.request().postData(); const f = fail; fail = false; return r.fulfill({ status: f ? 500 : 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ success: !f }) }); });
  await s.goto(U + "/summon"); const press = () => s.click("form button[type=submit]");
  await press(); ok(await s.locator(".err").count() === 3, "summon flags empty fields"); ok(await s.evaluate(() => document.activeElement.id) === "c-name", "summon focuses the first error");
  await s.keyboard.type("Ada Test"); await s.keyboard.press("Tab"); await s.keyboard.type("nope"); await press(); ok((await s.textContent("#e-email")).includes("example.com"), "summon checks email"); await s.fill("#c-email", "ada@example.com");
  await s.keyboard.press("Tab"); await s.keyboard.press("ArrowRight"); await s.keyboard.press("ArrowRight"); ok(await s.isChecked("input[value=Research]"), "topics work with arrow keys"); await s.keyboard.press("Tab"); await s.keyboard.type("Hello / there & thanks");
  await s.waitForTimeout(400); await s.evaluate(axe); const v = await s.evaluate(() => window.axe.run().then(x => x.violations.map(i => i.id + i.nodes[0].target))); ok(!v.length, "summon axe " + v);
  const draft = async sel => decodeURIComponent(await s.getAttribute(sel, "href")), good = h => h.startsWith("mailto:kganti.007@gmail.com") && h.includes("Research") && h.includes("Hello / there & thanks") && h.includes("ada@example.com");
  await press();
  if (await s.locator("[data-mode=send]").count()) { await s.waitForSelector("text=didn't send"); ok(good(await draft(".sent-note a")), "failed send offers a draft"); await press(); await s.waitForSelector("text=Summons received"); ok(posted.includes("ada@example.com") && posted.includes("Research") && posted.includes("Hello / there & thanks"), "summon posts answers"); console.log("summon: send path"); }
  else { await s.waitForSelector(".sent-note a"); ok(good(await draft(".sent-note a")), "summon draft"); console.log("summon: email draft path"); }
  await s.goto(U + "/contact"); await s.waitForURL(U + "/summon");
}
const m = await b.newPage({ viewport: { width: 390, height: 844 } }); await m.goto(U); await m.click(".menu"); await m.click("nav >> text=Summon"); await m.waitForURL(U + "/summon"); await m.waitForTimeout(200); ok(!(await m.locator("nav.open").count()), "menu closes");
const n = await (await b.newContext({ javaScriptEnabled: false })).newPage(); await n.goto(U); ok(await n.locator("h1").isVisible(), "name without JavaScript");
await b.close(); srv.close(); console.log(bad ? `${bad} failed` : `All checks passed: ${routes.length} routes, ${views.length} views, ${seen.size} links`); process.exit(bad ? 1 : 0);
