import { Smart } from "../components/Smart";
import { experience } from "../data/content";
export function Experience() {
  return (
    <div className="wrap page"><h1>Teams, research and mentoring</h1><p className="meta">These are student teams and independent work, not paid employment.</p>
      <ol className="roles">{experience.map(e => <li key={e.org}><div className="r-when"><p>{e.when}</p><p className="fine">{e.kind}</p></div>
        <div><h2>{e.role}</h2><p className="r-org">{e.org}</p><ul className="dots">{e.points.map(p => <li key={p}>{p}</li>)}</ul>
          <p className="fine">{e.tools}</p>{e.link && <p className="links"><Smart to={e.link[0]} label="View">{e.link[1]}</Smart></p>}</div></li>)}</ol></div>
  );
}
