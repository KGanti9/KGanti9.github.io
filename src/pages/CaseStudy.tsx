import { useParams } from "react-router";
import { Fig } from "../components/Charts";
import { Smart } from "../components/Smart";
import { projects, type Block } from "../data/content";
import { base } from "../utils";
import { NotFound } from "./NotFound";
const id = (h: string) => h.toLowerCase().replace(/[^a-z]+/g, "-");
function Render({ b }: { b: Block }) {
  switch (b.t) {
    case "p": return <p>{b.text}</p>;
    case "list": return <ul className="dots">{b.items.map(i => <li key={i}>{i}</li>)}</ul>;
    case "chain": return <ol className="chain">{b.items.map(([k, v]) => <li key={k}><h3>{k}</h3><p>{v}</p></li>)}</ol>;
    case "spec": return <div className="w"><dl className="spec two">{b.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{b.note && <p className="fine">{b.note}</p>}</div>;
    case "img": return <figure className={b.narrow ? "w narrow" : "w"}><img src={base + b.src} width={b.w} height={b.h} alt={b.alt} loading="lazy" /><figcaption>{b.cap}</figcaption></figure>;
    case "fig": return <div className="w"><Fig id={b.id} /></div>;
  }
}
export function CaseStudy() {
  const { slug } = useParams(), n = projects.findIndex(p => p.slug === slug), p = projects[n];
  if (!p) return <NotFound />;
  const next = projects[(n + 1) % projects.length];
  return (
    <article className="wrap page case">
      <header><p className="meta">{p.kind}. {p.status}.</p><h1>{p.title}</h1><p className="statement">{p.summary}</p>
        <dl className="brief"><div><dt>Role</dt><dd>{p.role}</dd></div><div><dt>Dates</dt><dd>{p.when}</dd></div><div><dt>Tools</dt><dd>{p.stack.join(", ")}</dd></div><div><dt>Result</dt><dd>{p.result[0]} {p.result[1]}</dd></div></dl></header>
      <div className="case-body">
        <nav aria-label="On this page"><ul>{p.sections.map(s => <li key={s.h}><a href={"#" + id(s.h)}>{s.h}</a></li>)}</ul></nav>
        <div>{p.sections.map(s => <section key={s.h} id={id(s.h)}><h2>{s.h}</h2>{s.blocks.map((b, i) => <Render key={i} b={b} />)}</section>)}
          {p.links.length > 0 && <p className="links">{p.links.map(([t, u]) => <Smart key={u} to={u} label="Open">{t}</Smart>)}</p>}</div>
      </div>
      <Smart className="next" to={"/projects/" + next.slug} label="View"><span>Next project</span>{next.name}</Smart>
    </article>
  );
}
