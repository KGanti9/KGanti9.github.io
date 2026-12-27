import { Fig } from "../components/Charts";
import { research as r } from "../data/content";
export function Research() {
  return (
    <div className="page">
      <header className="wrap paper-head"><p className="meta">AeroCorrect. {r.status}</p><h1>{r.title}</h1><p className="statement">{r.question}</p>
        <p className="links"><a href={r.paper} data-cursor="Open">Read the paper (PDF)</a><a href={r.code} data-cursor="Open">Code and audit</a></p></header>
      {r.findings.map((f, i) => <section key={f.h} className={i % 2 ? "field-b" : ""}><div className="wrap finding"><div><h2>{f.h}</h2><p>{f.p}</p></div><Fig id={f.fig} /></div></section>)}
      <section className="field-b"><div className="wrap finding"><div><h2>{r.momentum.h}</h2><p>{r.momentum.p}</p></div><dl className="spec wide">{r.momentum.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div></section>
      <section className="wrap split last"><h2>Limits and what comes next</h2><ul className="dots">{r.limits.map(l => <li key={l}>{l}</li>)}</ul></section>
    </div>
  );
}
