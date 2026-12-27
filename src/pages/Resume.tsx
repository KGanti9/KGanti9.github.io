import { useState } from "react";
import { useSearchParams } from "react-router";
import { ResumeButton } from "../components/Smart";
import { resumes } from "../data/content";
import previews from "../data/resume-previews.json";
import { base, PREVIEW } from "../utils";
type Page = { src: string; small: string; w: number; h: number; text: string; links: { url: string; x: number; y: number; w: number; h: number }[] };
export function Resume() {
  const [q, setQ] = useSearchParams(), cur = resumes.find(r => r.id === q.get("v")) ?? resumes[0], [zoom, setZoom] = useState(100);
  const pages = (previews as Record<string, Page[]>)[cur.id] ?? [];
  return (
    <div className="wrap page resume"><div className="r-bar"><h1>Resume</h1>
      {resumes.length > 1 && <div role="group" aria-label="Resume version" className="tabs">{resumes.map(r => <button key={r.id} aria-pressed={r === cur} onClick={() => setQ({ v: r.id })}>{r.label}</button>)}</div>}
      <div className="zoom" role="group" aria-label="Zoom"><button onClick={() => setZoom(z => Math.max(50, z - 25))} disabled={zoom <= 50} aria-label="Zoom out">−</button><output>{zoom}%</output><button onClick={() => setZoom(z => Math.min(200, z + 25))} disabled={zoom >= 200} aria-label="Zoom in">+</button></div>
      {!PREVIEW && <a className="btn" href={base + cur.file} data-cursor="Open">Open PDF</a>}<ResumeButton className="btn main" file={cur.file}>Download PDF</ResumeButton></div>
      <div className="viewer" tabIndex={0} role="region" aria-label="Resume pages">{pages.map((p, i) => <div className="sheet-page" key={p.src} style={{ width: zoom + "%" }}>
        <img src={base + p.src} srcSet={`${base + p.small} 850w, ${base + p.src} 1700w`} sizes={`(min-width: 900px) ${9 * zoom}px, ${zoom}vw`} fetchPriority={i ? undefined : "high"} width={p.w} height={p.h} alt={`Page ${i + 1} of ${pages.length}. ${p.text}`} loading={i ? "lazy" : "eager"} />
        {p.links.map((l, n) => <a key={n} href={l.url} aria-label={l.url.replace("https://", "")} style={{ left: l.x + "%", top: l.y + "%", width: l.w + "%", height: l.h + "%" }} />)}</div>)}</div>
    </div>
  );
}
