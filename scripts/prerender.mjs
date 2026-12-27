// Checks content, then writes one HTML file per route, 404.html, sitemap.xml and robots.txt.
import { access, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
const { render, metaFor, content: c } = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const SITE = "https://kganti9.github.io", bad = [];
const walk = (v, at) => { if (typeof v === "string") { if (!v.trim()) bad.push(at + " is empty"); if (/TODO|TBD|lorem/i.test(v)) bad.push(`${at}: ${v}`); } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`); };
walk({ ...c }, "content");
for (const k of ["name", "email", "github", "statement"]) if (!c.person[k]) bad.push("person." + k + " is missing");
const files = [...c.resumes.map(r => r.file), ...c.projects.flatMap(p => p.sections.flatMap(s => s.blocks.filter(b => b.t === "img").map(b => b.src)))];
for (const f of files) await access("dist/" + f).catch(() => bad.push("missing file " + f));
if (bad.length) { console.error("Content is incomplete:\n- " + bad.join("\n- ")); process.exit(1); }
if (!process.env.VITE_WEB3FORMS_KEY) console.warn("Note: VITE_WEB3FORMS_KEY is not set, so Summon opens an email draft instead of sending.");
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;"), tpl = (await readFile("dist/index.html", "utf8")).replace(/<meta name="claude:search"[^>]*>\n?/, "");
const page = (path, body) => {
  const m = metaFor(path), url = SITE + path;
  const head = `<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:title" content="${esc(m.title)}"><meta property="og:description" content="${esc(m.desc)}"><meta property="og:image" content="${SITE}/og/cover.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`
    + (path === "/" ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: c.person.name, url: SITE, email: c.person.email, sameAs: [c.person.github], affiliation: { "@type": "HighSchool", name: c.about.education.school } })}</script>` : "");
  return tpl.replace(/<title>.*?<\/title>/, () => `<title>${esc(m.title)}</title>`).replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(m.desc)).replace("</head>", () => head + "</head>").replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
};
const routes = [...c.pages.map(p => p.path), ...c.projects.map(p => "/projects/" + p.slug)];
for (const r of routes) { const f = r === "/" ? "dist/index.html" : `dist${r}.html`; await mkdir(dirname(f), { recursive: true }); await writeFile(f, page(r, render(r))); }
await writeFile("dist/contact.html", page("/summon", render("/summon"))); // old address
await writeFile("dist/404.html", tpl.replace("</head>", '<meta name="robots" content="noindex"></head>'));
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(r => `<url><loc>${SITE}${r}</loc></url>`).join("")}</urlset>`);
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`); await writeFile("dist/.nojekyll", "");
await rm("dist-ssr", { recursive: true, force: true }); console.log(`${routes.length} pages written`);
