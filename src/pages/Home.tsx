import { AsciiName } from "../components/AsciiName";
import { RocketDrawing } from "../components/RocketDrawing";
import { ResumeButton, Smart } from "../components/Smart";
import { Timeline } from "../components/Timeline";
import { TrackRecord } from "../components/TrackRecord";
import { TripChart } from "../components/TripChart";
import { about, experience, featured, person, projects, readouts, rocket } from "../data/content";
import { usePrefs } from "../hooks/prefs";
import { base } from "../utils";

const LINES = [person.first, person.last];
const by = (s: string) => projects.find(p => p.slug === s)!;

/** Recruiter view: the same facts as one scannable page. */
function Dossier() {
  return (
    <div className="wrap dossier">
      <header><h1>{person.name}</h1><p className="statement">{person.statement}</p><p>Open to internship and research opportunities for 2027.</p>
        <div className="cta"><ResumeButton className="btn main" /><a className="btn" href={"mailto:" + person.email}>{person.email}</a><a className="btn" href={person.github}>GitHub</a></div></header>
      <section><h2>Projects</h2><div>{projects.map(p => <article key={p.slug}><h3><Smart to={"/projects/" + p.slug}>{p.name}</Smart></h3><p className="meta">{p.role}. {p.when}.</p><p>{p.summary}</p><p className="res"><b>{p.result[0]}</b> {p.result[1]}</p><p className="fine">{p.stack.join(", ")}</p></article>)}</div></section>
      <section><h2>Experience</h2><div>{experience.map(e => <article key={e.org}><h3>{e.role}</h3><p className="meta">{e.org}. {e.when}. {e.kind}.</p><ul>{e.points.map(x => <li key={x}>{x}</li>)}</ul></article>)}</div></section>
      <section><h2>Education</h2><div><article><h3>{about.education.school}</h3><p className="meta">{about.education.place}. {about.education.when}.</p><dl className="spec">{about.education.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></article></div></section>
    </div>
  );
}

export function Home() {
  const { theme, motion, recruiter } = usePrefs();
  if (recruiter) return <Dossier />;
  const [a, b] = featured.map(by), robot = by("nova-knights");
  return (
    <>
      <div className="hero wrap">
        <h1 className="vh">{person.name}</h1>
        <AsciiName lines={LINES} theme={theme} motion={motion} />
        <div className="hero-text">
          <p className="statement">{person.statement}</p>
          <div className="cta"><Smart className="btn main" to="/projects" label="Explore">Explore projects</Smart><ResumeButton /><Smart className="btn" to="/summon" label="Summon">Summon me</Smart></div>
        </div>
        <dl className="facts">{person.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>

      <div className="strip"><dl className="wrap">
        {readouts.map(r => <div key={r.label}><dt>{r.label}<span>{r.note}</span></dt><dd>{r.value}<small>{r.unit}</small></dd></div>)}
      </dl></div>

      <TrackRecord />

      <section className="wrap sheet">
        <div className="sheet-head"><h2>{a.title}</h2><p className="meta">NASA Student Launch, Project Corona. {a.role}. {a.when}.</p></div>
        <RocketDrawing />
        <div className="cols">
          <div className="prose">
            <p>I calculate the stability, drag and apogee of our competition rocket, and I maintain its CAD model. I wrote the aerodynamics sections of the Preliminary Design Review and presented them to NASA engineers.</p>
            <h3>The cameras would have acted like canards</h3>
            <p>In simulation and design review I found that the payload cameras would stick out of the airframe, adding drag and costing stability. I redesigned the payload so they sit partly inside.</p>
            <p className="links"><Smart to={"/projects/" + a.slug} label="View">Read the rocket case study</Smart></p>
          </div>
          <figure className="cad"><img src={base + "images/sli-payload-cad.webp"} width="310" height="670" loading="lazy" alt="CAD model of the payload and avionics bay, a tall narrow assembly with orange printed parts" /><figcaption>Payload and avionics bay, CAD</figcaption></figure>
          <div><dl className="spec">{rocket.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl><p className="fine">{rocket.note}</p></div>
        </div>
      </section>

      <section className="field"><div className="wrap">
        <div className="paper-text">
          <h2>AeroCorrect: tell the solver where the flow trips</h2>
          <p className="meta">Independent research, sole author. Unreviewed manuscript, December 2026.</p>
          <p>Fast airfoil solvers can disagree with wind tunnels at low Reynolds numbers. I tested which inputs and corrections close the gap, using published wind-tunnel measurements.</p>
          <p>Giving NeuralFoil the documented transition location cut its drag error by 20.3%, and eight of nine airfoil families improved. My first idea, a lightweight correction model, had made drag error 2.0% worse. That result is in the paper too.</p>
          <p className="links"><Smart to={"/projects/" + b.slug} label="View">Read the case study</Smart><Smart to="/research" label="View">See the research</Smart></p>
        </div>
        <TripChart />
      </div></section>

      <section className="wrap robot">
        <figure><img src={base + "images/ftc-robot.webp"} width="1400" height="1047" loading="lazy" alt="Team NOVA Knights competition robot, a black chassis with wheels, wiring and a camera on top" /></figure>
        <div>
          <h2>{robot.title}</h2>
          <p className="meta">FIRST Tech Challenge, Team NOVA Knights 23326. {robot.role}.</p>
          <p>The first funnels let in up to six balls, which drew over-possession penalties. I narrowed them in CAD so at most four fit, and the walls now guide each ball straight in.</p>
          <p className="links"><Smart to={"/projects/" + robot.slug} label="View">Read the robot case study</Smart></p>
          <img className="intake" src={base + "images/ftc-intake-cad.webp"} width="1246" height="695" loading="lazy" alt="CAD front view of the robot intake with the narrowed red and yellow funnels" />
        </div>
      </section>

      <section className="wrap when"><h2>Where the time went</h2><Timeline /></section>
    </>
  );
}
