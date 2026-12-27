import { Link } from "react-router";
import { RocketDrawing } from "../components/RocketDrawing";
import { TripChart } from "../components/TripChart";
import { projects } from "../data/content";
import { base } from "../utils";
export function Projects() {
  return (
    <div className="page">
      <div className="wrap"><h1>Three projects, each with what went wrong</h1></div>
      <ol className="archive">{projects.map(p => (
        <li key={p.slug}><article className={"wrap k-" + p.visual}>
          <div className="a-vis">{p.visual === "rocket" ? <RocketDrawing /> : p.visual === "trips" ? <TripChart /> : <img src={base + "images/ftc-robot.webp"} width="1400" height="1047" alt="Team NOVA Knights competition robot" />}</div>
          <div className="a-txt"><p className="meta">{p.kind}. {p.status}.</p>
            <h2><Link to={"/projects/" + p.slug} data-cursor="Open">{p.name}</Link></h2><p>{p.summary}</p>
            <p className="res"><b>{p.result[0]}</b> {p.result[1]}</p><p className="fine">{p.stack.join(", ")}</p></div>
        </article></li>))}</ol>
    </div>
  );
}
