import { timeline as t } from "../data/content";
export function Timeline() {
  const p = (m: number) => (m / t.months) * 100 + "%";
  return (
    <div className="tl">
      <div className="tl-axis" aria-hidden="true">{t.ticks.map(([m, l]) => <span key={l} style={{ left: p(m) }}>{l}</span>)}</div>
      <ol>
        {t.entries.map(e => (
          <li key={e.name}>
            <div className="tl-name">{e.name}<span>{e.range}</span></div>
            <div className="tl-track" aria-hidden="true">
              {e.start === e.end ? <i className="tl-point" style={{ left: p(e.start) }} />
                : <i className={`tl-bar${e.fuzzy ? " fuzzy" : ""}${e.fuzzyEnd ? " fuzzy-end" : ""}${e.open ? " open" : ""}`} style={{ left: p(e.start), width: p(e.end - e.start) }} />}
            </div>
          </li>
        ))}
      </ol>
      <p className="tl-key">Bright bars are ongoing. Faded ends mark dates known only to the school year.</p>
    </div>
  );
}
