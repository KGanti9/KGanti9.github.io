import { about, skills } from "../data/content";
export function About() {
  const e = about.education;
  return (
    <div className="wrap page">
      <h1>I like finding out why the first version failed</h1>
      <div className="lede">{about.intro.map(t => <p key={t}>{t}</p>)}</div>
      <section className="split"><h2>Education</h2><div><p className="big">{e.school}</p><p className="meta">{e.place}. {e.when}.</p>
        <dl className="spec wide">{e.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div></section>
      <section className="split"><h2>Interests</h2><ul className="interests">{about.interests.map(i => <li key={i}>{i}</li>)}</ul></section>
      <section className="split"><h2>Skills, and where I used them</h2><div className="scroll" tabIndex={0} role="region" aria-label="Skills by project">
        <table className="matrix"><thead><tr><th scope="col">Skill</th>{skills.columns.map(c => <th scope="col" key={c}>{c}</th>)}</tr></thead>
          <tbody>{skills.rows.map(([n, ...on]) => <tr key={n}><th scope="row">{n}</th>{on.map((v, i) => <td key={i}>{v ? <><i aria-hidden="true" /><span className="vh">Used</span></> : <span className="vh">Not used</span>}</td>)}</tr>)}</tbody></table></div></section>
      <section className="split"><h2>Working with people</h2><dl className="collab">{about.collaboration.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section>
    </div>
  );
}
